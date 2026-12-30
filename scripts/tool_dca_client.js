// Client script for /tools/dca/ (inlined by tool_dca_page.mjs)
const DD = __DCA_DICT__;
const D_TITLES = __DCA_TITLES__;
const $ = (id) => document.getElementById(id);

const CUR_SYM = { KRW: '₩', USD: '$', JPY: '¥' };
const LANG_DEFAULT_CUR = { ko: 'KRW', en: 'USD', ja: 'JPY', zh: 'USD' };
const DEFAULT_AMT = { KRW: 100000, USD: 100, JPY: 10000 };
const PRESETS = {
  KRW: [
    { v: 50000, l: { ko: '5만', en: '₩50K', ja: '5万KRW', zh: '5万KRW' } },
    { v: 100000, l: { ko: '10만', en: '₩100K', ja: '10万KRW', zh: '10万KRW' } },
    { v: 300000, l: { ko: '30만', en: '₩300K', ja: '30万KRW', zh: '30万KRW' } },
    { v: 1000000, l: { ko: '100만', en: '₩1M', ja: '100万KRW', zh: '100万KRW' } },
  ],
  USD: [
    { v: 25, l: { ko: '$25', en: '$25', ja: '$25', zh: '$25' } },
    { v: 100, l: { ko: '$100', en: '$100', ja: '$100', zh: '$100' } },
    { v: 250, l: { ko: '$250', en: '$250', ja: '$250', zh: '$250' } },
    { v: 1000, l: { ko: '$1,000', en: '$1,000', ja: '$1,000', zh: '$1,000' } },
  ],
  JPY: [
    { v: 5000, l: { ko: '¥5,000', en: '¥5,000', ja: '¥5,000', zh: 'JP¥5,000' } },
    { v: 10000, l: { ko: '¥10,000', en: '¥10,000', ja: '¥10,000', zh: 'JP¥10,000' } },
    { v: 30000, l: { ko: '¥30,000', en: '¥30,000', ja: '¥30,000', zh: 'JP¥30,000' } },
    { v: 100000, l: { ko: '¥100,000', en: '¥100,000', ja: '¥100,000', zh: 'JP¥100,000' } },
  ],
};

// Realistic 5-year BTC/USD quarterly-to-monthly anchor fallback so chart/KPIs render immediately offline
const FALLBACK_ANCHORS = [
  [2021, 1, 33100], [2021, 4, 57700], [2021, 7, 41500], [2021, 10, 61300],
  [2022, 1, 38500], [2022, 4, 37600], [2022, 7, 23300], [2022, 10, 20500],
  [2023, 1, 23100], [2023, 4, 29200], [2023, 7, 29200], [2023, 10, 34600],
  [2024, 1, 42600], [2024, 4, 60600], [2024, 7, 64600], [2024, 10, 70200],
  [2025, 1, 102400], [2025, 4, 84500], [2025, 7, 114000], [2025, 10, 108000],
  [2026, 1, 96500], [2026, 4, 92000], [2026, 7, 98500], [2026, 10, 95000],
];

function buildFallbackWeekly(liveUsd) {
  const now = Date.now();
  const pts = [];
  const anchors = FALLBACK_ANCHORS.map(([y, m, p]) => ({ ts: Date.UTC(y, m - 1, 15), p }));
  const filtered = anchors.filter((a) => a.ts < now - 7 * 86400000);
  filtered.push({ ts: now, p: liveUsd || 95000 });
  for (let i = 0; i < filtered.length - 1; i++) {
    const a = filtered[i], b = filtered[i + 1];
    const weeks = Math.max(1, Math.round((b.ts - a.ts) / (7 * 86400000)));
    for (let w = 0; w < weeks; w++) {
      const r = w / weeks;
      pts.push({ ts: a.ts + w * 7 * 86400000, p: a.p + (b.p - a.p) * r });
    }
  }
  pts.push(filtered[filtered.length - 1]);
  return pts;
}

const st = {
  usd: 95000,
  fx: { USD: 1, KRW: 1450, JPY: 155 },
  liveMode: 'fallback',
  sourceName: 'Reference',
  weeklyHistory: null,
  cur: 'KRW',
  amount: 100000,
  freq: 'weekly',
  horizon: '3Y',
  lastLang: null,
};

