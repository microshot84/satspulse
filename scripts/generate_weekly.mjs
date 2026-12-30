import fs from 'node:fs';
import path from 'node:path';
import { renderWeeklyPage, renderWeeklyHub } from './render_pages.mjs';
import { buildSitemap } from './build_sitemap.mjs';

const ROOT_DIR = process.cwd();
const BRIEFINGS_FILE = path.join(ROOT_DIR, 'data', 'briefings.json');
const WEEKLY_FILE = path.join(ROOT_DIR, 'data', 'weekly.json');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.error('[generate_weekly] Missing GEMINI_API_KEY environment variable.');
  process.exit(1);
}

const MODELS = [
  process.env.GEMINI_MODEL,
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-2.5-flash-lite',
].filter(Boolean);

function getIsoWeekInfo(now = new Date()) {
  const kst = new Date(now.getTime() + 9 * 3600 * 1000);
  const d = new Date(Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  const weekId = `${d.getUTCFullYear()}-w${String(weekNo).padStart(2, '0')}`;

  const endDate = new Date(Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()));
  const startDate = new Date(endDate.getTime() - 6 * 86400000);
  const fmt = (dt) => dt.toISOString().slice(0, 10);

  return {
    weekId,
    startDateStr: fmt(startDate),
    endDateStr: fmt(endDate),
    dateRange: `${fmt(startDate)} ~ ${fmt(endDate)}`,
    publishedAt: now.toISOString(),
  };
}

function extractJson(text) {
  const cleaned = String(text || '').replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in Gemini response');
  return JSON.parse(cleaned.slice(start, end + 1));
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function callGemini(prompt) {
  let lastErr = null;
  const retryableStatuses = new Set([429, 500, 502, 503, 504]);
  for (const model of MODELS) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 90000);
      let res;
      try {
        res = await fetch(endpoint, {
          signal: ctrl.signal,
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.4,
              responseMimeType: 'application/json',
              maxOutputTokens: 16384,
            },
          }),
        });
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) {
        const errSnippet = (await res.text()).slice(0, 300);
        lastErr = new Error(`${model}: HTTP ${res.status} ${errSnippet}`);
        console.warn(`[generate_weekly] Fallback after ${lastErr.message}`);
        if (retryableStatuses.has(res.status)) await sleep(2000);
        continue;
      }
      const data = await res.json();
      const candidate = data?.candidates?.[0];
      const finishReason = candidate?.finishReason;
      const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
      const rawText = parts.filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text).join('');
      if (!rawText) {
        throw new Error(`${model}: Empty response (finishReason=${finishReason || 'unknown'})`);
      }
      const parsed = extractJson(rawText);
      if (!parsed?.content?.ko?.title || !parsed?.content?.en?.title) {
        throw new Error(`${model}: Incomplete weekly JSON schema (finishReason=${finishReason || 'unknown'})`);
      }
      console.log(`[generate_weekly] Generated successfully via ${model} (finishReason=${finishReason || 'STOP'})`);
      return parsed;
    } catch (err) {
      lastErr = err;
      console.warn(`[generate_weekly] Error on ${model}: ${err?.message || err}`);
      await sleep(1500);
    }
  }
  throw lastErr || new Error('All Gemini models failed');
}

function computeWeeklyStats(items) {
  const prices = items
    .map((b) => b.marketSnapshot?.priceUsd)
    .filter((v) => typeof v === 'number' && v > 0);
  const highs = items
    .map((b) => b.marketSnapshot?.high24h || b.marketSnapshot?.priceUsd)
    .filter((v) => typeof v === 'number' && v > 0);
  const lows = items
    .map((b) => b.marketSnapshot?.low24h || b.marketSnapshot?.priceUsd)
    .filter((v) => typeof v === 'number' && v > 0);
  const fngs = items
    .map((b) => b.marketSnapshot?.fngVal)
    .filter((v) => typeof v === 'number' && Number.isFinite(v));

  const endPriceUsd = prices.length ? prices[0] : null; // items sorted newest-first
  const startPriceUsd = prices.length ? prices[prices.length - 1] : null;
  const weeklyChangePct =
    startPriceUsd && endPriceUsd
      ? Number((((endPriceUsd - startPriceUsd) / startPriceUsd) * 100).toFixed(2))
      : null;

  return {
    startPriceUsd,
    endPriceUsd,
    highPriceUsd: highs.length ? Math.max(...highs) : null,
    lowPriceUsd: lows.length ? Math.min(...lows) : null,
    weeklyChangePct,
    avgFng: fngs.length ? Math.round(fngs.reduce((a, b) => a + b, 0) / fngs.length) : null,
  };
}

