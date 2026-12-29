// Client script for /tools/marketcap/ (inlined by tool_marketcap_page.mjs)
const MD = __MCAP_DICT__;
const M_TITLES = __MCAP_TITLES__;
const $ = (id) => document.getElementById(id);

const BTC_SUPPLY = 19960000;

// Consistent with index.html ASSET_BENCHMARKS + global asset classes
const BENCHMARKS = [
  { symbol: 'GOLD', capB: 18200, quick: true, name: { ko: '금 (Gold)', en: 'Gold', ja: '金 (Gold)', zh: '黄金 (Gold)' } },
  { symbol: 'SILVER', capB: 1720, quick: true, name: { ko: '은 (Silver)', en: 'Silver', ja: '銀 (Silver)', zh: '白银 (Silver)' } },
  { symbol: 'NVDA', capB: 3350, quick: true, name: { ko: '엔비디아', en: 'NVIDIA', ja: 'NVIDIA', zh: '英伟达' } },
  { symbol: 'AAPL', capB: 3750, quick: true, name: { ko: '애플', en: 'Apple', ja: 'Apple', zh: '苹果' } },
  { symbol: 'MSFT', capB: 3250, quick: true, name: { ko: '마이크로소프트', en: 'Microsoft', ja: 'Microsoft', zh: '微软' } },
  { symbol: 'AMZN', capB: 2400, quick: false, name: { ko: '아마존', en: 'Amazon', ja: 'Amazon', zh: '亚马逊' } },
  { symbol: 'GOOG', capB: 2350, quick: false, name: { ko: '알파벳 (Google)', en: 'Alphabet', ja: 'Alphabet', zh: 'Alphabet' } },
  { symbol: '2222.SR', capB: 1780, quick: false, name: { ko: '사우디 아람코', en: 'Saudi Aramco', ja: 'サウジアラムコ', zh: '沙特阿美' } },
  { symbol: 'META', capB: 1550, quick: false, name: { ko: '메타 (Meta)', en: 'Meta', ja: 'Meta', zh: 'Meta' } },
  { symbol: 'TSLA', capB: 1350, quick: false, name: { ko: '테슬라 (Tesla)', en: 'Tesla', ja: 'Tesla', zh: '特斯拉' } },
  { symbol: 'TSM', capB: 1050, quick: false, name: { ko: 'TSMC', en: 'TSMC', ja: 'TSMC', zh: '台积电' } },
  { symbol: 'BRK.B', capB: 1000, quick: false, name: { ko: '버크셔 해서웨이', en: 'Berkshire Hathaway', ja: 'バークシャー', zh: '伯克希尔' } },
  { symbol: 'EQUITIES', capB: 115000, quick: true, name: { ko: '글로벌 주식', en: 'Global Equities', ja: '世界株式', zh: '全球股市' } },
  { symbol: 'BONDS', capB: 135000, quick: true, name: { ko: '글로벌 채권', en: 'Global Bonds', ja: '世界債券', zh: '全球债市' } },
];

const RATIO_PRESETS = [10, 25, 50, 100, 150];

const st = {
  usd: 95000,
  fxKrw: 1450,
  liveMode: 'fallback',
  symbol: 'GOLD',
  ratio: 50,
  customCapT: null,
};

function T(k) { const d = MD[curLang] || MD.ko; return d[k] != null ? d[k] : (MD.ko[k] || ''); }
function fInt(n) { return Math.round(n).toLocaleString('en-US'); }
function fCapT(capB) {
  const t = capB / 1000;
  return '$' + t.toLocaleString('en-US', { minimumFractionDigits: t >= 10 ? 2 : 2, maximumFractionDigits: 2 }) + 'T';
}
function getBench() { return BENCHMARKS.find((b) => b.symbol === st.symbol) || BENCHMARKS[0]; }
function benchName(b) { return (b.name && (b.name[curLang] || b.name.en)) || b.symbol; }

