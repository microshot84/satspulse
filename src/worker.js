const TTL = 15;
const CACHE_CONTROL = `public, s-maxage=${TTL}, stale-while-revalidate=30`;

async function getJson(url, ms = 5000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms), headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return r.json();
}

async function buildPayload() {
  const [bn, up, fx] = await Promise.allSettled([
    getJson('https://data-api.binance.vision/api/v3/ticker/24hr?symbol=BTCUSDT')
      .catch(() => getJson('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT')),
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
    fx: fx.status === 'fulfilled' && fx.value && fx.value.rates ? fx.value.rates : null,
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