function T(k) { const d = DD[curLang] || DD.ko; return d[k] != null ? d[k] : (DD.ko[k] || ''); }
function fmtTpl(k, map) {
  let s = T(k);
  Object.keys(map).forEach((key) => { s = s.replace(`{${key}}`, String(map[key])); });
  return s;
}
function curSym(cur) {
  if (cur === 'JPY' && curLang === 'zh') return 'JP¥';
  return CUR_SYM[cur] || '$';
}
function fCur(val, cur, dec) {
  const sym = curSym(cur);
  const d = dec != null ? dec : (cur === 'USD' ? 0 : 0);
  return sym + Number(val).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}
function fUsd(val) {
  return '$' + Math.round(val).toLocaleString('en-US');
}
function fCompact(val, cur) {
  const sym = curSym(cur);
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if ((cur === 'KRW' || cur === 'JPY') && curLang === 'ko') {
    if (abs >= 1e8) return sign + sym + (abs / 1e8).toFixed(1) + '억';
    if (abs >= 1e4) return sign + sym + Math.round(abs / 1e4).toLocaleString('en-US') + '만';
    return sign + sym + Math.round(abs).toLocaleString('en-US');
  }
  if ((cur === 'KRW' || cur === 'JPY') && curLang === 'ja') {
    if (abs >= 1e8) return sign + sym + (abs / 1e8).toFixed(1) + '億';
    if (abs >= 1e4) return sign + sym + Math.round(abs / 1e4).toLocaleString('en-US') + '万';
    return sign + sym + Math.round(abs).toLocaleString('en-US');
  }
  if ((cur === 'KRW' || cur === 'JPY') && curLang === 'zh') {
    if (abs >= 1e8) return sign + sym + (abs / 1e8).toFixed(1) + '亿';
    if (abs >= 1e4) return sign + sym + Math.round(abs / 1e4).toLocaleString('en-US') + '万';
    return sign + sym + Math.round(abs).toLocaleString('en-US');
  }
  if (abs >= 1e9) return sign + sym + (abs / 1e9).toFixed(1) + 'B';
  if (abs >= 1e6) return sign + sym + (abs / 1e6).toFixed(1) + 'M';
  if (abs >= 1e3) return sign + sym + (abs / 1e3).toFixed(0) + 'k';
  return sign + sym + Math.round(abs).toLocaleString('en-US');
}
function fmtYmd(ts) {
  const dt = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return dt.getFullYear() + '.' + pad(dt.getMonth() + 1) + '.' + pad(dt.getDate());
}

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
    const jpy = c.fx && Number(c.fx.JPY);
    if (usd > 0) return { usd, krw: krw > 0 ? krw : 0, jpy: jpy > 0 ? jpy : 0 };
  } catch (e) {}
  return null;
}

function writeCache(usd, fx) {
  try {
    let c = null;
    try { c = JSON.parse(safeGet('sp_live_cache_v1', '') || 'null'); } catch (e) {}
    if (!c || typeof c !== 'object') c = {};
    c.ts = Date.now();
    c.live = Object.assign({}, c.live || {}, { priceUsd: usd });
    c.fx = Object.assign({}, c.fx || {}, fx);
    safeSet('sp_live_cache_v1', JSON.stringify(c));
  } catch (e) {}
}