async function getJson(url) {
  try {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}

function readCache() {
  try {
    const c = JSON.parse(safeGet('sp_live_cache_v1', '') || 'null');
    if (!c || !c.ts || Date.now() - c.ts > 86400000 || !c.live) return null;
    const usd = Number(c.live.priceUsd);
    const krw = c.fx && Number(c.fx.KRW);
    if (usd > 0) return { usd, krw: krw > 0 ? krw : 0 };
  } catch (e) {}
  return null;
}

function writeCache(usd, krw) {
  try {
    let c = null;
    try { c = JSON.parse(safeGet('sp_live_cache_v1', '') || 'null'); } catch (e) {}
    if (!c || typeof c !== 'object') c = {};
    c.ts = Date.now();
    c.live = Object.assign({}, c.live || {}, { priceUsd: usd });
    c.fx = Object.assign({}, c.fx || {}, { KRW: krw });
    safeSet('sp_live_cache_v1', JSON.stringify(c));
  } catch (e) {}
}

async function loadLive() {
  let usd = 0, krw = 0;
  const pj = await getJson('/api/market-live');
  if (pj) {
    if (pj.binance && parseFloat(pj.binance.lastPrice) > 0) usd = parseFloat(pj.binance.lastPrice);
    if (pj.fx && pj.fx.KRW > 0) krw = pj.fx.KRW;
  }
  if (!(usd > 0)) {
    const b = await getJson('https://data-api.binance.vision/api/v3/ticker/price?symbol=BTCUSDT') || await getJson('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT');
    if (b && parseFloat(b.price) > 0) usd = parseFloat(b.price);
  }
  if (!(krw > 0)) {
    const e = await getJson('https://open.er-api.com/v6/latest/USD');
    if (e && e.rates && e.rates.KRW > 0) krw = e.rates.KRW;
  }
  if (usd > 0) {
    st.usd = usd;
    if (krw > 0) st.fxKrw = krw;
    st.liveMode = 'live';
    writeCache(st.usd, st.fxKrw);
  } else if (st.liveMode !== 'live') {
    const c = readCache();
    if (c) {
      st.usd = c.usd;
      if (c.krw > 0) st.fxKrw = c.krw;
      st.liveMode = 'cache';
    }
  }
  renderAll(false);
}

function renderQuickAssets() {
  const wrap = $('mc-quick-assets');
  if (!wrap) return;
  wrap.innerHTML = BENCHMARKS.filter((b) => b.quick).map((b) => {
    const act = st.customCapT == null && st.symbol === b.symbol;
    return '<button type="button" class="tl-chip' + (act ? ' active' : '') + '" aria-pressed="' + (act ? 'true' : 'false') + '" data-sym="' + b.symbol + '">' +
      benchName(b) + ' (' + fCapT(b.capB) + ')' +
      '</button>';
  }).join('');
  wrap.querySelectorAll('[data-sym]').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.symbol = btn.getAttribute('data-sym');
      st.customCapT = null;
      renderAll(true);
    });
  });
}

function renderSelect() {
  const sel = $('mc-asset-select');
  if (!sel) return;
  sel.innerHTML = BENCHMARKS.map((b) => '<option value="' + b.symbol + '">' + benchName(b) + ' (' + fCapT(b.capB) + ')</option>').join('');
  sel.value = st.symbol;
}

function renderRatioChips() {
  const wrap = $('mc-ratio-chips');
  if (!wrap) return;
  wrap.innerHTML = RATIO_PRESETS.map((r) => {
    const act = st.customCapT == null && st.ratio === r;
    return '<button type="button" class="tl-chip' + (act ? ' active' : '') + '" aria-pressed="' + (act ? 'true' : 'false') + '" data-ratio="' + r + '">' + r + '%</button>';
  }).join('');
  wrap.querySelectorAll('[data-ratio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.ratio = Number(btn.getAttribute('data-ratio'));
      st.customCapT = null;
      renderAll(true);
    });
  });
}

