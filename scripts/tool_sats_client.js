// Client script for /tools/sats/ (inlined by tool_sats_page.mjs)
const SD = __SATS_DICT__;
const S_TITLES = __SATS_TITLES__;
const $ = (id) => document.getElementById(id);

const PRESETS = {
  KRW: [
    { v: 50000, l: { ko: '5만', en: '₩50K', ja: '5万KRW', zh: '5万KRW' } },
    { v: 100000, l: { ko: '10만', en: '₩100K', ja: '10万KRW', zh: '10万KRW' } },
    { v: 1000000, l: { ko: '100만', en: '₩1M', ja: '100万KRW', zh: '100万KRW' } },
    { v: 10000000, l: { ko: '1,000만', en: '₩10M', ja: '1,000万KRW', zh: '1,000万KRW' } },
  ],
  USD: [
    { v: 10, l: { ko: '$10', en: '$10', ja: '$10', zh: '$10' } },
    { v: 100, l: { ko: '$100', en: '$100', ja: '$100', zh: '$100' } },
    { v: 1000, l: { ko: '$1,000', en: '$1,000', ja: '$1,000', zh: '$1,000' } },
    { v: 10000, l: { ko: '$10,000', en: '$10,000', ja: '$10,000', zh: '$10,000' } },
  ],
  JPY: [
    { v: 1000, l: { ko: '¥1,000', en: '¥1,000', ja: '¥1,000', zh: 'JP¥1,000' } },
    { v: 10000, l: { ko: '¥10,000', en: '¥10,000', ja: '¥10,000', zh: 'JP¥10,000' } },
    { v: 100000, l: { ko: '¥100,000', en: '¥100,000', ja: '¥100,000', zh: 'JP¥100,000' } },
    { v: 1000000, l: { ko: '¥1,000,000', en: '¥1,000,000', ja: '¥1,000,000', zh: 'JP¥1,000,000' } },
  ],
};

const EVERYDAY = [
  { id: 'coffee', key: 'evCoffee', usd: 4.5 },
  { id: 'lunch', key: 'evLunch', usd: 10 },
  { id: 'subsc', key: 'evSubsc', usd: 15 },
  { id: 'dca', key: 'evDca', usd: 300 },
  { id: 'phone', key: 'evPhone', usd: 1000 },
  { id: 'laptop', key: 'evLaptop', usd: 2000 },
];

const CUR_SYM = { KRW: '₩', USD: '$', JPY: '¥' };
const LANG_DEFAULT_CUR = { ko: 'KRW', en: 'USD', ja: 'JPY', zh: 'USD' };
const DEFAULT_AMT = { KRW: 100000, USD: 100, JPY: 10000 };

const st = {
  usd: 95000,
  fx: { USD: 1, KRW: 1450, JPY: 155 },
  liveMode: 'fallback',
  cur: 'KRW',
  source: 'fiat',
  activeItem: null,
  lastLang: null,
};

function T(k) { const d = SD[curLang] || SD.ko; return d[k] != null ? d[k] : (SD.ko[k] || ''); }
function fInt(n) { return Math.round(n).toLocaleString('en-US'); }
function curSym(cur) {
  if (cur === 'JPY' && curLang === 'zh') return 'JP¥';
  return CUR_SYM[cur] || '$';
}
function fCur(val, cur, dec) {
  const sym = curSym(cur);
  const d = dec != null ? dec : (cur === 'USD' ? 2 : 0);
  return sym + Number(val).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}
function localBtcPrice() { return st.usd * (st.fx[st.cur] || 1); }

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

async function loadLive() {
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
  } else if (st.liveMode !== 'live') {
    const c = readCache();
    if (c) {
      st.usd = c.usd;
      if (c.krw > 0) st.fx.KRW = c.krw;
      if (c.jpy > 0) st.fx.JPY = c.jpy;
      st.liveMode = 'cache';
    }
  }
  renderAll(false);
}