async function loadData() {
  const c = readCache();
  if (c) {
    st.usd = c.usd;
    if (c.krw > 0) st.fx.KRW = c.krw;
    if (c.jpy > 0) st.fx.JPY = c.jpy;
  }
  st.weeklyHistory = buildFallbackWeekly(st.usd);
  renderAll();

  const liveTask = (async () => {
    let usd = 0, krw = 0, jpy = 0;
    const pj = await getJson('/api/market-live');
    if (pj) {
      if (pj.binance && parseFloat(pj.binance.lastPrice) > 0) usd = parseFloat(pj.binance.lastPrice);
      if (pj.fx) {
        if (pj.fx.KRW > 0) krw = pj.fx.KRW;
        if (pj.fx.JPY > 0) jpy = pj.fx.JPY;
      }
    }
    if (!(usd > 0)) {
      const b = await getJson('https://data-api.binance.vision/api/v3/ticker/price?symbol=BTCUSDT') || await getJson('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT');
      if (b && parseFloat(b.price) > 0) usd = parseFloat(b.price);
    }
    if (!(krw > 0 && jpy > 0)) {
      const e = await getJson('https://open.er-api.com/v6/latest/USD');
      if (e && e.rates) {
        if (!(krw > 0) && e.rates.KRW > 0) krw = e.rates.KRW;
        if (!(jpy > 0) && e.rates.JPY > 0) jpy = e.rates.JPY;
      }
    }
    if (usd > 0) {
      st.usd = usd;
      if (krw > 0) st.fx.KRW = krw;
      if (jpy > 0) st.fx.JPY = jpy;
      st.liveMode = 'live';
      writeCache(st.usd, { KRW: st.fx.KRW, JPY: st.fx.JPY });
    }
  })();

  const histTask = (async () => {
    const urls = [
      'https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1w&limit=265',
      'https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1w&limit=265',
    ];
    for (const u of urls) {
      const arr = await getJson(u);
      if (Array.isArray(arr) && arr.length >= 20) {
        const parsed = arr
          .filter((k) => Array.isArray(k) && parseFloat(k[4]) > 0)
          .map((k) => ({ ts: Number(k[0]), p: parseFloat(k[4]) }));
        if (parsed.length >= 20) {
          st.weeklyHistory = parsed;
          st.sourceName = 'Binance';
          return;
        }
      }
    }
    const cg = await getJson('https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=365&interval=daily');
    if (cg && Array.isArray(cg.prices)) {
      const pts = cg.prices
        .filter((x) => Array.isArray(x) && x[1] > 0)
        .map((x) => ({ ts: Number(x[0]), p: Number(x[1]) }));
      if (pts.length >= 30) {
        st.weeklyHistory = pts.filter((_, i) => i % 7 === 0 || i === pts.length - 1);
        st.sourceName = 'CoinGecko';
      }
    }
  })();

  await Promise.all([liveTask, histTask]);
  if (st.sourceName === 'Reference') {
    st.weeklyHistory = buildFallbackWeekly(st.usd);
  }
  renderAll();
}

function buildSeries(horizon, freq) {
  const daysMap = { '6M': 183, '1Y': 365, '3Y': 1095, '5Y': 1825 };
  const lookback = daysMap[horizon] || 1095;
  const base = st.weeklyHistory || buildFallbackWeekly(st.usd);
  const startMs = Date.now() - lookback * 86400000;
  let sliced = base.filter((pt) => pt.ts >= startMs);
  if (sliced.length < 2) sliced = base.slice();

  let buys = [];
  if (freq === 'weekly') {
    buys = sliced.slice();
  } else if (freq === 'biweekly') {
    buys = sliced.filter((_, i) => i % 2 === 0);
  } else {
    const seen = new Set();
    sliced.forEach((pt) => {
      const dt = new Date(pt.ts);
      const key = dt.getUTCFullYear() + '-' + dt.getUTCMonth();
      if (!seen.has(key)) { seen.add(key); buys.push(pt); }
    });
  }
  return buys.length >= 2 ? buys : sliced.slice(-2);
}

function renderPresets() {
  const wrap = $('dca-presets');
  if (!wrap) return;
  const list = PRESETS[st.cur] || PRESETS.USD;
  wrap.innerHTML = list.map((p) => {
    const act = Math.abs(st.amount - p.v) < 0.01;
    const lbl = (p.l && (p.l[curLang] || p.l.en)) || String(p.v);
    return '<button type="button" class="tl-chip' + (act ? ' active' : '') + '" aria-pressed="' + (act ? 'true' : 'false') + '" data-preset="' + p.v + '">' + lbl + '</button>';
  }).join('');
  wrap.querySelectorAll('[data-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      const v = parseFloat(b.getAttribute('data-preset'));
      if (v > 0) {
        st.amount = v;
        $('dca-amount').value = String(v);
        renderAll();
      }
    });
  });
}