function renderAll(syncInputs) {
  const bench = getBench();
  const targetCapB = st.customCapT != null && st.customCapT > 0 ? st.customCapT * 1000 : bench.capB * (st.ratio / 100);
  const liveCapB = (st.usd * BTC_SUPPLY) / 1e9;
  const targetUsd = (targetCapB * 1e9) / BTC_SUPPLY;
  const targetKrw = targetUsd * st.fxKrw;
  const mult = st.usd > 0 ? targetUsd / st.usd : 0;
  const upside = (mult - 1) * 100;

  $('mc-slider').value = st.ratio;
  $('mc-ratio-val').textContent = st.customCapT != null ? (targetCapB / bench.capB * 100).toFixed(1) + '%' : st.ratio + '%';
  if (syncInputs && document.activeElement !== $('mc-custom-t')) {
    $('mc-custom-t').value = (targetCapB / 1000).toFixed(2);
  }

  $('kpi-target-usd').textContent = '$' + fInt(targetUsd);
  $('kpi-target-krw').textContent = '₩' + fInt(targetKrw);
  $('kpi-mult').textContent = mult.toFixed(2) + 'x';
  const upEl = $('kpi-upside');
  upEl.textContent = (upside >= 0 ? '+' : '') + upside.toFixed(1) + '%';
  upEl.style.color = upside >= 0 ? 'var(--green)' : 'var(--red)';
  $('kpi-target-cap').textContent = fCapT(targetCapB);
  $('kpi-live-cap').textContent = fCapT(liveCapB);
  $('kpi-live-btc').textContent = '$' + fInt(st.usd) + ' · ₩' + fInt(st.usd * st.fxKrw);

  // Horizontal comparison bars
  const maxCap = Math.max(liveCapB, targetCapB, bench.capB, 1);
  const pct = (v) => Math.max(2, Math.min(100, (v / maxCap) * 100)).toFixed(1) + '%';
  $('cmp-btc-val').textContent = fCapT(liveCapB);
  $('cmp-btc-bar').style.width = pct(liveCapB);
  $('cmp-target-val').textContent = fCapT(targetCapB) + ' (' + mult.toFixed(2) + 'x)';
  $('cmp-target-bar').style.width = pct(targetCapB);
  $('cmp-bench-name').textContent = benchName(bench);
  $('cmp-bench-val').textContent = fCapT(bench.capB);
  $('cmp-bench-bar').style.width = pct(bench.capB);

  const statusEl = $('mc-status');
  if (statusEl) {
    statusEl.textContent = st.liveMode === 'live' ? T('statusLive') : (st.liveMode === 'cache' ? T('statusCache') : T('statusFallback'));
  }

  renderQuickAssets();
  renderRatioChips();
}

function applyMcapLang(lang) {
  if (!MD[lang]) lang = 'ko';
  curLang = lang;
  document.documentElement.lang = lang;
  safeSet('sp_lang', lang);
  syncShellNav(lang);
  const d = MD[lang] || MD.ko;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = d[el.getAttribute('data-i18n')];
    if (v != null) el.textContent = v;
  });
  document.title = M_TITLES[lang] || M_TITLES.ko;
  renderSelect();
  renderAll(true);
}

document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => applyMcapLang(b.getAttribute('data-lang'))));
$('mc-asset-select').addEventListener('change', (e) => {
  st.symbol = e.target.value;
  st.customCapT = null;
  renderAll(true);
});
$('mc-slider').addEventListener('input', (e) => {
  st.ratio = Number(e.target.value);
  st.customCapT = null;
  renderAll(true);
});
$('mc-custom-t').addEventListener('input', (e) => {
  const v = parseFloat(e.target.value);
  if (Number.isFinite(v) && v > 0) {
    st.customCapT = v;
    renderAll(false);
  }
});

const cached = readCache();
if (cached) {
  st.usd = cached.usd;
  if (cached.krw > 0) st.fxKrw = cached.krw;
  st.liveMode = 'cache';
}
applyMcapLang(curLang);
loadLive();
setInterval(() => { if (!document.hidden) loadLive(); }, 15000);