function renderPresets() {
  const wrap = $('sats-presets');
  if (!wrap) return;
  const list = PRESETS[st.cur] || PRESETS.KRW;
  const curVal = parseFloat($('in-fiat').value) || 0;
  wrap.innerHTML = list.map((p) => {
    const act = !st.activeItem && Math.abs(curVal - p.v) < 0.01;
    const lbl = p.l[curLang] || p.l.en;
    return '<button type="button" class="tl-chip' + (act ? ' active' : '') + '" aria-pressed="' + (act ? 'true' : 'false') + '" data-preset="' + p.v + '">' + lbl + '</button>';
  }).join('');
  wrap.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = parseFloat(btn.getAttribute('data-preset'));
      if (v > 0) {
        st.activeItem = null;
        st.source = 'fiat';
        $('in-fiat').value = v;
        renderAll(false);
      }
    });
  });
}

function renderEveryday() {
  const wrap = $('sats-everyday');
  if (!wrap) return;
  const rate = st.fx[st.cur] || 1;
  wrap.innerHTML = EVERYDAY.map((it) => {
    const localVal = it.usd * rate;
    const sats = Math.round((it.usd / st.usd) * 1e8);
    const act = st.activeItem === it.id;
    return '<button type="button" class="tl-item-card' + (act ? ' active' : '') + '" aria-pressed="' + (act ? 'true' : 'false') + '" data-ev="' + it.id + '">' +
      '<div class="tl-item-top"><span class="tl-item-name">' + T(it.key) + '</span><span class="tl-item-fiat">' + fCur(localVal, st.cur, st.cur === 'USD' ? 2 : 0) + '</span></div>' +
      '<span class="tl-item-sats">' + fInt(sats) + ' Sats</span>' +
      '</button>';
  }).join('');
  wrap.querySelectorAll('[data-ev]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = EVERYDAY.find((x) => x.id === btn.getAttribute('data-ev'));
      if (!item) return;
      st.activeItem = item.id;
      st.source = 'fiat';
      const localVal = item.usd * (st.fx[st.cur] || 1);
      $('in-fiat').value = st.cur === 'USD' ? Number(localVal.toFixed(2)) : Math.round(localVal);
      renderAll(false);
    });
  });
}

function updateMilestone(prefix, satsNum, target) {
  const pct = Math.min(100, (satsNum / target) * 100);
  const rem = Math.max(0, target - satsNum);
  const cost = (target / 1e8) * localBtcPrice();
  $(prefix + '-pct').textContent = pct.toFixed(pct >= 10 ? 1 : 2) + '%';
  $(prefix + '-bar').style.width = (satsNum > 0 ? Math.max(2, pct) : 0).toFixed(1) + '%';
  $(prefix + '-rem').textContent = rem > 0 ? (T('msRemPrefix') + ': ' + fInt(rem) + ' Sats') : T('msDone');
  $(prefix + '-cost').textContent = T('msCostPrefix') + ': ' + fCur(cost, st.cur, st.cur === 'USD' ? 0 : 0);
}