function renderChart(timeline) {
  const svg = $('dca-chart');
  const wrap = $('dca-chart-wrap');
  const tip = $('dca-tip');
  if (!svg || !wrap || !timeline || timeline.length < 2) return;

  const rect = wrap.getBoundingClientRect();
  const W = Math.max(Math.round(rect.width) || 680, 260);
  const H = W < 520 ? 210 : 240;
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

  const isMobile = W < 520;
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(17,24,39,0.07)';
  const textColor = isDark ? '#9CA3AF' : '#6B7280';
  const dotStroke = isDark ? '#131822' : '#FFFFFF';
  const fontSize = isMobile ? 11 : 12;

  const step = Math.max(1, Math.floor(timeline.length / 80));
  const data = timeline.filter((_, i) => i % step === 0 || i === timeline.length - 1);

  const padL = 8;
  const padR = isMobile ? 62 : 76;
  const padT = 16;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxVal = Math.max(...data.map((d) => Math.max(d.valLocal, d.costLocal)), 1) * 1.08;
  const pts = data.map((d, i) => ({
    x: padL + (i / Math.max(data.length - 1, 1)) * plotW,
    yVal: padT + (1 - d.valLocal / maxVal) * plotH,
    yCost: padT + (1 - d.costLocal / maxVal) * plotH,
    d,
  }));

  let valPath = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].yVal.toFixed(1);
  let costPath = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].yCost.toFixed(1);
  for (let i = 1; i < pts.length; i++) {
    valPath += ' L ' + pts[i].x.toFixed(1) + ' ' + pts[i].yVal.toFixed(1);
    costPath += ' L ' + pts[i].x.toFixed(1) + ' ' + pts[i].yCost.toFixed(1);
  }
  const areaPath = valPath + ' L ' + pts[pts.length - 1].x.toFixed(1) + ' ' + (H - padB) + ' L ' + pts[0].x.toFixed(1) + ' ' + (H - padB) + ' Z';

  let grid = '';
  for (let i = 0; i <= 3; i++) {
    const y = padT + (i / 3) * plotH;
    const v = maxVal - (i / 3) * maxVal;
    grid += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="' + gridColor + '" stroke-width="1"/>';
    grid += '<text x="' + (W - padR + 6) + '" y="' + (y + 4).toFixed(1) + '" fill="' + textColor + '" font-size="' + fontSize + '" font-family="var(--font-mono)">' + fCompact(v, st.cur) + '</text>';
  }

  let xLbls = '';
  const maxTicks = isMobile ? 2 : 4;
  const tickStep = Math.max(1, Math.floor((pts.length - 1) / maxTicks));
  pts.forEach((p, i) => {
    if (i === 0 || i === pts.length - 1 || (i % tickStep === 0 && pts.length - 1 - i >= Math.ceil(tickStep * 0.65))) {
      const anchor = i === 0 ? 'start' : (i === pts.length - 1 ? 'end' : 'middle');
      const lbl = i === pts.length - 1 ? 'Now' : fmtYmd(p.d.ts).slice(0, 7);
      xLbls += '<text x="' + p.x.toFixed(1) + '" y="' + (H - 5) + '" text-anchor="' + anchor + '" fill="' + textColor + '" font-size="' + fontSize + '" font-family="var(--font-mono)">' + lbl + '</text>';
    }
  });

  const last = pts[pts.length - 1];
  svg.innerHTML =
    '<defs><linearGradient id="dcaAreaGrad" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="#F7931A" stop-opacity="' + (isDark ? '0.26' : '0.18') + '"/>' +
    '<stop offset="100%" stop-color="#F7931A" stop-opacity="0"/>' +
    '</linearGradient></defs>' +
    grid + xLbls +
    '<path d="' + areaPath + '" fill="url(#dcaAreaGrad)"/>' +
    '<path d="' + costPath + '" fill="none" stroke="#64748B" stroke-width="1.8" stroke-dasharray="5 4"/>' +
    '<path d="' + valPath + '" fill="none" stroke="#F7931A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<line id="dca-cross" x1="0" y1="' + padT + '" x2="0" y2="' + (H - padB) + '" stroke="#F7931A" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>' +
    '<circle id="dca-dot-cost" cx="0" cy="0" r="3.5" fill="#64748B" stroke="' + dotStroke + '" stroke-width="1.5" opacity="0"/>' +
    '<circle id="dca-dot-val" cx="0" cy="0" r="4.5" fill="#F7931A" stroke="' + dotStroke + '" stroke-width="2" opacity="0"/>' +
    '<circle cx="' + last.x.toFixed(1) + '" cy="' + last.yVal.toFixed(1) + '" r="4" fill="#F7931A" stroke="' + dotStroke + '" stroke-width="2"/>';

  if (tip) tip.style.display = 'none';
  const cross = $('dca-cross'), dv = $('dca-dot-val'), dc = $('dca-dot-cost');
  function onMove(clientX) {
    const box = wrap.getBoundingClientRect();
    const relX = clientX - box.left;
    let near = pts[0], best = Infinity;
    pts.forEach((p) => { const d = Math.abs(p.x - relX); if (d < best) { best = d; near = p; } });
    if (cross) { cross.setAttribute('x1', near.x); cross.setAttribute('x2', near.x); cross.setAttribute('opacity', '0.75'); }
    if (dv) { dv.setAttribute('cx', near.x); dv.setAttribute('cy', near.yVal); dv.setAttribute('opacity', '1'); }
    if (dc) { dc.setAttribute('cx', near.x); dc.setAttribute('cy', near.yCost); dc.setAttribute('opacity', '1'); }
    if (tip) {
      const roi = near.d.costLocal > 0 ? ((near.d.valLocal - near.d.costLocal) / near.d.costLocal) * 100 : 0;
      tip.innerHTML =
        '<div><strong>' + fmtYmd(near.d.ts) + '</strong> · BTC ' + fUsd(near.d.btcPriceUsd) + '</div>' +
        '<div><strong>' + fCur(near.d.valLocal, st.cur, 0) + '</strong> (' + (roi >= 0 ? '+' : '') + roi.toFixed(1) + '%)</div>' +
        '<div>' + T('ttCost') + ': ' + fCur(near.d.costLocal, st.cur, 0) + ' · ' + near.d.cumBtc.toFixed(4) + ' BTC</div>';
      const left = Math.min(Math.max(near.x - 75, 4), Math.max(4, W - 210));
      tip.style.left = left + 'px';
      tip.style.top = '8px';
      tip.style.display = 'block';
    }
  }
  function onLeave() {
    if (cross) cross.setAttribute('opacity', '0');
    if (dv) dv.setAttribute('opacity', '0');
    if (dc) dc.setAttribute('opacity', '0');
    if (tip) tip.style.display = 'none';
  }
  wrap.onmousemove = (e) => onMove(e.clientX);
  wrap.onmouseleave = onLeave;
  wrap.ontouchstart = (e) => { if (e.touches[0]) onMove(e.touches[0].clientX); };
  wrap.ontouchmove = (e) => { if (e.touches[0]) onMove(e.touches[0].clientX); };
}

