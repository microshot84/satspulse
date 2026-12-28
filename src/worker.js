const TTL = 15;
const CACHE_CONTROL = `public, s-maxage=${TTL}, stale-while-revalidate=30`;

async function getJson(url, ms = 5000, extra = {}) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms), headers: { accept: 'application/json', ...extra } });
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return r.json();
}

const UA = 'Mozilla/5.0 (compatible; SatsPulse/1.0; +https://satspulse.net)';
const FX_KEYS = ['USD', 'KRW', 'JPY', 'CNY', 'EUR', 'GBP', 'CAD', 'SEK', 'CHF'];
const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };

async function binanceTicker() {
  const urls = ['https://data-api.binance.vision/api/v3/ticker/24hr?symbol=BTCUSDT', 'https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT'];
  for (const u of urls) {
    try {
      const j = await getJson(u, 4000, { 'User-Agent': UA });
      if (num(j.lastPrice) > 0) return j;
    } catch (e) {}
  }
  throw new Error('binance');
}

async function coinbaseTicker() {
  const j = await getJson('https://api.exchange.coinbase.com/products/BTC-USD/stats', 4000, { 'User-Agent': UA });
  const last = num(j.last), open = num(j.open);
  if (!(last > 0)) throw new Error('coinbase');
  return { lastPrice: String(last), priceChangePercent: open > 0 ? String(((last - open) / open) * 100) : '0', lowPrice: String(num(j.low)), highPrice: String(num(j.high)), quoteVolume: String(num(j.volume) * last) };
}

async function bitstampTicker() {
  const j = await getJson('https://www.bitstamp.net/api/v2/ticker/btcusd/', 4000, { 'User-Agent': UA });
  const last = num(j.last), open = num(j.open);
  if (!(last > 0)) throw new Error('bitstamp');
  return { lastPrice: String(last), priceChangePercent: open > 0 ? String(((last - open) / open) * 100) : String(num(j.percent_change_24)), lowPrice: String(num(j.low)), highPrice: String(num(j.high)), quoteVolume: String(num(j.volume) * num(j.vwap || last)) };
}

async function krakenTicker() {
  const j = await getJson('https://api.kraken.com/0/public/Ticker?pair=XBTUSD', 4000, { 'User-Agent': UA });
  const t = j && j.result && Object.values(j.result)[0];
  const last = t ? num(t.c[0]) : 0, open = t ? num(t.o) : 0;
  if (!(last > 0)) throw new Error('kraken');
  return { lastPrice: String(last), priceChangePercent: open > 0 ? String(((last - open) / open) * 100) : '0', lowPrice: String(num(t.l[1])), highPrice: String(num(t.h[1])), quoteVolume: String(num(t.v[1]) * num(t.p[1] || last)) };
}

async function globalTicker() {
  for (const f of [binanceTicker, coinbaseTicker, bitstampTicker, krakenTicker]) {
    try { return await f(); } catch (e) {}
  }
  throw new Error('no global ticker');
}

async function buildPayload() {
  const [bn, up, fx] = await Promise.allSettled([
    globalTicker(),
    getJson('https://api.upbit.com/v1/ticker?markets=KRW-BTC'),
    getJson('https://open.er-api.com/v6/latest/USD'),
  ]);
  const upbit = up.status === 'fulfilled' && up.value && up.value[0] && up.value[0].trade_price > 0 ? up.value[0] : null;
  let bithumb = null;
  if (!upbit) {
    const bt = await Promise.allSettled([getJson('https://api.bithumb.com/public/ticker/BTC_KRW')]);
    if (bt[0].status === 'fulfilled' && bt[0].value && bt[0].value.data) bithumb = bt[0].value.data;
  }
  return {
    ts: Date.now(),
    binance: bn.status === 'fulfilled' ? bn.value : null,
    upbit,
    bithumb,
    fx: fx.status === 'fulfilled' && fx.value && fx.value.rates ? Object.fromEntries(FX_KEYS.filter((k) => fx.value.rates[k] != null).map((k) => [k, fx.value.rates[k]])) : null,
  };
}