function renderAll(skipActiveCheck) {
  const priceLocal = localBtcPrice();
  const fiatEl = $('in-fiat'), satsEl = $('in-sats'), btcEl = $('in-btc');
  const active = skipActiveCheck ? null : document.activeElement;

  $('lbl-fiat-cur').textContent = st.cur;
  document.querySelectorAll('[data-cur]').forEach((b) => {
    const isAct = b.getAttribute('data-cur') === st.cur;
    b.classList.toggle('active', isAct);
    b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
  });

  let fiat = 0, btc = 0, sats = 0;
  if (st.source === 'fiat') {
    const raw = parseFloat(fiatEl.value);
    fiat = Number.isFinite(raw) && raw > 0 ? raw : 0;
    btc = priceLocal > 0 ? fiat / priceLocal : 0;
    sats = Math.round(btc * 1e8);
    if (active !== satsEl) satsEl.value = sats > 0 ? sats : '';
    if (active !== btcEl) btcEl.value = btc > 0 ? Number(btc.toFixed(8)) : '';
  } else if (st.source === 'sats') {
    const raw = parseFloat(satsEl.value);
    sats = Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
    btc = sats / 1e8;
    fiat = btc * priceLocal;
    if (active !== fiatEl) fiatEl.value = sats > 0 ? (st.cur === 'USD' ? fiat.toFixed(2) : Math.round(fiat)) : '';
    if (active !== btcEl) btcEl.value = sats > 0 ? Number(btc.toFixed(8)) : '';
  } else {
    const raw = parseFloat(btcEl.value);
    btc = Number.isFinite(raw) && raw > 0 ? raw : 0;
    sats = Math.round(btc * 1e8);
    fiat = btc * priceLocal;
    if (active !== fiatEl) fiatEl.value = btc > 0 ? (st.cur === 'USD' ? fiat.toFixed(2) : Math.round(fiat)) : '';
    if (active !== satsEl) satsEl.value = sats > 0 ? sats : '';
  }

  $('kpi-sats').textContent = fInt(sats) + ' Sats';
  $('kpi-btc').textContent = btc.toFixed(8) + ' BTC';
  const perSatLocal = priceLocal / 1e8;
  const perSatDec = st.cur === 'USD' ? 6 : 3;
  $('kpi-persat').textContent = fCur(perSatLocal, st.cur, perSatDec);
  $('kpi-spot').textContent = fCur(priceLocal, st.cur, 0);
  $('kpi-spot-sub').textContent = 'USD $' + fInt(st.usd);

  const unitAmt = st.cur === 'KRW' ? 1000 : (st.cur === 'JPY' ? 100 : 1);
  const unitSats = Math.round((unitAmt / priceLocal) * 1e8);
  $('sats-rate-badge').textContent = fCur(unitAmt, st.cur, 0) + ' ≈ ' + fInt(unitSats) + ' Sats';

  updateMilestone('ms1', sats, 1000000);
  updateMilestone('ms2', sats, 10000000);

  const statusEl = $('sats-status');
  if (statusEl) {
    statusEl.textContent = st.liveMode === 'live' ? T('statusLive') : (st.liveMode === 'cache' ? T('statusCache') : T('statusFallback'));
  }

  st.lastSnap = {
    cur: st.cur,
    source: st.source,
    activeItem: st.activeItem,
    fiat,
    btc,
    sats,
    priceLocal,
    perSatLocal,
    perSatDec,
    ms1Pct: Math.min(100, (sats / 1000000) * 100),
    ms2Pct: Math.min(100, (sats / 10000000) * 100),
    ms1Rem: Math.max(0, 1000000 - sats),
    ms2Rem: Math.max(0, 10000000 - sats),
    rateBadge: fCur(unitAmt, st.cur, 0) + ' ≈ ' + fInt(unitSats) + ' Sats',
  };

  renderPresets();
  renderEveryday();
}

const SATS_VALID_MODES = ['fiat', 'sats', 'btc'];

