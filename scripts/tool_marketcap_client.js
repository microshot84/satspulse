// Client script for /tools/marketcap/ (inlined by tool_marketcap_page.mjs)
const MD = __MCAP_DICT__;
const M_TITLES = __MCAP_TITLES__;
const $ = (id) => document.getElementById(id);

const FALLBACK_BTC_SUPPLY = 19960000;
function getCirculatingSupply(blockHeight, fallback) {
  if (!Number.isFinite(blockHeight) || blockHeight <= 0) return fallback;
  let remaining = Math.floor(blockHeight);
  let subsidy = 50;
  let supply = 0;
  while (remaining > 0 && subsidy > 0) {
    const blocksInEra = Math.min(remaining, 210000);
    supply += blocksInEra * subsidy;
    remaining -= blocksInEra;
    subsidy /= 2;
  }
  return supply;
}

// Consistent with index.html ASSET_BENCHMARKS + global asset classes
const BENCHMARKS = [
  { symbol: 'GOLD', capB: 18200, quick: true, sem: 'sem-gold', name: { ko: '금 (Gold)', en: 'Gold', ja: '金 (Gold)', zh: '黄金 (Gold)' } },
  { symbol: 'SILVER', capB: 1720, quick: true, sem: 'sem-silver', name: { ko: '은 (Silver)', en: 'Silver', ja: '銀 (Silver)', zh: '白银 (Silver)' } },
  { symbol: 'NVDA', capB: 3350, quick: true, sem: 'sem-stock', name: { ko: '엔비디아', en: 'NVIDIA', ja: 'NVIDIA', zh: '英伟达' } },
  { symbol: 'AAPL', capB: 3750, quick: true, sem: 'sem-stock', name: { ko: '애플', en: 'Apple', ja: 'Apple', zh: '苹果' } },
  { symbol: 'MSFT', capB: 3250, quick: true, sem: 'sem-stock', name: { ko: '마이크로소프트', en: 'Microsoft', ja: 'Microsoft', zh: '微软' } },
  { symbol: 'AMZN', capB: 2400, quick: false, sem: 'sem-stock', name: { ko: '아마존', en: 'Amazon', ja: 'Amazon', zh: '亚马逊' } },
  { symbol: 'GOOG', capB: 2350, quick: false, sem: 'sem-stock', name: { ko: '알파벳 (Google)', en: 'Alphabet', ja: 'Alphabet', zh: 'Alphabet' } },
  { symbol: '2222.SR', capB: 1780, quick: false, sem: 'sem-stock', name: { ko: '사우디 아람코', en: 'Saudi Aramco', ja: 'サウジアラムコ', zh: '沙特阿美' } },
  { symbol: 'META', capB: 1550, quick: false, sem: 'sem-stock', name: { ko: '메타 (Meta)', en: 'Meta', ja: 'Meta', zh: 'Meta' } },
  { symbol: 'TSLA', capB: 1350, quick: false, sem: 'sem-stock', name: { ko: '테슬라 (Tesla)', en: 'Tesla', ja: 'Tesla', zh: '特斯拉' } },
  { symbol: 'TSM', capB: 1050, quick: false, sem: 'sem-stock', name: { ko: 'TSMC', en: 'TSMC', ja: 'TSMC', zh: '台积电' } },
  { symbol: 'AVGO', capB: 1050, quick: false, sem: 'sem-stock', name: { ko: '브로드컴', en: 'Broadcom', ja: 'Broadcom', zh: '博通 (Broadcom)' } },
  { symbol: 'BRK.B', capB: 1000, quick: false, sem: 'sem-stock', name: { ko: '버크셔 해서웨이', en: 'Berkshire Hathaway', ja: 'バークシャー', zh: '伯克希尔' } },
  { symbol: 'MUSK', capB: 949.6, quick: false, sem: 'sem-ref', name: { ko: '일론 머스크 순자산', en: 'Elon Musk Net Worth', ja: 'イーロン・マスク純資産', zh: '马斯克净资产' } },
  { symbol: 'PLAT', capB: 280, quick: false, sem: 'sem-silver', name: { ko: '백금 (Platinum)', en: 'Platinum', ja: 'プラチナ', zh: '铂金 (Platinum)' } },
  { symbol: '005930.KS', capB: 270, quick: false, sem: 'sem-stock', name: { ko: '삼성전자', en: 'Samsung Electronics', ja: 'サムスン電子', zh: '三星电子' } },
  { symbol: 'COPPER', capB: 235, quick: false, sem: 'sem-copper', name: { ko: '구리 (연간 공급 추정치)', en: 'Copper (Annual Supply Est.)', ja: '銅 (年間供給推計)', zh: '铜 (年供应估值)' } },
  { symbol: 'EQUITIES', capB: 115000, quick: true, sem: 'sem-equities', name: { ko: '글로벌 주식', en: 'Global Equities', ja: '世界株式', zh: '全球股市' } },
  { symbol: 'BONDS', capB: 135000, quick: true, sem: 'sem-bonds', name: { ko: '글로벌 채권', en: 'Global Bonds', ja: '世界債券', zh: '全球债市' } },
];

