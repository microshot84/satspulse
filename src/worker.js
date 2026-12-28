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

const KIMP_HISTORY_TTL = 7200;
const KIMP_HISTORY_CACHE_CONTROL = `public, max-age=600, s-maxage=${KIMP_HISTORY_TTL}`;
const KIMP_UPBIT_BATCH_DELAY_MS = 300;
const KIMP_UPBIT_RETRY_DELAY_MS = 400;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const round2 = (v) => Math.round(v * 100) / 100;

function parseKimpHistoryDays(searchParams) {
  const raw = searchParams.get('days');
  if (raw === null || raw === '') return { days: 90 };
  if (raw === '90') return { days: 90 };
  if (raw === '365') return { days: 365 };
  return { error: 'invalid_days' };
}

async function fetchUpbitCandleBatch(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(url, {
        signal: AbortSignal.timeout(5000),
        headers: { accept: 'application/json', 'User-Agent': UA },
      });
      if (r.status === 429 && attempt === 0) {
        await sleep(KIMP_UPBIT_RETRY_DELAY_MS);
        continue;
      }
      if (!r.ok) return null;
      const data = await r.json();
      return Array.isArray(data) ? data : null;
    } catch (e) {
      return null;
    }
  }
  return null;
}

function addUpbitCandlesToMap(map, candles) {
  for (const c of candles) {
    const day = String((c && c.candle_date_time_utc) || '').slice(0, 10);
    const krw = num(c && c.trade_price);
    if (ISO_DATE_RE.test(day) && krw > 0 && !map.has(day)) {
      map.set(day, krw);
    }
  }
}

async function fetchUpbitKrwHistory(days) {
  const map = new Map();
  if (days === 90) {
    const batch = await fetchUpbitCandleBatch('https://api.upbit.com/v1/candles/days?market=KRW-BTC&count=95');
    if (!batch || !batch.length) return null;
    addUpbitCandlesToMap(map, batch);
    return map.size >= 80 ? { source: 'upbit', map } : null;
  }

  const batch1 = await fetchUpbitCandleBatch('https://api.upbit.com/v1/candles/days?market=KRW-BTC&count=200');
  if (!batch1 || !batch1.length) return null;
  addUpbitCandlesToMap(map, batch1);

  const oldest = batch1[batch1.length - 1];
  const rawTo = oldest && oldest.candle_date_time_utc ? String(oldest.candle_date_time_utc) : '';
  if (!rawTo) return null;
  const to = rawTo.endsWith('Z') ? rawTo : `${rawTo}Z`;

  await sleep(KIMP_UPBIT_BATCH_DELAY_MS);
  const batch2 = await fetchUpbitCandleBatch(
    `https://api.upbit.com/v1/candles/days?market=KRW-BTC&count=175&to=${encodeURIComponent(to)}`
  );
  if (batch2 && batch2.length) {
    addUpbitCandlesToMap(map, batch2);
  }
  return map.size >= 350 ? { source: 'upbit', map } : null;
}

async function fetchBithumbKrwHistory() {
  try {
    const j = await getJson('https://api.bithumb.com/public/candlestick/BTC_KRW/24h', 6000, { 'User-Agent': UA });
    if (!j || !Array.isArray(j.data)) return null;
    const map = new Map();
    for (const row of j.data) {
      if (!Array.isArray(row) || row.length < 3) continue;
      const ms = Number(row[0]);
      const close = num(row[2]);
      if (Number.isFinite(ms) && ms > 0 && close > 0) {
        map.set(formatIsoDateUtc(ms), close);
      }
    }
    return map.size >= 20 ? { source: 'bithumb', map } : null;
  } catch (e) {
    return null;
  }
}

async function fetchKrwHistory(days) {
  const upbit = await fetchUpbitKrwHistory(days);
  if (upbit) return upbit;
  const bithumb = await fetchBithumbKrwHistory();
  if (bithumb && bithumb.map.size >= (days === 365 ? 350 : 20)) return bithumb;
  return null;
}