function parseSatsQuery(searchStr, defaultCur) {
  const fbCur = PRESETS[defaultCur] ? defaultCur : 'KRW';
  const out = {
    hasQuery: false,
    cur: fbCur,
    mode: 'fiat',
    val: DEFAULT_AMT[fbCur] || 100000,
    item: null,
  };
  try {
    const sp = new URLSearchParams(searchStr || '');
    const rawCur = sp.get('cur');
    const rawMode = sp.get('mode');
    const rawVal = sp.get('val');
    const rawItem = sp.get('item');
    if (rawCur == null && rawMode == null && rawVal == null && rawItem == null) return out;
    out.hasQuery = true;

    if (rawCur) {
      const c = rawCur.trim().toUpperCase();
      if (PRESETS[c]) out.cur = c;
    }
    out.val = DEFAULT_AMT[out.cur] || 100;

    if (rawItem) {
      const matched = EVERYDAY.find((it) => it.id === rawItem.trim().toLowerCase());
      if (matched) out.item = matched.id;
    }

    if (rawMode) {
      const m = rawMode.trim().toLowerCase();
      if (SATS_VALID_MODES.includes(m)) out.mode = m;
    }

    if (rawVal != null && rawVal.trim() !== '') {
      const n = Number(rawVal.trim());
      if (Number.isFinite(n) && n > 0) {
        if (out.mode === 'sats') {
          out.val = Math.round(Math.min(2100000000000000, Math.max(1, n)));
        } else if (out.mode === 'btc') {
          out.val = Number(Math.min(21000000, Math.max(0.00000001, n)).toFixed(8));
        } else {
          const clamped = Math.min(1000000000000, Math.max(0.01, n));
          out.val = out.cur === 'USD' ? Math.round(clamped * 100) / 100 : Math.round(clamped);
        }
      } else {
        out.mode = 'fiat';
        out.val = DEFAULT_AMT[out.cur] || 100;
      }
    } else if (out.mode !== 'fiat') {
      out.mode = 'fiat';
    }
  } catch (e) {}
  return out;
}

function buildSatsShareUrl() {
  const base = window.location.origin + window.location.pathname;
  const sp = new URLSearchParams();
  const s = st.lastSnap;
  const mode = st.source || 'fiat';
  let val = s ? s.fiat : DEFAULT_AMT[st.cur];
  if (mode === 'sats') val = s ? s.sats : 100000;
  else if (mode === 'btc') val = s ? Number(s.btc.toFixed(8)) : 0.001;
  else val = st.cur === 'USD' ? Number((val || 0).toFixed(2)) : Math.round(val || 0);
  sp.set('mode', mode);
  sp.set('val', String(val));
  sp.set('cur', st.cur);
  if (st.activeItem) sp.set('item', st.activeItem);
  return base + '?' + sp.toString();
}

function buildSatsCardSpec() {
  const s = st.lastSnap;
  if (!s) return null;
  const evObj = s.activeItem ? EVERYDAY.find((it) => it.id === s.activeItem) : null;
  const fiatStr = fCur(s.fiat, s.cur, s.cur === 'USD' ? 2 : 0);
  const chips = [
    { label: s.cur + ' · ' + fiatStr, accent: true },
    { label: '1 BTC = ' + fCur(s.priceLocal, s.cur, 0) },
    { label: s.rateBadge },
  ];
  if (evObj) chips.unshift({ label: T(evObj.key) + ' (' + fiatStr + ')', accent: true });
  return {
    toolKey: 'sats',
    toolTitle: T('crumb'),
    chips: chips.slice(0, 3),
    heroLabel: T('kSats'),
    heroValue: fInt(s.sats) + ' Sats',
    heroBadge: s.btc.toFixed(8) + ' BTC',
    heroTone: 'orange',
    heroSub: fiatStr + ' · 1 Sat = ' + fCur(s.perSatLocal, s.cur, s.perSatDec),
    cards: [
      {
        label: T('kSpot'),
        value: fCur(s.priceLocal, s.cur, 0),
        sub: 'USD $' + fInt(st.usd),
        sub2: T('kPerSat') + ': ' + fCur(s.perSatLocal, s.cur, s.perSatDec),
      },
      {
        label: T('ms1Title'),
        value: s.ms1Pct.toFixed(s.ms1Pct >= 10 ? 1 : 2) + '%',
        tone: 'orange',
        progress: s.ms1Pct,
        sub: s.ms1Rem > 0 ? (T('msRemPrefix') + ': ' + fInt(s.ms1Rem) + ' Sats') : T('msDone'),
      },
      {
        label: T('ms2Title'),
        value: s.ms2Pct.toFixed(s.ms2Pct >= 10 ? 1 : 2) + '%',
        progress: s.ms2Pct,
        sub: s.ms2Rem > 0 ? (T('msRemPrefix') + ': ' + fInt(s.ms2Rem) + ' Sats') : T('msDone'),
      },
    ],
    watermarkUrl: 'satspulse.net/tools/sats/',
    disclaimer: T('shareDisclaimer'),
  };
}