const ASSET_QUERY_ALIAS = {
  gold: 'GOLD',
  silver: 'SILVER',
  platinum: 'PLAT',
  plat: 'PLAT',
  copper: 'COPPER',
  nvidia: 'NVDA',
  nvda: 'NVDA',
  apple: 'AAPL',
  aapl: 'AAPL',
  msft: 'MSFT',
  microsoft: 'MSFT',
  amazon: 'AMZN',
  amzn: 'AMZN',
  alphabet: 'GOOG',
  google: 'GOOG',
  goog: 'GOOG',
  aramco: '2222.SR',
  '2222.sr': '2222.SR',
  meta: 'META',
  tesla: 'TSLA',
  tsla: 'TSLA',
  tsmc: 'TSM',
  tsm: 'TSM',
  broadcom: 'AVGO',
  avgo: 'AVGO',
  berkshire: 'BRK.B',
  'brk.b': 'BRK.B',
  musk: 'MUSK',
  samsung: '005930.KS',
  '005930.ks': '005930.KS',
  global_equities: 'EQUITIES',
  equities: 'EQUITIES',
  global_bonds: 'BONDS',
  bonds: 'BONDS',
};

function resolveAssetParam() {
  try {
    const raw = new URLSearchParams(window.location.search).get('asset');
    if (!raw) return null;
    const key = raw.trim().toLowerCase();
    const mapped = ASSET_QUERY_ALIAS[key] || raw.trim().toUpperCase();
    return BENCHMARKS.some((b) => b.symbol === mapped) ? mapped : null;
  } catch (e) { return null; }
}

const RATIO_PRESETS = [10, 25, 50, 100, 150];
const initialAsset = resolveAssetParam();

const st = {
  usd: 95000,
  fxKrw: 1450,
  liveMode: 'fallback',
  btcBlockHeight: (() => {
    const h = parseInt(safeGet('sp_btc_height_v1', ''), 10);
    return (h > 840000 && h < 2000000) ? h : null;
  })(),
  symbol: initialAsset || 'GOLD',
  ratio: initialAsset ? 100 : 50,
  customCapT: null,
};

function getLiveBtcSupply() {
  return getCirculatingSupply(st.btcBlockHeight, FALLBACK_BTC_SUPPLY);
}

function T(k) { const d = MD[curLang] || MD.ko; return d[k] != null ? d[k] : (MD.ko[k] || ''); }
function fInt(n) { return Math.round(n).toLocaleString('en-US'); }
function fCapT(capB) {
  const t = capB / 1000;
  return '$' + t.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + 'T';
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
  let usd = 0, krw = 0, height = 0;
  const pj = await getJson('/api/market-live');
  if (pj) {
    if (pj.binance && parseFloat(pj.binance.lastPrice) > 0) usd = parseFloat(pj.binance.lastPrice);
    if (pj.fx && pj.fx.KRW > 0) krw = pj.fx.KRW;
    const hCand = Number(pj.blockHeight || pj.btcBlockHeight || (pj.mempool && pj.mempool.height) || 0);
    if (hCand > 840000 && hCand < 2000000) height = Math.floor(hCand);
  }
  if (!(usd > 0)) {
    const b = await getJson('https://data-api.binance.vision/api/v3/ticker/price?symbol=BTCUSDT') || await getJson('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT');
    if (b && parseFloat(b.price) > 0) usd = parseFloat(b.price);
  }
  if (!(krw > 0)) {
    const e = await getJson('https://open.er-api.com/v6/latest/USD');
    if (e && e.rates && e.rates.KRW > 0) krw = e.rates.KRW;
  }
  if (!(height > 0) && !st.btcBlockHeight) {
    try {
      const r = await fetch('https://mempool.space/api/blocks/tip/height', { cache: 'no-store' });
      if (r.ok) {
        const h = parseInt((await r.text()).trim(), 10);
        if (h > 840000 && h < 2000000) height = h;
      }
    } catch (e) {}
  }
  if (height > 0) {
    st.btcBlockHeight = height;
    safeSet('sp_btc_height_v1', String(height));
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
      if ($('mc-asset-select')) $('mc-asset-select').value = st.symbol;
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
  const btcSupply = getLiveBtcSupply();
  const targetCapB = st.customCapT != null && st.customCapT > 0 ? st.customCapT * 1000 : bench.capB * (st.ratio / 100);
  const liveCapB = (st.usd * btcSupply) / 1e9;
  const targetUsd = (targetCapB * 1e9) / btcSupply;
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

  // Horizontal comparison bars with SatsPulse semantic color palette
  const maxCap = Math.max(liveCapB, targetCapB, bench.capB, 1);
  const pct = (v) => Math.max(2, Math.min(100, (v / maxCap) * 100)).toFixed(1) + '%';
  $('cmp-btc-val').textContent = fCapT(liveCapB);
  $('cmp-btc-bar').style.width = pct(liveCapB);
  $('cmp-target-val').textContent = fCapT(targetCapB) + ' (' + mult.toFixed(2) + 'x)';
  $('cmp-target-bar').style.width = pct(targetCapB);
  $('cmp-bench-name').textContent = benchName(bench);
  $('cmp-bench-val').textContent = fCapT(bench.capB);
  const benchBar = $('cmp-bench-bar');
  benchBar.style.width = pct(bench.capB);
  benchBar.className = 'tl-cmp-fill is-bench ' + (bench.sem || 'sem-stock');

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
