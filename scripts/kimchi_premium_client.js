const KPD = __KP_DICT__;
const KP_TITLES = __KP_TITLES__;
const $ = (id) => document.getElementById(id);
const st = { krw: 0, usd: 0, fx: 0, src: 'upbit', liveOk: false, usedCache: false, period: 90, hist: {}, simDirty: false };

function T(k) { const d = KPD[curLang] || KPD.ko; return d[k] != null ? d[k] : (KPD.ko[k] || ''); }
function fInt(n) { return Math.round(n).toLocaleString('en-US'); }
function fPct(n, d) { return (n >= 0 ? '+' : '') + n.toFixed(d == null ? 2 : d) + '%'; }
function fKrwSigned(n) { return (n >= 0 ? '+' : '-') + '₩' + fInt(Math.abs(n)); }
function calcKimp(krw, usd, fx) { return (krw / (usd * fx) - 1) * 100; }
function zoneOf(k) { return k < 0 ? 0 : (k < 3 ? 1 : (k < 6 ? 2 : 3)); }
const ZONE_PILL = ['pill-blue', 'pill-green', 'pill-orange', 'pill-red'];
const ZONE_COLOR = ['var(--blue)', 'var(--green)', 'var(--btc-deep)', 'var(--red)'];

async function getJson(url, opts) {
  try {
    const r = await fetch(url, opts || {});
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}

/* ---------- Live KPI ---------- */
function readLiveCache() {
  try {
    const c = JSON.parse(safeGet('sp_live_cache_v1', '') || 'null');
    if (!c || !c.ts || Date.now() - c.ts > 86400000 || !c.live) return null;
    const usd = Number(c.live.priceUsd), krw = Number(c.live.upbitKrw), fx = c.fx && Number(c.fx.KRW);
    if (usd > 0 && krw > 0 && fx > 0) return { usd, krw, fx, src: c.live.kimpSource === '빗썸' ? 'bithumb' : 'upbit' };
  } catch (e) {}
  return null;
}
function writeLiveCache() {
  try {
    let c = null;
    try { c = JSON.parse(safeGet('sp_live_cache_v1', '') || 'null'); } catch (e) {}
    if (!c || typeof c !== 'object') c = {};
    c.ts = Date.now();
    c.live = Object.assign({}, c.live || {}, { priceUsd: st.usd, upbitKrw: st.krw, kimpSource: st.src === 'bithumb' ? '빗썸' : '업비트' });
    c.fx = Object.assign({}, c.fx || {}, { KRW: st.fx });
    safeSet('sp_live_cache_v1', JSON.stringify(c));
  } catch (e) {}
}
async function loadLive() {
  let usd = 0, krw = 0, fx = 0, src = 'upbit';
  const pj = await getJson('/api/market-live', { cache: 'no-store' });
  if (pj) {
    if (pj.binance && parseFloat(pj.binance.lastPrice) > 0) usd = parseFloat(pj.binance.lastPrice);
    if (pj.upbit && pj.upbit.trade_price > 0) krw = pj.upbit.trade_price;
    else if (pj.bithumb && parseFloat(pj.bithumb.closing_price) > 0) { krw = parseFloat(pj.bithumb.closing_price); src = 'bithumb'; }
    if (pj.fx && pj.fx.KRW > 0) fx = pj.fx.KRW;
  }
  if (!(usd > 0)) {
    const b = await getJson('https://data-api.binance.vision/api/v3/ticker/price?symbol=BTCUSDT') || await getJson('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT');
    if (b && parseFloat(b.price) > 0) usd = parseFloat(b.price);
  }
  if (!(krw > 0)) {
    const u = await getJson('https://api.upbit.com/v1/ticker?markets=KRW-BTC');
    if (u && u[0] && u[0].trade_price > 0) { krw = u[0].trade_price; src = 'upbit'; }
    else {
      const t = await getJson('https://api.bithumb.com/public/ticker/BTC_KRW');
      if (t && t.data && parseFloat(t.data.closing_price) > 0) { krw = parseFloat(t.data.closing_price); src = 'bithumb'; }
    }
  }
  if (!(fx > 0)) {
    const e = await getJson('https://open.er-api.com/v6/latest/USD');
    if (e && e.rates && e.rates.KRW > 0) fx = e.rates.KRW;
  }
  if (usd > 0 && krw > 0 && fx > 0) {
    st.usd = usd; st.krw = krw; st.fx = fx; st.src = src; st.liveOk = true; st.usedCache = false;
    writeLiveCache();
  } else if (!st.liveOk) {
    const c = readLiveCache();
    if (c) { st.usd = c.usd; st.krw = c.krw; st.fx = c.fx; st.src = c.src; st.usedCache = true; }
  }
  renderKpi();
  if (!st.simDirty) fillSim();
  renderSim();
  renderChart();
}
function renderKpi() {
  const ok = st.usd > 0 && st.krw > 0 && st.fx > 0;
  const status = $('kp-status');
  if (status) status.textContent = ok ? (st.usedCache ? T('cached') : T('live')) : '--';
  if (!ok) return;
  const global = st.usd * st.fx, k = calcKimp(st.krw, st.usd, st.fx), z = zoneOf(k);
  $('kp-prem').textContent = fPct(k);
  $('kp-prem').style.color = ZONE_COLOR[z];
  const badge = $('kp-badge');
  badge.textContent = T('b' + z);
  badge.className = 'pill ' + ZONE_PILL[z];
  $('kp-krw').textContent = '₩' + fInt(st.krw);
  $('kp-krw-src').textContent = st.src === 'bithumb' ? T('kSrcBithumb') : T('kSrcUpbit');
  $('kp-global').textContent = '₩' + fInt(global);
  $('kp-gap').textContent = fKrwSigned(st.krw - global);
  $('kp-fx').textContent = '₩' + st.fx.toFixed(2);
  $('kp-btc').textContent = '$' + fInt(st.usd);
}

/* ---------- Simulator ---------- */
function fillSim() {
  if (!(st.usd > 0 && st.krw > 0 && st.fx > 0)) return;
  $('sim-krw').value = Math.round(st.krw);
  $('sim-usd').value = st.usd.toFixed(2);
  $('sim-fx').value = st.fx.toFixed(2);
}
function renderSim() {
  const krw = parseFloat($('sim-krw').value), usd = parseFloat($('sim-usd').value), fx = parseFloat($('sim-fx').value);
  const pe = $('sim-prem'), ge = $('sim-global'), de = $('sim-gap');
  if (!(krw > 0 && usd > 0 && fx > 0)) { pe.textContent = '--'; ge.textContent = '--'; de.textContent = '--'; return; }
  const k = calcKimp(krw, usd, fx), g = usd * fx;
  pe.textContent = fPct(k);
  pe.style.color = ZONE_COLOR[zoneOf(k)];
  ge.textContent = '₩' + fInt(g);
  de.textContent = fKrwSigned(krw - g);
  const b = $('sim-badge');
  b.textContent = T('b' + zoneOf(k));
  b.className = 'pill ' + ZONE_PILL[zoneOf(k)];
}

/* ---------- Historical band chart ---------- */
function cacheKey(days) { return days === 90 ? 'sp_kimp90_v1' : 'sp_kimp365_v1'; }
function summarize(days) {
  const vals = days.map((d) => d.k);
  const sorted = vals.slice().sort((a, b) => a - b);
  const n = vals.length, avg = vals.reduce((a, b) => a + b, 0) / n;
  return { min: sorted[0], max: sorted[n - 1], avg, p25: sorted[Math.floor(n * 0.25)], p75: sorted[Math.floor(n * 0.75)], series: sorted };
}
function readHistCache(days) {
  try {
    const c = JSON.parse(safeGet(cacheKey(days), '') || 'null');
    if (c && Array.isArray(c.days) && c.days.length >= 20) return c;
  } catch (e) {}
  return null;
}
async function fetchUpbitDays(count) {
  const out = [];
  let to = '';
  for (let i = 0; i < 4 && out.length < count; i++) {
    const need = Math.min(200, count - out.length);
    const arr = await getJson('https://api.upbit.com/v1/candles/days?market=KRW-BTC&count=' + need + (to ? '&to=' + encodeURIComponent(to) : ''));
    if (!Array.isArray(arr) || !arr.length) break;
    arr.forEach((c) => out.push(c));
    to = arr[arr.length - 1].candle_date_time_utc + 'Z';
  }
  return out;
}
async function loadHistory(days) {
  const cached = readHistCache(days);
  if (cached && cached.ts && Date.now() - cached.ts < 21600000 && !cached.approx) return { data: cached, fromCache: false };
  const [up, bn, fxr] = await Promise.all([
    fetchUpbitDays(days),
    getJson('https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=' + (days + 5)).then((r) => r || getJson('https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=' + (days + 5))),
    getJson('/api/fx-history?days=' + days)
  ]);
  if (!Array.isArray(bn) || up.length < 20 || bn.length < 20) return cached ? { data: cached, fromCache: true } : null;
  const bmap = {};
  bn.forEach((k) => { if (Array.isArray(k) && parseFloat(k[4]) > 0) bmap[new Date(Number(k[0])).toISOString().slice(0, 10)] = parseFloat(k[4]); });
  const rates = (fxr && fxr.ok !== false && fxr.rates && typeof fxr.rates === 'object') ? fxr.rates : {};
  const fxDates = Object.keys(rates).sort();
  let approx = false;
  if (!fxDates.length) {
    if (cached) return { data: cached, fromCache: true };
    if (!(st.fx > 0)) return null;
    approx = true;
  }
  const nearest = (day) => {
    if (rates[day] && rates[day].KRW) return rates[day].KRW;
    for (let i = fxDates.length - 1; i >= 0; i--) if (fxDates[i] <= day && rates[fxDates[i]].KRW) return rates[fxDates[i]].KRW;
    return fxDates.length ? rates[fxDates[0]].KRW : st.fx;
  };
  const list = [];
  up.forEach((c) => {
    const d = String(c.candle_date_time_utc || '').slice(0, 10);
    const krw = Number(c.trade_price), usd = bmap[d], fx = approx ? st.fx : nearest(d);
    if (krw > 0 && usd > 0 && fx > 0) {
      const k = calcKimp(krw, usd, fx);
      if (Number.isFinite(k) && k > -15 && k < 40) list.push({ d, k, fx });
    }
  });
  list.sort((a, b) => (a.d < b.d ? -1 : 1));
  if (list.length < 20) return cached ? { data: cached, fromCache: true } : null;
  const data = Object.assign({ ts: Date.now(), approx, days: list }, summarize(list));
  if (!approx) safeSet(cacheKey(days), JSON.stringify(data));
  return { data, fromCache: false };
}
function percentile(sorted, v) {
  let c = 0;
  for (let i = 0; i < sorted.length; i++) if (sorted[i] <= v) c++;
  return (c / sorted.length) * 100;
}
const SVG_W = 720, SVG_H = 300, PL = 46, PR = 12, PT = 14, PB = 26;
let hoverIdx = -1;
function renderChart() {
  const slot = $('kp-chart');
  const msg = $('kp-chart-msg');
  const h = st.hist[st.period];
  document.querySelectorAll('.kp-tab').forEach((b) => {
    const on = Number(b.getAttribute('data-days')) === st.period;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  if (h === undefined) { slot.innerHTML = ''; msg.textContent = T('chartLoading'); return; }
  if (h === null) { slot.innerHTML = ''; msg.textContent = T('chartNoData'); ['kp-s-avg', 'kp-s-max', 'kp-s-min', 'kp-s-pct'].forEach((i) => { $(i).textContent = '--'; }); return; }
  const data = h.data, days = data.days, n = days.length;
  msg.textContent = h.fromCache ? T('chartCached') : (data.approx ? T('chartApprox') : '');
  const vals = days.map((d) => d.k);
  const avg = data.avg;
  const sd = Math.sqrt(vals.reduce((a, v) => a + (v - avg) * (v - avg), 0) / n);
  const hi = avg + sd, lo = avg - sd;
  const curK = st.usd > 0 ? calcKimp(st.krw, st.usd, st.fx) : vals[n - 1];
  let yMax = Math.max(data.max, hi, 0) + 0.5, yMin = Math.min(data.min, lo, 0) - 0.5;
  if (yMax - yMin < 2) { yMax += 1; yMin -= 1; }
  const x = (i) => PL + (n === 1 ? 0 : (i / (n - 1)) * (SVG_W - PL - PR));
  const y = (v) => PT + ((yMax - v) / (yMax - yMin)) * (SVG_H - PT - PB);
  const step = (yMax - yMin) > 14 ? 5 : ((yMax - yMin) > 7 ? 2 : 1);
  let grid = '';
  for (let t = Math.ceil(yMin / step) * step; t <= yMax; t += step) {
    grid += '<line x1="' + PL + '" x2="' + (SVG_W - PR) + '" y1="' + y(t).toFixed(1) + '" y2="' + y(t).toFixed(1) + '" stroke="var(--border)" stroke-width="1"/>' +
      '<text x="' + (PL - 6) + '" y="' + (y(t) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="var(--text-soft)">' + t + '%</text>';
  }
  const pts = days.map((d, i) => x(i).toFixed(1) + ',' + y(d.k).toFixed(1)).join(' ');
  const xl = [0, Math.floor((n - 1) / 2), n - 1].map((i, j) => '<text x="' + x(i).toFixed(1) + '" y="' + (SVG_H - 8) + '" text-anchor="' + (j === 0 ? 'start' : (j === 2 ? 'end' : 'middle')) + '" font-size="10" fill="var(--text-soft)">' + days[i].d + '</text>').join('');
  slot.innerHTML = '<svg viewBox="0 0 ' + SVG_W + ' ' + SVG_H + '" width="100%" role="img" aria-label="' + T('chartH') + '" style="display:block;touch-action:pan-y;">' +
    grid +
    '<rect x="' + PL + '" y="' + y(hi).toFixed(1) + '" width="' + (SVG_W - PL - PR) + '" height="' + (y(lo) - y(hi)).toFixed(1) + '" fill="var(--btc-tint)"/>' +
    '<line x1="' + PL + '" x2="' + (SVG_W - PR) + '" y1="' + y(hi).toFixed(1) + '" y2="' + y(hi).toFixed(1) + '" stroke="var(--btc-border)" stroke-width="1"/>' +
    '<line x1="' + PL + '" x2="' + (SVG_W - PR) + '" y1="' + y(lo).toFixed(1) + '" y2="' + y(lo).toFixed(1) + '" stroke="var(--btc-border)" stroke-width="1"/>' +
    '<line x1="' + PL + '" x2="' + (SVG_W - PR) + '" y1="' + y(0).toFixed(1) + '" y2="' + y(0).toFixed(1) + '" stroke="var(--text-muted)" stroke-width="1.2"/>' +
    '<line x1="' + PL + '" x2="' + (SVG_W - PR) + '" y1="' + y(avg).toFixed(1) + '" y2="' + y(avg).toFixed(1) + '" stroke="var(--blue)" stroke-width="1.4" stroke-dasharray="5 4"/>' +
    '<polyline points="' + pts + '" fill="none" stroke="var(--btc)" stroke-width="1.8" stroke-linejoin="round"/>' +
    xl +
    '<g id="kp-hover" style="display:none"><line id="kp-hv-line" y1="' + PT + '" y2="' + (SVG_H - PB) + '" stroke="var(--text-soft)" stroke-width="1"/><circle id="kp-hv-dot" r="4" fill="var(--btc)" stroke="var(--bg-card)" stroke-width="2"/></g>' +
    '<rect id="kp-hit" x="' + PL + '" y="' + PT + '" width="' + (SVG_W - PL - PR) + '" height="' + (SVG_H - PT - PB) + '" fill="transparent"/></svg>';
  $('kp-s-avg').textContent = fPct(avg);
  $('kp-s-max').textContent = fPct(data.max);
  $('kp-s-min').textContent = fPct(data.min);
  $('kp-s-pct').textContent = percentile(data.series, curK).toFixed(0) + '%';
  const hit = $('kp-hit'), tip = $('kp-tip'), wrap = $('kp-chart');
  const show = (clientX) => {
    const r = hit.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const i = Math.round(ratio * (n - 1));
    const d = days[i];
    $('kp-hover').style.display = '';
    $('kp-hv-line').setAttribute('x1', x(i)); $('kp-hv-line').setAttribute('x2', x(i));
    $('kp-hv-dot').setAttribute('cx', x(i)); $('kp-hv-dot').setAttribute('cy', y(d.k));
    tip.innerHTML = '<b>' + T('tipDate') + '</b> ' + d.d + '<br><b>' + T('tipKimp') + '</b> ' + fPct(d.k) + '<br><b>' + T('tipFx') + '</b> ₩' + d.fx.toFixed(2);
    tip.style.display = 'block';
    const sx = wrap.getBoundingClientRect(), px = (x(i) / SVG_W) * sx.width;
    tip.style.left = Math.min(Math.max(px + 10, 4), sx.width - tip.offsetWidth - 4) + 'px';
    tip.style.top = Math.max(((y(d.k) / SVG_H) * sx.height) - tip.offsetHeight - 10, 2) + 'px';
  };
  const hide = () => { $('kp-hover').style.display = 'none'; tip.style.display = 'none'; };
  hit.addEventListener('pointermove', (e) => show(e.clientX));
  hit.addEventListener('pointerdown', (e) => show(e.clientX));
  hit.addEventListener('pointerleave', hide);
  hit.addEventListener('pointercancel', hide);
}
async function selectPeriod(days) {
  st.period = days;
  renderChart();
  if (!st.hist[days]) {
    st.hist[days] = await loadHistory(days);
    renderChart();
  }
}

/* ---------- i18n ---------- */
function applyKpLang(lang) {
  if (!KPD[lang]) lang = 'ko';
  curLang = lang;
  document.documentElement.lang = lang;
  safeSet('sp_lang', lang);
  syncShellNav(lang);
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = (KPD[lang] || {})[el.getAttribute('data-i18n')];
    if (v != null) el.textContent = v;
  });
  document.title = KP_TITLES[lang] || KP_TITLES.ko;
  renderKpi(); renderSim(); renderChart();
}

document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => applyKpLang(b.getAttribute('data-lang'))));
document.querySelectorAll('.kp-tab').forEach((b) => b.addEventListener('click', () => selectPeriod(Number(b.getAttribute('data-days')))));
['sim-krw', 'sim-usd', 'sim-fx'].forEach((id) => $(id).addEventListener('input', () => { st.simDirty = true; renderSim(); }));
$('sim-reset').addEventListener('click', () => { st.simDirty = false; fillSim(); renderSim(); });
applyKpLang(curLang);
loadLive().then(() => selectPeriod(90));
setInterval(() => { if (!document.hidden) loadLive(); }, 15000);
