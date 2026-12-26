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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/market-live') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method Not Allowed', { status: 405 });
      return handleMarketLive(request, ctx);
    }
    return env.ASSETS.fetch(request);
  },
};