function setCurrency(cur) {
  if (!PRESETS[cur]) return;
  st.cur = cur;
  st.activeItem = null;
  st.source = 'fiat';
  $('in-fiat').value = String(DEFAULT_AMT[cur] || 100);
  renderAll(true);
}

let preserveSatsUrlOnInit = false;

function applySatsLang(lang) {
  if (!SD[lang]) lang = 'ko';
  curLang = lang;
  document.documentElement.lang = lang;
  safeSet('sp_lang', lang);
  syncShellNav(lang);
  if (st.lastLang !== lang) {
    st.lastLang = lang;
    if (!preserveSatsUrlOnInit) {
      const nextCur = LANG_DEFAULT_CUR[lang] || 'USD';
      st.cur = nextCur;
      st.activeItem = null;
      st.source = 'fiat';
      if ($('in-fiat')) $('in-fiat').value = String(DEFAULT_AMT[nextCur] || 100);
    }
  }
  const d = SD[lang] || SD.ko;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = d[el.getAttribute('data-i18n')];
    if (v != null) el.textContent = v;
  });
  document.title = S_TITLES[lang] || S_TITLES.ko;
  renderAll(true);
}

document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => {
  preserveSatsUrlOnInit = false;
  applySatsLang(b.getAttribute('data-lang'));
}));
document.querySelectorAll('[data-cur]').forEach((b) => b.addEventListener('click', () => setCurrency(b.getAttribute('data-cur'))));
$('in-fiat').addEventListener('input', () => { st.activeItem = null; st.source = 'fiat'; renderAll(false); });
$('in-sats').addEventListener('input', () => { st.activeItem = null; st.source = 'sats'; renderAll(false); });
$('in-btc').addEventListener('input', () => { st.activeItem = null; st.source = 'btc'; renderAll(false); });
if ($('btn-share-link')) {
  $('btn-share-link').addEventListener('click', async () => {
    const url = buildSatsShareUrl();
    const ok = await spCopyText(url);
    spShowShareToast(ok ? T('shareCopied') : T('shareCopyFail'), !ok);
  });
}
if ($('btn-share-png')) {
  $('btn-share-png').addEventListener('click', async () => {
    const spec = buildSatsCardSpec();
    if (!spec) { spShowShareToast(T('sharePngFail'), true); return; }
    const ok = await spRenderShareCardPng(spec);
    spShowShareToast(ok ? T('sharePngSaved') : T('sharePngFail'), !ok);
  });
}

const cached = readCache();
if (cached) {
  st.usd = cached.usd;
  if (cached.krw > 0) st.fx.KRW = cached.krw;
  if (cached.jpy > 0) st.fx.JPY = cached.jpy;
  st.liveMode = 'cache';
}

const parsedSatsUrl = parseSatsQuery(window.location.search, LANG_DEFAULT_CUR[curLang] || 'KRW');
if (parsedSatsUrl.hasQuery) {
  preserveSatsUrlOnInit = true;
  st.cur = parsedSatsUrl.cur;
  st.source = parsedSatsUrl.mode;
  st.activeItem = parsedSatsUrl.item;
  if (parsedSatsUrl.mode === 'sats' && $('in-sats')) {
    $('in-sats').value = String(parsedSatsUrl.val);
  } else if (parsedSatsUrl.mode === 'btc' && $('in-btc')) {
    $('in-btc').value = String(parsedSatsUrl.val);
  } else if ($('in-fiat')) {
    $('in-fiat').value = String(parsedSatsUrl.val);
  }
}
applySatsLang(curLang);
preserveSatsUrlOnInit = false;
loadLive();
setInterval(() => { if (!document.hidden) loadLive(); }, 15000);
