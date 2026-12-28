import fs from 'node:fs';
import path from 'node:path';
import { renderBriefingPage, renderBriefingsHub } from './render_pages.mjs';
import { buildSitemap } from './build_sitemap.mjs';

const ROOT_DIR = process.cwd();
const DATA_FILE = path.join(ROOT_DIR, 'data', 'briefings.json');
const LATEST_DATA_FILE = path.join(ROOT_DIR, 'data', 'briefing-latest.json');
const MAX_BRIEFINGS = 120; // ~30 days of 6-hour briefings
// Non-indexed 6h briefing archive retention cap (noindex, follow; excluded from sitemap.xml — never caps indexed pages)
const MAX_STATIC_PAGES = 40;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.error('[generate_briefing] Missing GEMINI_API_KEY environment variable.');
  process.exit(1);
}

const MODELS = [
  ...new Set(
    [
      process.env.GEMINI_MODEL,
      'gemini-3.5-flash-lite',
      'gemini-3.8-flash',
      'gemini-3.6-flash',
    ].filter(Boolean)
  ),
];

const RSS_FEEDS = [
  { source: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/' },
  { source: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
  { source: 'Decrypt', url: 'https://decrypt.co/feed' },
  { source: 'CNBC Markets', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=20910258' },
  { source: 'CNBC Finance', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664' },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'SatsPulseBot/2.0 (+https://satspulse.net)',
        ...(options.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&#8217;|&#x2019;/g, "'")
    .replace(/&#8216;|&#x2018;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, '-');
}

async function fetchMarketSnapshot() {
  const snap = { priceUsd: null, change24h: null, low24h: null, high24h: null, fngVal: null, fngClass: null };
  for (const url of [
    'https://data-api.binance.vision/api/v3/ticker/24hr?symbol=BTCUSDT',
    'https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT',
  ]) {
    try {
      const r = await fetchWithTimeout(url, {}, 12000);
      if (r.ok) {
        const j = await r.json();
        const p = parseFloat(j.lastPrice);
        if (p > 0) {
          snap.priceUsd = Math.round(p);
          snap.change24h = Number(parseFloat(j.priceChangePercent).toFixed(2));
          snap.low24h = Math.round(parseFloat(j.lowPrice));
          snap.high24h = Math.round(parseFloat(j.highPrice));
          break;
        }
      }
    } catch {}
  }
  if (!snap.priceUsd) {
    try {
      const r = await fetchWithTimeout('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin', {}, 12000);
      if (r.ok) {
        const arr = await r.json();
        const c = Array.isArray(arr) && arr[0];
        if (c && c.current_price > 0) {
          snap.priceUsd = Math.round(c.current_price);
          snap.change24h = Number((c.price_change_percentage_24h || 0).toFixed(2));
          snap.low24h = Math.round(c.low_24h || c.current_price * 0.98);
          snap.high24h = Math.round(c.high_24h || c.current_price * 1.02);
        }
      }
    } catch {}
  }
  try {
    const r = await fetchWithTimeout('https://api.alternative.me/fng/?limit=1', {}, 12000);
    if (r.ok) {
      const j = await r.json();
      if (j?.data?.[0]) {
        snap.fngVal = parseInt(j.data[0].value, 10);
        snap.fngClass = j.data[0].value_classification;
      }
    }
  } catch {}
  return snap;
}

function isPureAltcoinHeadline(title) {
  const raw = String(title || '').trim();
  if (!raw) return false;
  const hasBtc = /\b(btc|bitcoin|satoshi|sats|halving|hashrate|taproot|lightning network)\b/i.test(raw);
  const hasMacro = /\b(fed|federal reserve|fomc|powell|inflation|deflation|disinflation|cpi|pce|ppi|interest rates?|rate hikes?|rate cuts?|policy rate|gdp|treasury|treasuries|yields?|dxy|dollar|yen|boj|ecb|pboc|imf|macro|macroeconomic|economy|economic|recession|tariffs?|central banks?|payrolls?|jobs report|unemployment|bonds?|nasdaq|s&p 500|dow jones|wall street|equities|tech stocks?|tech sector|chip stocks?|crude oil|oil prices?|brent|risk aversion)\b/i.test(raw);
  const hasAlt =
    /\b(cardano|solana|ripple|ethereum|ether|dogecoin|shiba|pepe|avalanche|polkadot|chainlink|polygon|litecoin|toncoin|aptos|arbitrum|optimism|uniswap|aave|zcash|monero|memecoins?|nfts?|airdrops?)\b/i.test(raw) ||
    /\b(SOL|ADA|XRP|ETH|DOGE|SHIB|AVAX|UNI|ATOM|ARB|APT|SUI|TON|LTC|TRX|ZEC|XMR|BNB)\b/.test(raw);
  return hasAlt && !hasBtc && !hasMacro;
}

function classifyHeadline(title) {
  const raw = String(title || '').trim();
  if (!raw || isPureAltcoinHeadline(raw)) return null;
  const s = raw.toLowerCase();

  const hasBtc = /\b(btc|bitcoin|satoshi|sats|halving|hashrate|taproot|lightning network)\b/i.test(raw);
  const hasMacro = /\b(fed|federal reserve|fomc|powell|inflation|deflation|disinflation|cpi|pce|ppi|interest rates?|rate hikes?|rate cuts?|policy rate|gdp|treasury|treasuries|yields?|dxy|dollar|yen|boj|ecb|pboc|imf|macro|macroeconomic|economy|economic|recession|tariffs?|central banks?|payrolls?|jobs report|unemployment|bonds?|nasdaq|s&p 500|dow jones|wall street|equities|tech stocks?|tech sector|chip stocks?|crude oil|oil prices?|brent|risk aversion)\b/i.test(raw);
  const hasEtfInst = /\b(etfs?|blackrock|ibit|fidelity|fbtc|grayscale|gbtc|vaneck|bitwise|ark invest|21shares|microstrategy|mstr|institutional|inflows?|outflows?|sec|cftc|asset managers?|pension funds?|sovereign wealth|money market fund|stock tokenization|tokenized)\b/i.test(raw);

  if (hasEtfInst) return 'etf';
  if (hasMacro) return 'macro';
  if (hasBtc) return 'btc';
  if (/\b(crypto|cryptocurrency|digital assets?|stablecoins?|usdt|usdc|tether|circle|coinbase|binance|kraken|bitgo|exchange|blockchain|miners?|mining)\b/i.test(s)) {
    return 'other';
  }
  return null;
}

function parseRssItems(xml, source) {
  const matched = [];
  const fallback = [];
  const matches = xml.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) || [];
  for (const raw of matches.slice(0, 10)) {
    const titleMatch = raw.match(/<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
    const linkMatch =
      raw.match(/<link[^>]*>(?:<!\[CDATA\[)?(https?:\/\/[^<\]]+)(?:\]\]>)?<\/link>/i) ||
      raw.match(/<link[^>]+href=["'](https?:\/\/[^"']+)["']/i);
    const title = decodeXmlEntities((titleMatch?.[1] || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    const url = (linkMatch?.[1] || '').trim();
    if (title && url && /^https?:\/\//i.test(url)) {
      const category = classifyHeadline(title);
      if (category) {
        matched.push({ source, title, url, category });
      } else if (!isPureAltcoinHeadline(title)) {
        fallback.push({ source, title, url, category: 'other' });
      }
    }
  }
  return { matched, fallback };
}

async function fetchNewsSources() {
  const results = await Promise.all(
    RSS_FEEDS.map(async (f) => {
      try {
        const r = await fetchWithTimeout(f.url, {}, 10000);
        if (!r.ok) return { matched: [], fallback: [] };
        const xml = await r.text();
        return parseRssItems(xml, f.source);
      } catch {
        return { matched: [], fallback: [] };
      }
    })
  );
  const seen = new Set();
  const primary = [];
  const secondary = [];
  const maxLen = Math.max(0, ...results.map((r) => r.matched.length));
  for (let i = 0; i < maxLen; i++) {
    for (const res of results) {
      const item = res.matched[i];
      if (!item) continue;
      const key = item.title.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      if (item.category === 'other') secondary.push(item);
      else primary.push(item);
    }
  }

  const combined = [...primary, ...secondary];
  if (combined.length > 0) {
    return combined.slice(0, 12);
  }

  const fallbackPool = [];
  const maxFbLen = Math.max(0, ...results.map((r) => r.fallback.length));
  for (let i = 0; i < maxFbLen; i++) {
    for (const res of results) {
      const item = res.fallback[i];
      if (!item) continue;
      const key = item.title.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      fallbackPool.push(item);
    }
  }

  if (fallbackPool.length > 0) {
    console.warn(`[generate_briefing] Strict filter matched 0 headlines; falling back to ${Math.min(4, fallbackPool.length)} non-altcoin RSS headlines.`);
    return fallbackPool.slice(0, 4);
  }

  console.warn('[generate_briefing] 0 RSS headlines available; proceeding safely with market-snapshot-only briefing.');
  return [];
}

function getKstInfo() {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 3600 * 1000);
  const yyyy = kst.getUTCFullYear();
  const mm = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(kst.getUTCDate()).padStart(2, '0');
  const hh = kst.getUTCHours();
  const mi = String(kst.getUTCMinutes()).padStart(2, '0');
  const hhStr = String(hh).padStart(2, '0');

  let session;
  if (hh < 6) {
    session = { en: 'US Close Briefing', ko: '미국장 마감 브리핑', ja: '米国市場クローズ速報', zh: '美股收盘简报' };
  } else if (hh < 12) {
    session = { en: 'Asia Morning Briefing', ko: '아시아 오전 브리핑', ja: 'アジア午前ブリーフィング', zh: '亚洲早盘简报' };
  } else if (hh < 18) {
    session = { en: 'Europe Open Briefing', ko: '유럽장 개장 브리핑', ja: '欧州市場オープン速報', zh: '欧盘开盘简报' };
  } else {
    session = { en: 'US Pre-Market Briefing', ko: '미국장 개장 전 브리핑', ja: '米国市場プレ速報', zh: '美股盘前简报' };
  }

  return {
    publishedAt: now.toISOString(),
    date: `${yyyy}-${mm}-${dd}`,
    timeKst: `${hhStr}:${mi} KST`,
    slug: `${yyyy}-${mm}-${dd}-${hhStr}${mi}`,
    session,
  };
}

function extractJson(text) {
  const cleaned = String(text || '').replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in Gemini response');
  return JSON.parse(cleaned.slice(start, end + 1));
}

function parseRetryAfterMs(headerVal) {
  if (!headerVal) return 0;
  const trimmed = String(headerVal).trim();
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return Math.min(60000, Math.max(0, Math.round(parseFloat(trimmed) * 1000)));
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    return Math.min(60000, Math.max(0, dateMs - Date.now()));
  }
  return 0;
}

async function callGemini(prompt) {
  const errors = [];
  const disabledModels = new Set();
  const retryableStatuses = new Set([429, 500, 502, 503, 504]);
  const maxRounds = 4;
  const roundDelaysMs = [5000, 15000, 30000, 60000];

  for (let round = 1; round <= maxRounds; round++) {
    let maxRetryAfterMs = 0;

    for (const model of MODELS) {
      if (disabledModels.has(model)) continue;

      try {
        console.log(`[generate_briefing] Calling ${model} (round ${round}/${maxRounds})...`);
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
        const resPost = await fetchWithTimeout(
          endpoint,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: 'application/json',
                maxOutputTokens: 16384,
                thinkingConfig: {
                  thinkingLevel: 'LOW',
                },
              },
            }),
          },
          90000
        );

        if (!resPost.ok) {
          const errBody = await resPost.text();
          const msg = `${model} (round ${round}): HTTP ${resPost.status} ${errBody.slice(0, 300)}`;
          console.warn(`[generate_briefing] Failed: ${msg}`);
          errors.push(msg);

          if (!retryableStatuses.has(resPost.status)) {
            disabledModels.add(model);
            console.warn(`[generate_briefing] Marking ${model} as non-retryable (HTTP ${resPost.status}).`);
            continue;
          }

          const retryAfterMs = parseRetryAfterMs(resPost.headers.get('retry-after'));
          if (retryAfterMs > maxRetryAfterMs) {
            maxRetryAfterMs = retryAfterMs;
          }

          const interModelDelayMs = 1000 + Math.floor(Math.random() * 1001);
          await sleep(interModelDelayMs);
          continue;
        }

        const data = await resPost.json();
        const candidate = data?.candidates?.[0];
        const finishReason = candidate?.finishReason;
        const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
        const rawText = parts
          .filter((p) => !p.thought && typeof p.text === 'string')
          .map((p) => p.text)
          .join('');

        if (!rawText) {
          throw new Error(`Empty response (finishReason=${finishReason || 'unknown'})`);
        }

        const parsed = extractJson(rawText);
        if (!parsed?.content?.ko?.title || !parsed?.content?.en?.title) {
          throw new Error(`Incomplete JSON schema (finishReason=${finishReason || 'unknown'})`);
        }

        console.log(`[generate_briefing] Generated successfully via ${model} (round ${round}, finishReason=${finishReason || 'STOP'})`);
        return parsed;
      } catch (err) {
        const msg = `${model} (round ${round}): ${err?.message || err}`;
        console.warn(`[generate_briefing] Error: ${msg}`);
        errors.push(msg);

        const interModelDelayMs = 1000 + Math.floor(Math.random() * 1001);
        await sleep(interModelDelayMs);
      }
    }

    if (MODELS.every((m) => disabledModels.has(m))) {
      console.warn('[generate_briefing] All models marked non-retryable; aborting retries.');
      break;
    }

    if (round < maxRounds) {
      const baseDelayMs = roundDelaysMs[round - 1] ?? roundDelaysMs[roundDelaysMs.length - 1];
      const jitterMs = Math.floor(Math.random() * 2001);
      const waitMs = Math.max(baseDelayMs + jitterMs, maxRetryAfterMs);
      console.warn(`[generate_briefing] Round ${round} failed; waiting ${waitMs}ms before round ${round + 1}...`);
      await sleep(waitMs);
    }
  }

  throw new Error(`All Gemini models failed:\n- ${errors.join('\n- ')}`);
}

async function main() {
  const [snap, sources] = await Promise.all([fetchMarketSnapshot(), fetchNewsSources()]);
  const kst = getKstInfo();

  let existing = { updatedAt: null, briefings: [] };
  if (fs.existsSync(DATA_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      if (parsed && Array.isArray(parsed.briefings)) existing = parsed;
    } catch {}
  }

  const headlinesText = sources.length
    ? sources.map((s, i) => `${i + 1}. [${s.source}] ${s.title}`).join('\n')
    : 'No live RSS headlines fetched; analyze based on current spot price and Fear & Greed metrics.';

  const prompt = `You are the Chief Bitcoin & Macro Market Strategist for SatsPulse.net.
Write an original, high-depth 6-hour market briefing in 4 languages (en, ko, ja, zh) using ONLY the verified data below.
Do NOT invent fake prices or unverified news. Never refer to yourself or this report as "AI", "AI briefing", or "AI-generated" in titles, summaries, analysis, highlights, or outlooks — write as neutral institutional market research ("시장 브리핑", "Market Briefing", "市場ブリーフィング", "市场简报").
Instead of shallow news summaries, follow a strict 3-stage analytical structure:
Stage 1 (keyEvents): What specific Bitcoin/crypto catalyst or price action happened right now.
Stage 2 (macroLink): How it connects to global macro (US Treasury yields, Fed rate expectations, USD/DXY, Nasdaq/tech equities, institutional ETF flows).
Stage 3 (watchPoints): Concrete technical levels, upcoming triggers, or risk scenarios to monitor over the next 6-24 hours.

LIVE MARKET SNAPSHOT (${kst.date} ${kst.timeKst}):
- BTC/USD Spot: ${snap.priceUsd ? '$' + snap.priceUsd.toLocaleString('en-US') : 'Unavailable'}
- 24h Change: ${snap.change24h != null ? snap.change24h + '%' : 'Unavailable'}
- 24h Range: ${snap.low24h ? '$' + snap.low24h : 'N/A'} ~ ${snap.high24h ? '$' + snap.high24h : 'N/A'}
- Fear & Greed Index: ${snap.fngVal != null ? `${snap.fngVal}/100 (${snap.fngClass})` : 'Unavailable'}

VERIFIED RECENT HEADLINES:
${headlinesText}

Return STRICT JSON matching this exact schema:
{
  "sentiment": "bullish" | "neutral" | "bearish",
  "keyLevels": {
    "resistance2": <number>,
    "resistance1": <number>,
    "support1": <number>,
    "support2": <number>
  },
  "content": {
    "ko": {
      "title": "SEO 친화적 한국어 브리핑 제목 (45자 이내)",
      "summary": "전체 흐름을 압축한 2~3문장 핵심 리드 문단",
      "analysis": {
        "keyEvents": "01 핵심 이벤트 분석 (2~3문장, 구체적 서술)",
        "macroLink": "02 거시경제 연결고리: 금리·달러·나스닥·ETF 흐름과의 상관관계 (2~3문장)",
        "watchPoints": "03 향후 6~24시간 관전 포인트 및 리스크 시나리오 (2~3문장)"
      },
      "highlights": ["핵심 포인트 1", "핵심 포인트 2", "핵심 포인트 3"],
      "outlook": "투자 판단이 아닌 객관적 시장 전망 2~3문장"
    },
    "en": { "title": "...", "summary": "...", "analysis": { "keyEvents": "...", "macroLink": "...", "watchPoints": "..." }, "highlights": ["...", "...", "..."], "outlook": "..." },
    "ja": { "title": "...", "summary": "...", "analysis": { "keyEvents": "...", "macroLink": "...", "watchPoints": "..." }, "highlights": ["...", "...", "..."], "outlook": "..." },
    "zh": { "title": "...", "summary": "...", "analysis": { "keyEvents": "...", "macroLink": "...", "watchPoints": "..." }, "highlights": ["...", "...", "..."], "outlook": "..." }
  }
}`;

  const ai = await callGemini(prompt);
  const prevPrice = existing.briefings?.[0]?.marketSnapshot?.priceUsd;
  const p = snap.priceUsd || prevPrice || 50000;
  const round500 = (v) => Math.round(v / 500) * 500;
  const keyLevels = {
    resistance2: Number(ai?.keyLevels?.resistance2) || round500(p * 1.04),
    resistance1: Number(ai?.keyLevels?.resistance1) || round500(p * 1.02),
    support1: Number(ai?.keyLevels?.support1) || round500(p * 0.98),
    support2: Number(ai?.keyLevels?.support2) || round500(p * 0.96),
  };

  const newEntry = {
    id: kst.slug,
    slug: kst.slug,
    permalink: `/briefings/${kst.slug}/`,
    publishedAt: kst.publishedAt,
    date: kst.date,
    timeKst: kst.timeKst,
    session: kst.session,
    sentiment: ['bullish', 'neutral', 'bearish'].includes(ai.sentiment) ? ai.sentiment : 'neutral',
    marketSnapshot: snap,
    keyLevels,
    sources: sources.slice(0, 6),
    content: ai.content,
  };

  const deduped = [newEntry, ...existing.briefings.filter((b) => (b.slug || b.id) !== newEntry.slug)].slice(0, MAX_BRIEFINGS);
  const nextData = { updatedAt: kst.publishedAt, briefings: deduped };
  const latestData = {
    updatedAt: kst.publishedAt,
    totalCount: deduped.length,
    briefing: deduped[0] || null,
  };

  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(nextData, null, 2) + '\n', 'utf8');
  fs.writeFileSync(LATEST_DATA_FILE, JSON.stringify(latestData, null, 2) + '\n', 'utf8');
  console.log(`[generate_briefing] Saved data/briefings.json (${deduped.length} total) & data/briefing-latest.json.`);

  // Generate individual non-indexed (noindex, follow) static archive pages for the latest 40 briefings
  const withSlugs = deduped.filter((b) => b.slug).slice(0, MAX_STATIC_PAGES);
  for (let i = 0; i < withSlugs.length; i++) {
    renderBriefingPage(withSlugs[i], withSlugs[i + 1] || null, withSlugs[i - 1] || null);
  }
  renderBriefingsHub(withSlugs);
  console.log(`[generate_briefing] Rendered ${withSlugs.length} static briefing pages + hub.`);

  buildSitemap();
}

main().catch((err) => {
  console.error('[generate_briefing] Fatal error:', err);
  process.exit(1);
});