async function fetchBinanceUsdHistory(days) {
  const limit = days === 365 ? 375 : 100;
  const minCount = days === 365 ? 350 : 20;
  const sources = [
    { name: 'binance', url: `https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=${limit}` },
    { name: 'binance.vision', url: `https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=${limit}` },
    { name: 'binance.us', url: `https://api.binance.us/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=${limit}` },
  ];
  for (const src of sources) {
    try {
      const arr = await getJson(src.url, 5000, { 'User-Agent': UA });
      if (!Array.isArray(arr)) continue;
      const map = new Map();
      for (const k of arr) {
        if (!Array.isArray(k) || k.length < 5) continue;
        const ms = Number(k[0]);
        const close = num(k[4]);
        if (Number.isFinite(ms) && ms > 0 && close > 0) {
          map.set(formatIsoDateUtc(ms), close);
        }
      }
      if (map.size >= minCount) return { source: src.name, map };
    } catch (e) {}
  }
  return null;
}

async function handleKimpHistory(request, ctx) {
  const url = new URL(request.url);
  const parsed = parseKimpHistoryDays(url.searchParams);
  if (parsed.error) {
    return fxHistoryJsonResponse({ ok: false, error: parsed.error, series: [] }, 400, 'no-store');
  }

  const { days } = parsed;
  const cache = caches.default;
  const key = new Request(`${url.origin}/api/kimp-history?days=${days}`, { method: 'GET' });
  const hit = await cache.match(key);
  if (hit) return hit;

  const now = new Date();
  const todayMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const to = formatIsoDateUtc(todayMs);
  const from = formatIsoDateUtc(todayMs - (days + 14) * DAY_MS);

  const [krwRes, usdRes, fxUpstream] = await Promise.all([
    fetchKrwHistory(days),
    fetchBinanceUsdHistory(days),
    fetchFxHistoryUpstream(from, to),
  ]);

  if (!krwRes || !usdRes || !fxUpstream) {
    return fxHistoryJsonResponse(
      { ok: false, error: 'upstream_unavailable', days, series: [] },
      200,
      'no-store'
    );
  }

  const fxRates = fxUpstream.rates;
  const fxDates = Object.keys(fxRates).sort();
  if (!fxDates.length) {
    return fxHistoryJsonResponse(
      { ok: false, error: 'upstream_unavailable', days, series: [] },
      200,
      'no-store'
    );
  }

  const getNearestFx = (day) => {
    if (fxRates[day] && fxRates[day].KRW) return fxRates[day].KRW;
    for (let i = fxDates.length - 1; i >= 0; i--) {
      if (fxDates[i] <= day && fxRates[fxDates[i]] && fxRates[fxDates[i]].KRW) {
        return fxRates[fxDates[i]].KRW;
      }
    }
    return fxRates[fxDates[0]].KRW;
  };

  const sortedDates = Array.from(krwRes.map.keys()).sort();
  const points = [];
  for (const date of sortedDates) {
    const krw = krwRes.map.get(date);
    const usd = usdRes.map.get(date);
    const fx = getNearestFx(date);
    if (krw > 0 && usd > 0 && fx > 0) {
      const prem = (krw / (usd * fx) - 1) * 100;
      if (Number.isFinite(prem) && prem > -15 && prem < 40) {
        points.push({
          date,
          prem: round2(prem),
          krw: Math.round(krw),
          usd: round2(usd),
          fx: round2(fx),
        });
      }
    }
  }

  const series = points.slice(-days);
  if (series.length < 20) {
    return fxHistoryJsonResponse(
      { ok: false, error: 'upstream_unavailable', days, series: [] },
      200,
      'no-store'
    );
  }

  let sum = 0;
  let min = Infinity;
  let max = -Infinity;
  for (const item of series) {
    sum += item.prem;
    if (item.prem < min) min = item.prem;
    if (item.prem > max) max = item.prem;
  }

  const res = fxHistoryJsonResponse(
    {
      ok: true,
      days,
      source: `${krwRes.source}+${usdRes.source}+${fxUpstream.source}`,
      series,
      stats: {
        avg: round2(sum / series.length),
        min: round2(min),
        max: round2(max),
      },
    },
    200,
    KIMP_HISTORY_CACHE_CONTROL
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
    if (url.pathname === '/api/fx-history' || url.pathname === '/api/kimp-history') {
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
      return url.pathname === '/api/fx-history'
        ? handleFxHistory(request, ctx)
        : handleKimpHistory(request, ctx);
    }
    return env.ASSETS.fetch(request);
  },
};