function renderAll() {
  const fx = st.fx[st.cur] || 1;
  const amtLocal = Number.isFinite(st.amount) && st.amount > 0 ? st.amount : 0;

  if ($('dca-amt-cur')) $('dca-amt-cur').textContent = st.cur;
  document.querySelectorAll('[data-cur]').forEach((b) => {
    const a = b.getAttribute('data-cur') === st.cur;
    b.classList.toggle('active', a);
    b.setAttribute('aria-pressed', a ? 'true' : 'false');
  });
  document.querySelectorAll('[data-freq]').forEach((b) => {
    const a = b.getAttribute('data-freq') === st.freq;
    b.classList.toggle('active', a);
    b.setAttribute('aria-pressed', a ? 'true' : 'false');
  });
  document.querySelectorAll('[data-horizon]').forEach((b) => {
    const a = b.getAttribute('data-horizon') === st.horizon;
    b.classList.toggle('active', a);
    b.setAttribute('aria-pressed', a ? 'true' : 'false');
  });
  renderPresets();

  const buyPoints = buildSeries(st.horizon, st.freq);
  if (!buyPoints || buyPoints.length < 2 || amtLocal <= 0) return;

  const amtUsd = amtLocal / fx;
  let totalBtc = 0;
  let totalCostLocal = 0;
  const timeline = buyPoints.map((pt) => {
    totalBtc += amtUsd / pt.p;
    totalCostLocal += amtLocal;
    return { ts: pt.ts, btcPriceUsd: pt.p, costLocal: totalCostLocal, valLocal: totalBtc * pt.p * fx, cumBtc: totalBtc };
  });

  const liveUsd = st.usd > 0 ? st.usd : buyPoints[buyPoints.length - 1].p;
  const finalValLocal = totalBtc * liveUsd * fx;
  timeline[timeline.length - 1].valLocal = finalValLocal;
  timeline[timeline.length - 1].btcPriceUsd = liveUsd;

  const buysCount = buyPoints.length;
  const profitLocal = finalValLocal - totalCostLocal;
  const roiPct = totalCostLocal > 0 ? (profitLocal / totalCostLocal) * 100 : 0;
  const mult = totalCostLocal > 0 ? finalValLocal / totalCostLocal : 0;
  const avgCostUsd = totalBtc > 0 ? (totalCostLocal / fx) / totalBtc : 0;
  const avgGapPct = avgCostUsd > 0 ? ((liveUsd - avgCostUsd) / avgCostUsd) * 100 : 0;
  const totalSats = Math.round(totalBtc * 1e8);
  const avgSats = Math.round(totalSats / Math.max(buysCount, 1));
  const spanYears = Math.max((buyPoints[buyPoints.length - 1].ts - buyPoints[0].ts) / (365.25 * 86400000), 0.25);
  const cagr = mult > 0 ? (Math.pow(mult, 1 / spanYears) - 1) * 100 : 0;

  const lumpBtc = buyPoints[0].p > 0 ? (totalCostLocal / fx) / buyPoints[0].p : 0;
  const lumpValLocal = lumpBtc * liveUsd * fx;
  const lumpRoiPct = totalCostLocal > 0 ? ((lumpValLocal - totalCostLocal) / totalCostLocal) * 100 : 0;
  const diffLump = finalValLocal - lumpValLocal;
  const dcaWins = finalValLocal >= lumpValLocal;

  $('kpi-invested').textContent = fCur(totalCostLocal, st.cur, 0);
  $('kpi-buys').textContent = fmtTpl('buysFmt', { n: buysCount });

  $('kpi-value').textContent = fCur(finalValLocal, st.cur, 0);
  const pEl = $('kpi-profit');
  pEl.textContent = fmtTpl('profitFmt', { v: (profitLocal >= 0 ? '+' : '-') + fCur(Math.abs(profitLocal), st.cur, 0) });
  pEl.style.color = profitLocal >= 0 ? 'var(--green)' : 'var(--red)';

  const rEl = $('kpi-roi');
  rEl.textContent = (roiPct >= 0 ? '+' : '') + roiPct.toFixed(1) + '%';
  rEl.style.color = roiPct >= 0 ? 'var(--green)' : 'var(--red)';
  const mEl = $('kpi-mult');
  mEl.textContent = mult.toFixed(2) + 'x';
  mEl.className = 'pill tabular ' + (roiPct >= 0 ? 'pill-green' : 'pill-red');
  $('kpi-cagr').textContent = fmtTpl('cagrFmt', { v: (cagr >= 0 ? '+' : '') + cagr.toFixed(1) });

  const avgCostLocal = avgCostUsd * fx;
  const liveLocal = liveUsd * fx;
  const gapStr = (avgGapPct >= 0 ? '+' : '') + avgGapPct.toFixed(1) + '%';
  if (st.cur === 'USD') {
    $('kpi-avg-cost').textContent = fUsd(avgCostUsd);
    $('kpi-avg-gap').textContent = fmtTpl('avgGapFmt', { v: gapStr }) + ' · ' + totalBtc.toFixed(4) + ' BTC';
    $('cmp-avg-val').textContent = fUsd(avgCostUsd) + ' vs ' + fUsd(liveUsd);
    $('cmp-avg-note').textContent = fmtTpl('cmpAvgNote', { v: gapStr });
  } else {
    $('kpi-avg-cost').textContent = fCur(avgCostLocal, st.cur, 0);
    $('kpi-avg-gap').textContent = '(' + fUsd(avgCostUsd) + ') · ' + fmtTpl('avgGapFmt', { v: gapStr }) + ' · ' + totalBtc.toFixed(4) + ' BTC';
    $('cmp-avg-val').textContent = fCur(avgCostLocal, st.cur, 0) + ' vs ' + fCur(liveLocal, st.cur, 0);
    $('cmp-avg-note').textContent = '(' + fUsd(avgCostUsd) + ' vs ' + fUsd(liveUsd) + ') · ' + fmtTpl('cmpAvgNote', { v: gapStr });
  }

  const lEl = $('cmp-lump-val');
  lEl.textContent = (diffLump >= 0 ? '+' : '-') + fCur(Math.abs(diffLump), st.cur, 0);
  lEl.style.color = dcaWins ? 'var(--green)' : 'var(--btc-deep)';
  $('cmp-lump-note').textContent = fmtTpl('cmpLumpNote', {
    v: fCur(lumpValLocal, st.cur, 0),
    r: (lumpRoiPct >= 0 ? '+' : '') + lumpRoiPct.toFixed(1) + '%',
    w: dcaWins ? T('betterDca') : T('betterLump'),
  });

  $('cmp-sats-val').textContent = totalSats.toLocaleString('en-US') + ' Sats';
  $('cmp-sats-note').textContent = fmtTpl('cmpSatsNote', { v: avgSats.toLocaleString('en-US') });

  if ($('dca-range-badge')) $('dca-range-badge').textContent = fmtYmd(buyPoints[0].ts) + ' ~ ' + fmtYmd(Date.now());
  if ($('dca-status')) {
    const sk = st.liveMode === 'live' ? 'statusLive' : 'statusFallback';
    $('dca-status').textContent = fmtTpl(sk, { src: st.sourceName, n: buysCount });
  }

  st.lastSnap = {
    cur: st.cur,
    amount: amtLocal,
    freq: st.freq,
    horizon: st.horizon,
    buysCount,
    totalCostLocal,
    finalValLocal,
    profitLocal,
    roiPct,
    mult,
    cagr,
    avgCostUsd,
    avgCostLocal,
    liveUsd,
    avgGapPct,
    totalBtc,
    totalSats,
    diffLump,
    dcaWins,
    rangeText: fmtYmd(buyPoints[0].ts) + ' ~ ' + fmtYmd(Date.now()),
  };

  renderChart(timeline);
}