async function handleMarketLive(request, ctx) {
  const cache = caches.default;
  const key = new Request(new URL(request.url).origin + '/api/market-live', { method: 'GET' });
  const hit = await cache.match(key);
  if (hit) return hit;
  const body = await buildPayload();
  const ok = body.binance || body.upbit || body.bithumb;
  const res = new Response(JSON.stringify(body), {
    status: ok ? 200 : 502,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': ok ? CACHE_CONTROL : 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });
  if (ok) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

const FX_HISTORY_TTL = 21600;
const FX_HISTORY_CACHE_CONTROL = `public, max-age=3600, s-maxage=${FX_HISTORY_TTL}`;
const FX_HISTORY_DEFAULT_DAYS = 90;
const FX_HISTORY_MAX_DAYS = 400;
const DAY_MS = 86400000;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseIsoDateUtc(str) {
  if (typeof str !== 'string' || !ISO_DATE_RE.test(str)) return null;
  const [y, m, d] = str.split('-').map(Number);
  const ms = Date.UTC(y, m - 1, d);
  const dt = new Date(ms);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return ms;
}

function formatIsoDateUtc(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function parseFxHistoryRange(searchParams) {
  const now = new Date();
  const todayMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const fromParam = searchParams.get('from');
  const toParam = searchParams.get('to');
  const daysParam = searchParams.get('days');

  let days = FX_HISTORY_DEFAULT_DAYS;
  if (daysParam !== null && daysParam !== '') {
    if (!/^\d+$/.test(daysParam)) return { error: 'invalid_days' };
    days = Number(daysParam);
    if (!Number.isInteger(days) || days < 1 || days > FX_HISTORY_MAX_DAYS) return { error: 'invalid_days' };
  }

  let toMs = todayMs;
  if (toParam !== null && toParam !== '') {
    toMs = parseIsoDateUtc(toParam);
    if (toMs === null) return { error: 'invalid_date' };
  }

  let fromMs;
  if (fromParam !== null && fromParam !== '') {
    fromMs = parseIsoDateUtc(fromParam);
    if (fromMs === null) return { error: 'invalid_date' };
  } else {
    fromMs = toMs - days * DAY_MS;
  }

  if (fromMs > toMs) return { error: 'invalid_range' };
  if (Math.round((toMs - fromMs) / DAY_MS) > FX_HISTORY_MAX_DAYS) return { error: 'range_too_large' };

  return { from: formatIsoDateUtc(fromMs), to: formatIsoDateUtc(toMs) };
}

function normalizeFxRates(rawRates) {
  if (!rawRates || typeof rawRates !== 'object') return {};
  const out = {};
  for (const [day, entry] of Object.entries(rawRates)) {
    if (!ISO_DATE_RE.test(day) || !entry || typeof entry !== 'object') continue;
    const krw = num(entry.KRW);
    if (krw > 0) out[day] = { KRW: krw };
  }
  return out;
}

async function fetchFxHistoryUpstream(from, to) {
  const sources = [
    {
      name: 'frankfurter.dev',
      url: `https://api.frankfurter.dev/v1/${from}..${to}?base=USD&symbols=KRW`,
    },
    {
      name: 'frankfurter.app',
      url: `https://api.frankfurter.app/${from}..${to}?from=USD&to=KRW`,
    },
  ];
  for (const src of sources) {
    try {
      const j = await getJson(src.url, 5000, { 'User-Agent': UA });
      const rates = normalizeFxRates(j && j.rates);
      if (Object.keys(rates).length > 0) {
        return { source: src.name, rates };
      }
    } catch (e) {}
  }
  return null;
}

function fxHistoryJsonResponse(body, status, cacheControl) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      'Access-Control-Allow-Origin': '*',
      'X-Robots-Tag': 'noindex',
    },
  });
}

async function handleFxHistory(request, ctx) {
  const url = new URL(request.url);
  const range = parseFxHistoryRange(url.searchParams);
  if (range.error) {
    return fxHistoryJsonResponse({ ok: false, error: range.error, rates: {} }, 400, 'no-store');
  }

  const { from, to } = range;
  const cache = caches.default;
  const key = new Request(`${url.origin}/api/fx-history?from=${from}&to=${to}`, { method: 'GET' });
  const hit = await cache.match(key);
  if (hit) return hit;

  const upstream = await fetchFxHistoryUpstream(from, to);
  if (!upstream) {
    return fxHistoryJsonResponse(
      { ok: false, error: 'upstream_unavailable', from, to, rates: {} },
      200,
      'no-store'
    );
  }

  const res = fxHistoryJsonResponse(
    { ok: true, source: upstream.source, from, to, rates: upstream.rates },
    200,
    FX_HISTORY_CACHE_CONTROL
  );
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/market-live') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method Not Allowed', { status: 405 });
      return handleMarketLive(request, ctx);
    }
    if (url.pathname === '/api/fx-history') {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
            'X-Robots-Tag': 'noindex',
          },
        });
      }
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', {
          status: 405,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'X-Robots-Tag': 'noindex',
          },
        });
      }
      return handleFxHistory(request, ctx);
    }
    return env.ASSETS.fetch(request);
  },
};
