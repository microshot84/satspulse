import fs from 'node:fs';
import path from 'node:path';

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.error('ERROR: GEMINI_API_KEY secret is missing.');
  process.exit(1);
}

const SITE_URL = 'https://satspulse.net';
const DATA_FILE = path.join('data', 'briefings.json');
const SITEMAP_FILE = 'sitemap.xml';
const MAX_BRIEFINGS = 60; // 최근 15일치(1일 4회 × 15일) 보관

const RSS_FEEDS = [
  { name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/' },
  { name: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
  { name: 'Decrypt', url: 'https://decrypt.co/feed' }
];

async function fetchJson(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': `SatsPulseBot/1.0 (+${SITE_URL})` }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchText(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': `SatsPulseBot/1.0 (+${SITE_URL})` }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function decodeHtml(str = '') {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRssItems(xml, sourceName) {
  const items = [];
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (const block of itemMatches.slice(0, 12)) {
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const dateMatch = block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i);

    const title = decodeHtml(titleMatch?.[1] || '');
    const url = decodeHtml(linkMatch?.[1] || '');
    const pubDateRaw = decodeHtml(dateMatch?.[1] || '');
    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();

    if (title && url && url.startsWith('http')) {
      items.push({
        source: sourceName,
        title,
        url,
        publishedAt: isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedDate.toISOString()
      });
    }
  }
  return items;
}

async function collectMarketData() {
  let btcUsd = null;
  let change24h = null;
  let btcKrwGlobal = null;
  let btcJpy = null;
  let btcCny = null;
  let btcDominance = null;

  // 1) CoinGecko 기본 시세
  try {
    const cg = await fetchJson(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,krw,jpy,cny&include_24hr_change=true'
    );
    if (cg?.bitcoin?.usd) {
      btcUsd = Number(cg.bitcoin.usd);
      change24h = Number((cg.bitcoin.usd_24h_change ?? 0).toFixed(2));
      btcKrwGlobal = cg.bitcoin.krw ? Math.round(cg.bitcoin.krw) : null;
      btcJpy = cg.bitcoin.jpy ? Math.round(cg.bitcoin.jpy) : null;
      btcCny = cg.bitcoin.cny ? Math.round(cg.bitcoin.cny) : null;
    }
  } catch (e) {
    console.warn('CoinGecko price fallback triggered:', e.message);
  }

  // 2) 폴백: Kraken API (미국 IP에서도 안정적)
  if (!btcUsd) {
    try {
      const kraken = await fetchJson('https://api.kraken.com/0/public/Ticker?pair=XBTUSD');
      const pair = Object.values(kraken?.result || {})[0];
      if (pair?.c?.[0]) {
        btcUsd = Math.round(Number(pair.c[0]));
        const open = Number(pair.o || btcUsd);
        change24h = Number((((btcUsd - open) / open) * 100).toFixed(2));
      }
    } catch (e) {
      console.warn('Kraken fallback failed:', e.message);
    }
  }

  // 3) 최종 폴백: Coinbase API
  if (!btcUsd) {
    const cb = await fetchJson('https://api.coinbase.com/v2/prices/BTC-USD/spot');
    btcUsd = Math.round(Number(cb?.data?.amount));
    change24h = change24h ?? 0;
  }

  // 4) BTC 도미넌스
  try {
    const globalData = await fetchJson('https://api.coingecko.com/api/v3/global');
    if (globalData?.data?.market_cap_percentage?.btc) {
      btcDominance = Number(globalData.data.market_cap_percentage.btc.toFixed(1));
    }
  } catch (e) {
    console.warn('Dominance fetch skipped:', e.message);
  }

  // 5) 공포·탐욕 지수
  let fearGreedValue = null;
  let fearGreedLabel = null;
  try {
    const fng = await fetchJson('https://api.alternative.me/fng/?limit=1');
    const latest = fng?.data?.[0];
    if (latest) {
      fearGreedValue = Number(latest.value);
      fearGreedLabel = latest.value_classification;
    }
  } catch (e) {
    console.warn('Fear & Greed fetch skipped:', e.message);
  }

  // 6) 업비트 KRW 시세 + 환율 -> 김치프리미엄 계산
  let upbitKrw = null;
  let usdKrwRate = null;
  let kimchiPremium = null;
  try {
    const [upbitRes, fxRes] = await Promise.all([
      fetchJson('https://api.upbit.com/v1/ticker?markets=KRW-BTC'),
      fetchJson('https://open.er-api.com/v6/latest/USD')
    ]);
    upbitKrw = Number(upbitRes?.[0]?.trade_price || 0) || null;
    usdKrwRate = Number(fxRes?.rates?.KRW || 0) || null;
    if (upbitKrw && usdKrwRate && btcUsd) {
      const globalKrw = btcUsd * usdKrwRate;
      kimchiPremium = Number((((upbitKrw - globalKrw) / globalKrw) * 100).toFixed(2));
      btcKrwGlobal = Math.round(globalKrw);
    }
  } catch (e) {
    console.warn('Kimchi premium calculation skipped:', e.message);
  }

  return {
    btcUsd: Math.round(btcUsd),
    change24h: change24h ?? 0,
    btcKrwGlobal,
    upbitKrw,
    usdKrwRate: usdKrwRate ? Math.round(usdKrwRate) : null,
    kimchiPremium,
    btcJpy,
    btcCny,
    btcDominance,
    fearGreedValue,
    fearGreedLabel
  };
}

async function collectNews() {
  const results = await Promise.allSettled(
    RSS_FEEDS.map(async (feed) => {
      const xml = await fetchText(feed.url);
      return parseRssItems(xml, feed.name);
    })
  );

  const allItems = [];
  for (const r of results) {
    if (r.status === 'fulfilled') allItems.push(...r.value);
  }

  const seen = new Set();
  const unique = allItems
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .filter((item) => {
      const key = item.title.toLowerCase().slice(0, 50);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  const btcRegex = /bitcoin|btc|etf|satoshi|halving|miner|fed|fomc|inflation|crypto|sec|microstrategy|strategy|blackrock/i;
  const prioritized = unique.filter((item) => btcRegex.test(item.title));
  return (prioritized.length >= 4 ? prioritized : unique).slice(0, 8);
}

function getKstMeta(now = new Date()) {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const yyyy = kst.getUTCFullYear();
  const mm = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(kst.getUTCDate()).padStart(2, '0');
  const hh = kst.getUTCHours();
  const min = String(kst.getUTCMinutes()).padStart(2, '0');

  let slotKey = 'morning';
  let sessionLabels = {
    en: 'Morning Briefing',
    ko: '아침 브리핑',
    ja: '朝のブリーフィング',
    zh: '早间简报'
  };

  if (hh >= 0 && hh < 6) {
    slotKey = 'dawn';
    sessionLabels = {
      en: 'US Session Wrap',
      ko: '심야 · 미국장',
      ja: '深夜 · 米国市場',
      zh: '凌晨 · 美盘快报'
    };
  } else if (hh >= 12 && hh < 18) {
    slotKey = 'afternoon';
    sessionLabels = {
      en: 'Asia-EU Midday',
      ko: '오후 브리핑',
      ja: '午後のブリーフィング',
      zh: '午间简报'
    };
  } else if (hh >= 18) {
    slotKey = 'evening';
    sessionLabels = {
      en: 'EU-US Pre-Market',
      ko: '저녁 브리핑',
      ja: '夕方のブリーフィング',
      zh: '晚间简报'
    };
  }

  return {
    id: `${yyyy}-${mm}-${dd}-${slotKey}`,
    date: `${yyyy}-${mm}-${dd}`,
    timeKst: `${String(hh).padStart(2, '0')}:${min} KST`,
    publishedAt: now.toISOString(),
    slotKey,
    sessionLabels
  };
}

async function generateWithGemini(market, news, kstMeta) {
  const models = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];

  const prompt = `
You are the chief Bitcoin market analyst for SatsPulse, a clean, factual Bitcoin market dashboard.
Generate a concise, high-signal market briefing in 4 languages (en, ko, ja, zh) based STRICTLY on the verified real-time market snapshot and news headlines below.

CRITICAL RULES:
1. NEVER invent prices, percentage changes, ETF inflow numbers, or news events that are not in the provided data.
2. Reflect the exact BTC USD price ($${market.btcUsd.toLocaleString('en-US')}) and 24h change (${market.change24h}%) accurately.
3. For Korean (ko), naturally mention the Kimchi Premium (${market.kimchiPremium !== null ? market.kimchiPremium + '%' : 'N/A'}) if available.
4. Calculate realistic nearby technical keyLevels (support1, support2, resistance1, resistance2) as whole USD integers rounded to the nearest $500 around the current price $${market.btcUsd}.
5. Keep tone objective, sharp, and financial-editorial (not hype, no investment advice).
6. Return ONLY valid JSON matching the exact schema below.

VERIFIED MARKET SNAPSHOT (${kstMeta.date} ${kstMeta.timeKst}):
${JSON.stringify(market, null, 2)}

VERIFIED RECENT NEWS HEADLINES:
${news.map((n, i) => `${i + 1}. [${n.source}] ${n.title}`).join('\n')}

REQUIRED JSON SCHEMA:
{
  "sentiment": "bullish" | "neutral" | "bearish",
  "keyLevels": {
    "resistance2": 0,
    "resistance1": 0,
    "support1": 0,
    "support2": 0
  },
  "en": {
    "title": "Concise 8-12 word English headline",
    "summary": "2-3 sentences summarizing current price action and main drivers.",
    "highlights": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
    "outlook": "1-2 sentences on key levels and what traders are watching next."
  },
  "ko": {
    "title": "자연스러운 한국어 시황 헤드라인 (25~40자)",
    "summary": "현재 비트코인 가격 흐름과 핵심 배경을 정리한 2~3문장.",
    "highlights": ["핵심 포인트 1", "핵심 포인트 2", "핵심 포인트 3"],
    "outlook": "향후 주목해야 할 가격대와 시장 관전 포인트 1~2문장."
  },
  "ja": {
    "title": "簡潔な日本語の市況見出し",
    "summary": "現在のビットコイン価格動向と主な要因を2〜3文で要約。",
    "highlights": ["ポイント1", "ポイント2", "ポイント3"],
    "outlook": "注目すべき価格帯と今後の見通しを1〜2文で記載。"
  },
  "zh": {
    "title": "简洁的中文比特币行情标题",
    "summary": "用2至3句话总结当前价格走势与核心驱动因素。",
    "highlights": ["要点1", "要点2", "要点3"],
    "outlook": "用1至2句话说明关键价位与后续观察重点。"
  }
}
`.trim();

  let lastError = null;
  for (const model of models) {
    try {
      console.log(`Calling Gemini model: ${model}`);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`${model} HTTP ${res.status}: ${errText.slice(0, 300)}`);
      }

      const data = await res.json();
      let rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      rawText = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(rawText);

      if (!parsed?.en?.title || !parsed?.ko?.title || !parsed?.ja?.title || !parsed?.zh?.title) {
        throw new Error(`Incomplete multilingual JSON from ${model}`);
      }
      return parsed;
    } catch (err) {
      console.warn(`Model ${model} failed:`, err.message);
      lastError = err;
    }
  }
  throw lastError || new Error('All Gemini models failed');
}

function updateSitemap(publishedAtIso) {
  const cleanTimestamp = publishedAtIso.replace(/\.\d{3}Z$/, 'Z');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${cleanTimestamp}</lastmod>
    <changefreq>hourly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
  fs.writeFileSync(SITEMAP_FILE, xml, 'utf8');
}

async function main() {
  console.log('1/5 Collecting live Bitcoin market data...');
  const market = await collectMarketData();
  console.log('Market snapshot:', market);

  console.log('2/5 Collecting verified crypto news RSS...');
  const news = await collectNews();
  console.log(`Collected ${news.length} verified headlines.`);

  const kstMeta = getKstMeta();

  console.log('3/5 Generating 4-language briefing via Gemini API...');
  const aiResult = await generateWithGemini(market, news, kstMeta);

  const newEntry = {
    id: kstMeta.id,
    date: kstMeta.date,
    timeKst: kstMeta.timeKst,
    publishedAt: kstMeta.publishedAt,
    session: kstMeta.sessionLabels,
    sentiment: aiResult.sentiment || 'neutral',
    market,
    keyLevels: aiResult.keyLevels || {
      resistance2: Math.round((market.btcUsd * 1.04) / 500) * 500,
      resistance1: Math.round((market.btcUsd * 1.02) / 500) * 500,
      support1: Math.round((market.btcUsd * 0.98) / 500) * 500,
      support2: Math.round((market.btcUsd * 0.96) / 500) * 500
    },
    sources: news.slice(0, 4),
    content: {
      en: aiResult.en,
      ko: aiResult.ko,
      ja: aiResult.ja,
      zh: aiResult.zh
    }
  };

  console.log('4/5 Updating data/briefings.json...');
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

  let existing = { updatedAt: kstMeta.publishedAt, briefings: [] };
  if (fs.existsSync(DATA_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      if (Array.isArray(raw.briefings)) {
        existing = raw;
      }
    } catch (e) {
      console.warn('Could not parse existing briefings.json, starting fresh.');
    }
  }

  const filtered = existing.briefings.filter((b) => b.id !== newEntry.id);
  const updated = {
    updatedAt: kstMeta.publishedAt,
    briefings: [newEntry, ...filtered].slice(0, MAX_BRIEFINGS)
  };

  fs.writeFileSync(DATA_FILE, JSON.stringify(updated, null, 2) + '\n', 'utf8');

  console.log('5/5 Updating sitemap.xml...');
  updateSitemap(kstMeta.publishedAt);

  console.log(`Done! Saved briefing "${newEntry.id}" & updated sitemap.xml (total: ${updated.briefings.length}).`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