const DCA_AMT_LIMITS = {
  KRW: { min: 1000, max: 10000000000 },
  USD: { min: 1, max: 10000000 },
  JPY: { min: 100, max: 1000000000 },
};
const DCA_VALID_FREQS = ['weekly', 'biweekly', 'monthly'];
const DCA_VALID_PERIODS = ['6M', '1Y', '3Y', '5Y'];

function parseDcaQuery(searchStr, defaultCur) {
  const fbCur = DCA_AMT_LIMITS[defaultCur] ? defaultCur : 'KRW';
  const out = {
    hasQuery: false,
    cur: fbCur,
    amount: DEFAULT_AMT[fbCur] || 100000,
    freq: 'weekly',
    horizon: '3Y',
  };
  try {
    const sp = new URLSearchParams(searchStr || '');
    const rawCur = sp.get('cur');
    const rawAmt = sp.get('amt');
    const rawFreq = sp.get('freq');
    const rawPeriod = sp.get('period') || sp.get('horizon');
    if (rawCur == null && rawAmt == null && rawFreq == null && rawPeriod == null) return out;
    out.hasQuery = true;

    if (rawCur) {
      const c = rawCur.trim().toUpperCase();
      if (DCA_AMT_LIMITS[c]) out.cur = c;
    }
    const lim = DCA_AMT_LIMITS[out.cur] || DCA_AMT_LIMITS.USD;
    out.amount = DEFAULT_AMT[out.cur] || lim.min;

    if (rawAmt != null && rawAmt.trim() !== '') {
      const n = Number(rawAmt.trim());
      if (Number.isFinite(n) && n > 0) {
        const clamped = Math.min(lim.max, Math.max(lim.min, n));
        out.amount = out.cur === 'USD' ? Math.round(clamped * 100) / 100 : Math.round(clamped);
      }
    }
    if (rawFreq) {
      const f = rawFreq.trim().toLowerCase();
      if (DCA_VALID_FREQS.includes(f)) out.freq = f;
    }
    if (rawPeriod) {
      const p = rawPeriod.trim().toUpperCase();
      if (DCA_VALID_PERIODS.includes(p)) out.horizon = p;
    }
  } catch (e) {}
  return out;
}