function isPureAltcoinSource(title) {
  const raw = String(title || '').trim();
  if (!raw) return false;
  const hasBtc = /\b(btc|bitcoin|satoshi|sats|halving|hashrate|taproot|lightning network)\b/i.test(raw);
  const hasMacro = /\b(fed|federal reserve|fomc|powell|inflation|deflation|disinflation|cpi|pce|ppi|interest rates?|rate hikes?|rate cuts?|policy rate|gdp|treasury|treasuries|yields?|dxy|dollar|yen|boj|ecb|pboc|imf|macro|macroeconomic|economy|economic|recession|tariffs?|central banks?|payrolls?|jobs report|unemployment|bonds?|nasdaq|s&p 500|dow jones|wall street|equities|tech stocks?|tech sector|chip stocks?|crude oil|oil prices?|brent|risk aversion)\b/i.test(raw);
  const hasAlt =
    /\b(cardano|solana|ripple|ethereum|ether|dogecoin|shiba|pepe|avalanche|polkadot|chainlink|polygon|litecoin|toncoin|aptos|arbitrum|optimism|uniswap|aave|zcash|monero|memecoins?|nfts?|airdrops?)\b/i.test(raw) ||
    /\b(SOL|ADA|XRP|ETH|DOGE|SHIB|AVAX|UNI|ATOM|ARB|APT|SUI|TON|LTC|TRX|ZEC|XMR|BNB)\b/.test(raw);
  return hasAlt && !hasBtc && !hasMacro;
}

function isRelevantSourceTitle(title) {
  const raw = String(title || '').trim();
  if (!raw || isPureAltcoinSource(raw)) return false;
  const hasBtc = /\b(btc|bitcoin|satoshi|sats|halving|hashrate|taproot|lightning network)\b/i.test(raw);
  const hasMacro = /\b(fed|federal reserve|fomc|powell|inflation|deflation|disinflation|cpi|pce|ppi|interest rates?|rate hikes?|rate cuts?|policy rate|gdp|treasury|treasuries|yields?|dxy|dollar|yen|boj|ecb|pboc|imf|macro|macroeconomic|economy|economic|recession|tariffs?|central banks?|payrolls?|jobs report|unemployment|bonds?|nasdaq|s&p 500|dow jones|wall street|equities|tech stocks?|tech sector|chip stocks?|crude oil|oil prices?|brent|risk aversion)\b/i.test(raw);
  const hasEtfInst = /\b(etfs?|blackrock|ibit|fidelity|fbtc|grayscale|gbtc|vaneck|bitwise|ark invest|21shares|microstrategy|mstr|institutional|inflows?|outflows?|sec|cftc|asset managers?|pension funds?|sovereign wealth|money market fund|stock tokenization|tokenized)\b/i.test(raw);
  return hasBtc || hasMacro || hasEtfInst;
}

function collectTopSources(items) {
  const seen = new Set();
  const out = [];
  const secondary = [];
  for (const b of Array.isArray(items) ? items : []) {
    for (const s of Array.isArray(b?.sources) ? b.sources : []) {
      const key = (s?.url || s?.title || '').toLowerCase().trim();
      if (!key || seen.has(key) || isPureAltcoinSource(s?.title)) continue;
      const entry = {
        source: s.source || 'News',
        title: s.title || '',
        url: /^https?:\/\//i.test(String(s.url || '').trim()) ? String(s.url).trim() : '#',
      };
      if (isRelevantSourceTitle(s.title)) {
        seen.add(key);
        out.push(entry);
        if (out.length >= 10) return out;
      } else if (entry.title && /\b(crypto|cryptocurrency|digital assets?|stablecoins?|exchange|blockchain|miners?|mining)\b/i.test(entry.title)) {
        seen.add(key);
        secondary.push(entry);
      }
    }
  }
  if (out.length > 0) return out;
  if (secondary.length > 0) {
    console.warn(`[generate_weekly] Primary BTC/Macro source filter matched 0 items; using ${Math.min(6, secondary.length)} general crypto sources.`);
    return secondary.slice(0, 6);
  }
  console.warn('[generate_weekly] 0 verified news sources found across weekly briefings; proceeding safely with empty topSources.');
  return [];
}