function buildDcaShareUrl() {
  const base = window.location.origin + window.location.pathname;
  const sp = new URLSearchParams();
  sp.set('amt', String(st.amount));
  sp.set('freq', st.freq);
  sp.set('period', st.horizon);
  sp.set('cur', st.cur);
  return base + '?' + sp.toString();
}

function buildDcaCardSpec() {
  const s = st.lastSnap;
  if (!s) return null;
  const freqKey = s.freq === 'biweekly' ? 'freqBiweekly' : (s.freq === 'monthly' ? 'freqMonthly' : 'freqWeekly');
  const roiSign = s.roiPct >= 0 ? '+' : '';
  const profitStr = (s.profitLocal >= 0 ? '+' : '-') + fCur(Math.abs(s.profitLocal), s.cur, 0);
  const gapStr = (s.avgGapPct >= 0 ? '+' : '') + s.avgGapPct.toFixed(1) + '%';
  const avgValStr = s.cur === 'USD' ? fUsd(s.avgCostUsd) : fCur(s.avgCostLocal, s.cur, 0);
  const diffStr = (s.diffLump >= 0 ? '+' : '-') + fCur(Math.abs(s.diffLump), s.cur, 0);
  return {
    toolKey: 'dca',
    toolTitle: T('crumb'),
    chips: [
      { label: fCur(s.amount, s.cur, 0) + ' / ' + T(freqKey), accent: true },
      { label: s.horizon + ' · ' + fmtTpl('buysFmt', { n: s.buysCount }) },
      { label: s.rangeText },
    ],
    heroLabel: T('kValue'),
    heroValue: fCur(s.finalValLocal, s.cur, 0),
    heroBadge: roiSign + s.roiPct.toFixed(1) + '% (' + s.mult.toFixed(2) + 'x)',
    heroTone: s.roiPct >= 0 ? 'green' : 'red',
    heroSub: fmtTpl('profitFmt', { v: profitStr }) + ' · ' + fmtTpl('cagrFmt', { v: (s.cagr >= 0 ? '+' : '') + s.cagr.toFixed(1) }),
    heroSubTone: s.profitLocal >= 0 ? 'green' : 'red',
    cards: [
      {
        label: T('kInvested'),
        value: fCur(s.totalCostLocal, s.cur, 0),
        sub: fmtTpl('buysFmt', { n: s.buysCount }),
        sub2: s.totalBtc.toFixed(4) + ' BTC',
      },
      {
        label: T('kAvgCost'),
        value: avgValStr,
        sub: fmtTpl('avgGapFmt', { v: gapStr }),
        sub2: s.cur === 'USD' ? ('Live ' + fUsd(s.liveUsd)) : (fUsd(s.avgCostUsd) + ' · Live ' + fUsd(s.liveUsd)),
      },
      {
        label: T('cmpSatsLabel'),
        value: s.totalSats.toLocaleString('en-US') + ' Sats',
        tone: 'orange',
        sub: T('cmpLumpLabel') + ': ' + diffStr,
        sub2: s.dcaWins ? T('betterDca') : T('betterLump'),
      },
    ],
    watermarkUrl: 'satspulse.net/tools/dca/',
    disclaimer: T('shareDisclaimer'),
  };
}