async function main() {
  if (!fs.existsSync(BRIEFINGS_FILE)) {
    console.error('[generate_weekly] data/briefings.json not found. Run generate_briefing.mjs first.');
    process.exit(1);
  }
  const briefingsJson = JSON.parse(fs.readFileSync(BRIEFINGS_FILE, 'utf8'));
  const allBriefings = Array.isArray(briefingsJson.briefings) ? briefingsJson.briefings : [];
  if (!allBriefings.length) {
    console.error('[generate_weekly] No briefings in data/briefings.json.');
    process.exit(1);
  }

  const week = getIsoWeekInfo();
  const sevenDaysAgoMs = Date.now() - 7.5 * 86400000;
  let recent = allBriefings.filter((b) => {
    const dt = new Date(b.publishedAt || b.date || 0).getTime();
    return dt >= sevenDaysAgoMs;
  }).slice(0, 28);

  if (!recent.length) {
    recent = allBriefings.slice(0, 28);
  }

  const stats = computeWeeklyStats(recent);
  const topSources = collectTopSources(recent);

  const digestInput = recent
    .slice()
    .reverse()
    .map((b, idx) => {
      const en = b.content?.en || b.content?.ko || {};
      const an = en.analysis || {};
      const snap = b.marketSnapshot || {};
      return [
        `#${idx + 1} [${b.date || ''} ${b.timeKst || ''}] Sentiment=${b.sentiment || 'neutral'} BTC=${snap.priceUsd || 'N/A'} FnG=${snap.fngVal ?? 'N/A'}`,
        `Title: ${en.title || ''}`,
        `Summary: ${en.summary || ''}`,
        an.keyEvents ? `Events: ${an.keyEvents}` : '',
        an.macroLink ? `Macro: ${an.macroLink}` : '',
        an.watchPoints ? `Watch: ${an.watchPoints}` : '',
      ].filter(Boolean).join('\n');
    })
    .join('\n---\n');

  const prompt = `You are the Senior Research Editor of SatsPulse.net.
Synthesize the past week's (${week.dateRange}, ${week.weekId.toUpperCase()}) ${recent.length} 6-hour Bitcoin & macro briefings into an original, authoritative, SEO-optimized **Weekly Deep-Dive Report** in 4 languages (ko, en, ja, zh).

QUALITY REQUIREMENTS:
- Each language version must read like a genuine 1,500~2,000-character (or ~350-500 English word) research column — NOT a shallow bullet copy.
- Ground every claim strictly in the provided weekly briefings and stats. Never hallucinate prices or events.
- Never refer to yourself, the daily briefings, or this report as "AI", "AI briefing", or "AI-generated" — use neutral market research terminology ("6시간 시장 브리핑", "6-Hour Market Briefing", "6時間市場ブリーフィング", "6小时市场简报").
- Structure into exactly 4 deep sections:
  1. 주간 핵심 이벤트 복기 / Weekly Key Events Recap
  2. 거시경제 연결고리 (금리·달러·나스닥·유동성) / Macro Linkage (Rates, USD, Nasdaq & Liquidity)
  3. 시장 심리 및 기관·ETF 흐름 / Market Sentiment & Institutional/ETF Flows
  4. 다음 주 관전 포인트 및 핵심 가격대 / Next Week Watchpoints & Key Levels
- Provide 5 crisp keyTakeaways and 3 high-value FAQ items targeting search queries people actually ask about this week's Bitcoin market.

WEEKLY STATS:
- Week ID: ${week.weekId.toUpperCase()} (${week.dateRange})
- Briefings Analyzed: ${recent.length}
- Start Price: ${stats.startPriceUsd ? '$' + stats.startPriceUsd : 'N/A'} | End Price: ${stats.endPriceUsd ? '$' + stats.endPriceUsd : 'N/A'} | 7D Change: ${stats.weeklyChangePct != null ? stats.weeklyChangePct + '%' : 'N/A'}
- Weekly High / Low: ${stats.highPriceUsd ? '$' + stats.highPriceUsd : 'N/A'} / ${stats.lowPriceUsd ? '$' + stats.lowPriceUsd : 'N/A'}
- Avg Fear & Greed: ${stats.avgFng != null ? stats.avgFng + '/100' : 'N/A'}

ACCUMULATED 6-HOUR BRIEFINGS (CHRONOLOGICAL):
${digestInput}

Return STRICT JSON matching this exact schema:
{
  "sentiment": "bullish" | "neutral" | "bearish",
  "content": {
    "ko": {
      "title": "검색 친화적 한국어 주간 결산 제목 (예: [2026년 51주차] ...)",
      "subtitle": "핵심 논점을 요약하는 부제목 1문장",
      "metaDescription": "구글·네이버 검색결과 설명문 (120~155자)",
      "executiveSummary": "주간 시장 전체를 조망하는 3~4문장 총평",
      "sections": [
        { "heading": "1. 주간 핵심 이벤트 복기", "body": "심층 분석 문단 (350~450자)" },
        { "heading": "2. 거시경제 연결고리 (금리·달러·나스닥)", "body": "심층 분석 문단 (350~450자)" },
        { "heading": "3. 시장 심리 및 기관·ETF 수급 흐름", "body": "심층 분석 문단 (300~400자)" },
        { "heading": "4. 다음 주 관전 포인트 및 핵심 가격대", "body": "심층 분석 문단 (300~400자)" }
      ],
      "keyTakeaways": ["요약 1", "요약 2", "요약 3", "요약 4", "요약 5"],
      "faq": [
        { "q": "이번 주 비트코인 가격 변동의 핵심 원인은 무엇인가요?", "a": "구체적이고 객관적인 답변 2~3문장" },
        { "q": "거시경제 지표와 비트코인은 어떤 상관관계를 보였나요?", "a": "답변 2~3문장" },
        { "q": "다음 주 주의 깊게 봐야 할 변수는 무엇인가요?", "a": "답변 2~3문장" }
      ]
    },
    "en": { "title": "...", "subtitle": "...", "metaDescription": "...", "executiveSummary": "...", "sections": [ { "heading": "...", "body": "..." }, { "heading": "...", "body": "..." }, { "heading": "...", "body": "..." }, { "heading": "...", "body": "..." } ], "keyTakeaways": ["...", "...", "...", "...", "..."], "faq": [ { "q": "...", "a": "..." }, { "q": "...", "a": "..." }, { "q": "...", "a": "..." } ] },
    "ja": { "title": "...", "subtitle": "...", "metaDescription": "...", "executiveSummary": "...", "sections": [ { "heading": "...", "body": "..." }, { "heading": "...", "body": "..." }, { "heading": "...", "body": "..." }, { "heading": "...", "body": "..." } ], "keyTakeaways": ["...", "...", "...", "...", "..."], "faq": [ { "q": "...", "a": "..." }, { "q": "...", "a": "..." }, { "q": "...", "a": "..." } ] },
    "zh": { "title": "...", "subtitle": "...", "metaDescription": "...", "executiveSummary": "...", "sections": [ { "heading": "...", "body": "..." }, { "heading": "...", "body": "..." }, { "heading": "...", "body": "..." }, { "heading": "...", "body": "..." } ], "keyTakeaways": ["...", "...", "...", "...", "..."], "faq": [ { "q": "...", "a": "..." }, { "q": "...", "a": "..." }, { "q": "...", "a": "..." } ] }
  }
}`;

  const ai = await callGemini(prompt);

  const newReport = {
    weekId: week.weekId,
    slug: week.weekId,
    permalink: `/weekly/${week.weekId}/`,
    publishedAt: week.publishedAt,
    dateRange: week.dateRange,
    sourceCount: recent.length,
    sentiment: ['bullish', 'neutral', 'bearish'].includes(ai.sentiment) ? ai.sentiment : 'neutral',
    stats,
    topSources,
    content: ai.content,
  };

  let weeklyData = { updatedAt: null, reports: [] };
  if (fs.existsSync(WEEKLY_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(WEEKLY_FILE, 'utf8'));
      if (parsed && Array.isArray(parsed.reports)) weeklyData = parsed;
    } catch {}
  }

  const merged = [newReport, ...weeklyData.reports.filter((r) => (r.weekId || r.slug) !== newReport.weekId)];
  const nextWeekly = { updatedAt: week.publishedAt, reports: merged };

  fs.mkdirSync(path.dirname(WEEKLY_FILE), { recursive: true });
  fs.writeFileSync(WEEKLY_FILE, JSON.stringify(nextWeekly, null, 2) + '\n', 'utf8');
  console.log(`[generate_weekly] Saved data/weekly.json (${merged.length} total weekly reports).`);

  // Rebuild all static weekly permalink pages (to update prev/next links cleanly) + hub
  for (let i = 0; i < merged.length; i++) {
    renderWeeklyPage(merged[i], merged[i + 1] || null, merged[i - 1] || null);
  }
  renderWeeklyHub(merged);
  console.log(`[generate_weekly] Rendered ${merged.length} static weekly pages + /weekly/ hub.`);

  buildSitemap();
}

main().catch((err) => {
  console.error('[generate_weekly] Fatal error:', err);
  process.exit(1);
});