let preserveUrlOnInit = false;

function applyLang(lang) {
  if (!DD[lang]) lang = 'ko';
  curLang = lang;
  document.documentElement.lang = lang;
  safeSet('sp_lang', lang);
  syncShellNav(lang);
  if (st.lastLang !== lang) {
    st.lastLang = lang;
    if (!preserveUrlOnInit) {
      const nextCur = LANG_DEFAULT_CUR[lang] || 'USD';
      st.cur = nextCur;
      st.amount = DEFAULT_AMT[nextCur] || 100;
      if ($('dca-amount')) $('dca-amount').value = String(st.amount);
    }
  }
  const d = DD[lang] || DD.ko;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = d[el.getAttribute('data-i18n')];
    if (v != null) el.textContent = v;
  });
  document.title = D_TITLES[lang] || D_TITLES.ko;
  renderAll();
}

document.querySelectorAll('[data-cur]').forEach((b) => b.addEventListener('click', () => {
  const next = b.getAttribute('data-cur');
  if (next && next !== st.cur) {
    st.cur = next;
    st.amount = DEFAULT_AMT[next] || 100;
    $('dca-amount').value = String(st.amount);
    renderAll();
  }
}));
document.querySelectorAll('[data-freq]').forEach((b) => b.addEventListener('click', () => {
  st.freq = b.getAttribute('data-freq') || 'weekly';
  renderAll();
}));
document.querySelectorAll('[data-horizon]').forEach((b) => b.addEventListener('click', () => {
  st.horizon = b.getAttribute('data-horizon') || '3Y';
  renderAll();
}));
$('dca-amount').addEventListener('input', () => {
  const v = parseFloat($('dca-amount').value);
  if (Number.isFinite(v) && v > 0) {
    st.amount = v;
    renderAll();
  }
});
if ($('btn-share-link')) {
  $('btn-share-link').addEventListener('click', async () => {
    const url = buildDcaShareUrl();
    const ok = await spCopyText(url);
    spShowShareToast(ok ? T('shareCopied') : T('shareCopyFail'), !ok);
  });
}
if ($('btn-share-png')) {
  $('btn-share-png').addEventListener('click', async () => {
    const spec = buildDcaCardSpec();
    if (!spec) { spShowShareToast(T('sharePngFail'), true); return; }
    const ok = await spRenderShareCardPng(spec);
    spShowShareToast(ok ? T('sharePngSaved') : T('sharePngFail'), !ok);
  });
}
document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => {
  preserveUrlOnInit = false;
  applyLang(b.getAttribute('data-lang'));
}));

const themeBtn = $('theme-toggle');
if (themeBtn) themeBtn.addEventListener('click', () => setTimeout(renderAll, 20));
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(renderAll, 120);
});

const parsedUrl = parseDcaQuery(window.location.search, LANG_DEFAULT_CUR[curLang] || 'KRW');
if (parsedUrl.hasQuery) {
  preserveUrlOnInit = true;
  st.cur = parsedUrl.cur;
  st.amount = parsedUrl.amount;
  st.freq = parsedUrl.freq;
  st.horizon = parsedUrl.horizon;
  if ($('dca-amount')) $('dca-amount').value = String(st.amount);
}
applyLang(curLang);
preserveUrlOnInit = false;
loadData();
