import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KP, KP_TITLE, KP_DESC, KP_TITLES } from './kimchi_premium_content.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const KP_CSS = `
  :root, :root[data-theme="light"] { --kp-th: #475569; }
  :root[data-theme="dark"] { --kp-th: #9aa4b2; }
  h1 { font-size:26px; font-weight:800; color:var(--text); }
  .kp-hero { display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:12px; margin-bottom:6px; }
  .kp-section { margin-top:22px; }
  .kp-section > h2, .kp-section .kp-h2 { margin:0 0 12px; font-size:18px; font-weight:700; color:var(--text); letter-spacing:-0.01em; }
  .kp-section p, .kp-desc, .kp-faq-a, .kp-table td, .kp-card-desc { margin:0 0 12px; font-size:14px; font-weight:400; line-height:1.72; color:var(--text-muted); }
  .kp-section p, .kp-section li, .kp-desc, .kp-faq-a, .kp-card-desc, .step-card p, .kp-disc-box p { text-wrap:pretty; }
  .kp-table td { margin:0; }
  .kp-section .subtitle, .subtitle { font-size:14px; font-weight:400; line-height:1.72; color:var(--text-muted); text-wrap:pretty; }
  .kp-section h3, .kp-card-title { margin:0 0 6px; font-size:15px; font-weight:700; color:var(--text); }
  .kp-kpi-grid { display:grid; grid-template-columns:repeat(6,1fr); gap:12px; margin-top:16px; }
  .kp-kpi { grid-column:span 2; background:var(--bg-subtle); border:1px solid var(--border); border-radius:var(--radius-md); padding:14px 16px; min-width:0; }
  .kp-kpi-grid.is-top .kp-kpi:nth-child(2), .kp-kpi-grid.is-top .kp-kpi:nth-child(3) { grid-column:span 3; }
  .kp-kpi small { display:flex; justify-content:space-between; align-items:center; gap:6px; min-height:22px; font-size:12px; color:var(--text-muted); font-weight:600; }
  .kp-kpi strong, .stat-box strong { display:block; margin-top:4px; font-size:19px; font-weight:700; font-family:var(--font-mono); font-variant-numeric:tabular-nums; overflow-wrap:anywhere; color:var(--text); }
  .kp-kpi.is-main { border-left:3px solid var(--btc); grid-column:span 6; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; }
  .kp-kpi.is-main strong { font-size:34px; margin:0; }
  .kp-section .stat-box small, .stat-box small { font-size:12px; color:var(--text-muted); font-weight:600; }
  .kp-kpi .pill, .kp-section .pill { font-size:12px; }
  .kp-live { font-size:12px; color:var(--text-muted); margin-top:10px; }
  .kp-tabs { display:inline-flex; gap:4px; padding:3px; background:var(--bg-subtle); border:1px solid var(--border); border-radius:10px; }
  .kp-tab { display:inline-flex; align-items:center; justify-content:center; min-height:32px; padding:5px 14px; border-radius:8px; font-size:12.5px; font-weight:800; color:var(--text-muted); }
  .kp-tab.active { background:var(--btc); color:#FFFFFF; }
  .kp-chart-wrap { position:relative; margin-top:12px; }
  .kp-tip { display:none; position:absolute; z-index:5; pointer-events:none; padding:8px 10px; font-size:12px; line-height:1.5; color:var(--text); background:var(--bg-card); border:1px solid var(--btc-border); border-radius:10px; box-shadow:0 4px 14px rgba(0,0,0,0.15); white-space:nowrap; }
  .kp-section p.kp-msg { min-height:18px; margin:8px 0 0; font-size:12px; color:var(--text-muted); }
  .kp-legend { display:flex; flex-wrap:wrap; gap:6px 16px; margin-top:10px; font-size:12px; color:var(--text-muted); }
  .kp-legend i { display:inline-block; width:14px; height:3px; margin-right:6px; vertical-align:middle; border-radius:2px; }
  .kp-note { margin:8px 0 0 !important; font-size:12px !important; color:var(--text-muted) !important; line-height:1.6 !important; }
  .kp-sim-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-top:14px; }
  .kp-field label { display:block; margin-bottom:4px; font-size:12px; font-weight:700; color:var(--text-muted); }
  .kp-field input { width:100%; padding:10px 12px; font-size:15px; font-family:var(--font-mono); color:var(--text); background:var(--bg-card); border:1px solid var(--border); border-radius:10px; }
  .kp-field input:focus { outline:2px solid var(--accent); outline-offset:1px; }
  .kp-formula { padding:16px 18px; margin:14px 0; border-radius:var(--radius-md); background:var(--btc-tint); border-left:3px solid var(--btc); }
  .kp-formula small { display:block; font-size:12px; font-weight:800; color:var(--btc-deep); text-transform:uppercase; letter-spacing:0.04em; }
  .kp-formula code { display:block; margin-top:6px; font-family:var(--font-mono); font-size:14px; font-weight:700; color:var(--text); overflow-wrap:anywhere; }
  .kp-table-wrap { max-width:100%; overflow-x:auto; -webkit-overflow-scrolling:touch; border:1px solid var(--border); border-radius:var(--radius-md); }
  .kp-table { width:100%; border-collapse:collapse; font-size:14px; }
  .kp-table.is-cols-3 { min-width:520px; }
  .kp-table.is-cols-4 { min-width:680px; }
  .kp-table.is-cols-5 { min-width:820px; }
  .kp-table th, .kp-table td { padding:11px 12px; text-align:left; vertical-align:top; border-bottom:1px solid var(--border); word-break:keep-all; overflow-wrap:break-word; }
  :lang(en) .kp-table th, :lang(en) .kp-table td, :lang(ja) .kp-table th, :lang(ja) .kp-table td, :lang(zh) .kp-table th, :lang(zh) .kp-table td { word-break:normal; overflow-wrap:break-word; }
  .kp-table tr:last-child td { border-bottom:0; }
  .kp-table th { font-size:12.5px; font-weight:700; color:var(--kp-th); background:var(--bg-subtle); text-transform:uppercase; letter-spacing:0.03em; white-space:nowrap; }
  .kp-table th:nth-child(3), .kp-table td:nth-child(3), .kp-table th:nth-child(4), .kp-table td:nth-child(4) { min-width:200px; }
  .kp-cards { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
  .kp-faq-item { padding:14px 0; border-bottom:1px solid var(--border); }
  .kp-faq-item:last-child { border-bottom:0; }
  .kp-faq-q { display:flex; align-items:baseline; gap:8px; margin:0 0 8px; font-size:15px; font-weight:700; line-height:1.5; color:var(--text); }
  .kp-qb { flex-shrink:0; font-weight:800; color:#F7931A; }
  .kp-faq-a { margin:0; padding-left:26px; }
  .kp-links { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin-top:6px; }
  .kp-link { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:14px 16px; border:1px solid var(--border); border-radius:var(--radius-md); background:var(--bg-subtle); transition:border-color 0.15s ease, background 0.15s ease; }
  .kp-link:hover { border-color:var(--btc-border); background:var(--btc-tint); }
  .kp-link-t { display:block; font-size:15px; font-weight:700; color:var(--text); }
  .kp-link-d { display:block; margin-top:2px; font-size:12.5px; line-height:1.5; color:var(--text-muted); }
  .kp-link-arrow { flex-shrink:0; font-size:16px; font-weight:700; color:var(--btc-deep); }
  .kp-disc-box { margin-top:16px; padding:14px 16px; font-size:13.5px; line-height:1.65; color:var(--text-muted); background:var(--bg-subtle); border:1px solid var(--border); border-radius:var(--radius-md); }
  .kp-disc-box p { margin:0; font-size:13.5px; line-height:1.65; color:var(--text-muted); }
  @media (max-width:720px) {
    h1 { font-size:22px; }
    .kp-kpi-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .kp-kpi, .kp-kpi-grid.is-top .kp-kpi:nth-child(2), .kp-kpi-grid.is-top .kp-kpi:nth-child(3) { grid-column:span 1; }
    .kp-kpi.is-main { grid-column:span 2; }
    .kp-kpi-grid.is-top .kp-kpi:last-child { grid-column:span 2; }
    .kp-kpi-grid.is-sim .kp-kpi { grid-column:span 2; }
    .kp-kpi.is-main strong { font-size:28px; }
    .kp-sim-grid, .kp-cards, .kp-links { grid-template-columns:minmax(0,1fr); }
  }
`;

export function renderKimchiPremiumPage({ renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR }) {
  const ko = KP.ko;
  const canonicalPath = '/kimchi-premium/';
  const url = `${SITE_URL}${canonicalPath}`;
  const title = KP_TITLE.ko;
  const description = KP_DESC.ko;
  const T = (k) => {
    if (ko[k] == null) throw new Error(`missing ko key: ${k}`);
    return esc(ko[k]);
  };
  const tx = (tag, k, attrs = '') => `<${tag}${attrs ? ' ' + attrs : ''} data-i18n="${k}">${T(k)}</${tag}>`;

  const zoneRows = [0, 1, 2, 3].map((i) => `<tr>
          <td><span class="pill ${['pill-blue', 'pill-green', 'pill-orange', 'pill-red'][i]}" data-i18n="z${i}n">${T(`z${i}n`)}</span></td>
          <td class="mono" style="white-space:nowrap;" data-i18n="z${i}r">${T(`z${i}r`)}</td>
          <td data-i18n="z${i}m">${T(`z${i}m`)}</td>
          <td data-i18n="z${i}a">${T(`z${i}a`)}</td>
        </tr>`).join('');

  const cards = [1, 2, 3, 4].map((i) => `<div class="step-card ${['is-events', 'is-macro', 'is-watch', 'is-events'][i - 1]}">
        ${tx('h3', `s4t${i}`, 'class="kp-card-title"')}
        ${tx('p', `s4c${i}`, 'class="kp-card-desc"')}
      </div>`).join('');

  const faqs = [1, 2, 3, 4].map((i) => `<div class="kp-faq-item">
        <div class="kp-faq-q"><span class="kp-qb" aria-hidden="true">Q.</span>${tx('span', `f${i}q`)}</div>
        ${tx('p', `f${i}a`, 'class="kp-faq-a"')}
      </div>`).join('');

  const kpi = (id, label, extra = '') => `<div class="kp-kpi"><small><span data-i18n="${label}">${T(label)}</span>${extra}</small><strong class="tabular" id="${id}">--</strong></div>`;

  const bodyHtml = `
    <nav class="breadcrumb"><a href="/">SatsPulse</a><span>/</span><a href="/tools/" data-i18n="crumbHub">${T('crumbHub')}</a><span>/</span><span data-i18n="crumb">${T('crumb')}</span></nav>
    <div class="card">
      <div class="kp-hero">
        <div>
          ${tx('h1', 'h1', 'style="margin:0 0 6px;"')}
          ${tx('p', 'sub', 'class="subtitle" style="margin:0;"')}
        </div>
      </div>
      <div class="kp-kpi-grid is-top" aria-live="off">
        <div class="kp-kpi is-main">
          <div><small><span data-i18n="kPrem">${T('kPrem')}</span></small><strong class="tabular" id="kp-prem">--</strong></div>
          <span class="pill pill-gray" id="kp-badge">--</span>
        </div>
        ${kpi('kp-krw', 'kKrw', '<span id="kp-krw-src"></span>')}
        ${kpi('kp-global', 'kGlobal')}
        ${kpi('kp-gap', 'kGap')}
        ${kpi('kp-fx', 'kFx')}
        ${kpi('kp-btc', 'kBtc')}
      </div>
      <div class="kp-live" id="kp-status">--</div>
    </div>

    <section class="card kp-section" id="band">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        ${tx('h2', 'chartH', 'class="kp-h2" style="margin:0;"')}
        <div class="kp-tabs" role="group" aria-label="Period">
          <button type="button" class="kp-tab active" data-days="90" aria-pressed="true" data-i18n="tab90">${T('tab90')}</button>
          <button type="button" class="kp-tab" data-days="365" aria-pressed="false" data-i18n="tab1y">${T('tab1y')}</button>
        </div>
      </div>
      ${tx('p', 'chartSub', 'class="kp-desc" style="margin:8px 0 0;"')}
      <div class="stats-grid" style="margin:14px 0 0;">
        <div class="stat-box"><small data-i18n="stAvg">${T('stAvg')}</small><strong id="kp-s-avg">--</strong></div>
        <div class="stat-box"><small data-i18n="stMax">${T('stMax')}</small><strong id="kp-s-max">--</strong></div>
        <div class="stat-box"><small data-i18n="stMin">${T('stMin')}</small><strong id="kp-s-min">--</strong></div>
        <div class="stat-box"><small data-i18n="stPct">${T('stPct')}</small><strong id="kp-s-pct">--</strong></div>
      </div>
      <div class="kp-chart-wrap"><div id="kp-chart"></div><div class="kp-tip" id="kp-tip"></div></div>
      <p class="kp-msg" id="kp-chart-msg"></p>
      <div class="kp-legend">
        <span><i style="background:var(--btc)"></i><span data-i18n="lgLine">${T('lgLine')}</span></span>
        <span><i style="background:var(--blue)"></i><span data-i18n="lgAvg">${T('lgAvg')}</span></span>
        <span><i style="background:var(--btc-border)"></i><span data-i18n="lgBand">${T('lgBand')}</span></span>
        <span><i style="background:var(--text-muted)"></i><span data-i18n="lgZero">${T('lgZero')}</span></span>
      </div>
      ${tx('p', 'pctNote', 'class="kp-note"')}
    </section>

    <section class="card kp-section" id="simulator">
      ${tx('h2', 'simH', 'style="margin:0 0 6px;"')}
      ${tx('p', 'simSub', 'class="kp-desc" style="margin:0;"')}
      <div class="kp-sim-grid">
        <div class="kp-field"><label for="sim-krw" data-i18n="simKrw">${T('simKrw')}</label><input id="sim-krw" type="number" inputmode="decimal" min="0" step="1000" /></div>
        <div class="kp-field"><label for="sim-usd" data-i18n="simUsd">${T('simUsd')}</label><input id="sim-usd" type="number" inputmode="decimal" min="0" step="10" /></div>
        <div class="kp-field"><label for="sim-fx" data-i18n="simFx">${T('simFx')}</label><input id="sim-fx" type="number" inputmode="decimal" min="0" step="0.5" /></div>
      </div>
      <div class="kp-kpi-grid is-sim">
        ${kpi('sim-prem', 'simResPrem', '<span class="pill pill-gray" id="sim-badge">--</span>')}
        ${kpi('sim-global', 'simResGlobal')}
        ${kpi('sim-gap', 'simResGap')}
      </div>
      <div style="margin-top:14px;"><button type="button" class="btn" id="sim-reset" data-i18n="simReset">${T('simReset')}</button></div>
    </section>

    <section class="card kp-section" id="formula">
      ${tx('h2', 's1h')}
      ${tx('p', 's1p1')}
      <div class="kp-formula"><small data-i18n="s1formulaLabel">${T('s1formulaLabel')}</small><code data-i18n="s1formula">${T('s1formula')}</code></div>
      ${tx('p', 's1p2')}
      ${tx('p', 's1p3')}
    </section>

    <section class="card kp-section" id="zones">
      ${tx('h2', 's2h')}
      ${tx('p', 's2p1')}
      <div class="sp-table-hint" aria-hidden="true" data-shell-i18n="tableSwipeHint">↔ 좌우로 스크롤</div>
      <div class="kp-table-wrap"><table class="kp-table is-cols-4">
        <thead><tr><th data-i18n="thZone">${T('thZone')}</th><th data-i18n="thRange">${T('thRange')}</th><th data-i18n="thMood">${T('thMood')}</th><th data-i18n="thAct">${T('thAct')}</th></tr></thead>
        <tbody>${zoneRows}</tbody>
      </table></div>
    </section>

    <section class="card kp-section" id="cycles">
      ${tx('h2', 's3h')}
      ${tx('p', 's3p1')}
      ${tx('p', 's3p2')}
      ${tx('p', 's3p3')}
      ${tx('p', 's3p4')}
    </section>

    <section class="card kp-section" id="pitfalls">
      ${tx('h2', 's4h')}
      <div class="kp-cards">${cards}</div>
    </section>

    <section class="card kp-section" id="faq">
      ${tx('h2', 's5h')}
      <div class="faq-list" style="margin:0;">${faqs}</div>
    </section>

    <section class="card kp-section" id="related">
      ${tx('h2', 'relH')}
      <div class="kp-links">
        <a class="kp-link" href="/guides/kimchi-premium-guide/"><span><span class="kp-link-t" data-i18n="relGuide">${T('relGuide')}</span><span class="kp-link-d" data-i18n="relGuideD">${T('relGuideD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/guides/crypto-trading-sessions-cme-gap/"><span><span class="kp-link-t" data-i18n="relCmeGuide">${T('relCmeGuide')}</span><span class="kp-link-d" data-i18n="relCmeGuideD">${T('relCmeGuideD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/guides/upbit-vs-binance-liquidity/"><span><span class="kp-link-t" data-i18n="relLiqGuide">${T('relLiqGuide')}</span><span class="kp-link-d" data-i18n="relLiqGuideD">${T('relLiqGuideD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/"><span><span class="kp-link-t" data-i18n="relDash">${T('relDash')}</span><span class="kp-link-d" data-i18n="relDashD">${T('relDashD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/tools/dca/"><span><span class="kp-link-t" data-i18n="relDca">${T('relDca')}</span><span class="kp-link-d" data-i18n="relDcaD">${T('relDcaD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/weekly/"><span><span class="kp-link-t" data-i18n="relWeekly">${T('relWeekly')}</span><span class="kp-link-d" data-i18n="relWeeklyD">${T('relWeeklyD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
      </div>
    </section>

    <div class="kp-disc-box" role="note">
      ${tx('p', 'disc')}
    </div>
  `;

  const jsonLdList = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: title,
      url,
      description,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      inLanguage: ['ko', 'en', 'ja', 'zh'],
      publisher: { '@type': 'Organization', name: 'SatsPulse', url: `${SITE_URL}/` },
      featureList: [
        '업비트·빗썸 KRW 현물 vs 글로벌 BTC/USD 실시간 김치프리미엄·역프리미엄 계산',
        '90일·1년 김치프리미엄 시계열 추이 차트 및 백분위(Percentile) 구간 분석',
        '환율(USD/KRW)·글로벌 시세 커스텀 시뮬레이터',
        '4개 국어(한국어·English·日本語·中文) 및 라이트·다크 테마 지원',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'SatsPulse', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: ko.crumbHub, item: `${SITE_URL}/tools/` },
        { '@type': 'ListItem', position: 3, name: ko.crumb, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [1, 2, 3, 4].map((i) => ({
        '@type': 'Question',
        name: ko[`f${i}q`],
        acceptedAnswer: { '@type': 'Answer', text: ko[`f${i}a`] },
      })),
    },
  ];

  const clientTpl = fs.readFileSync(path.join(HERE, 'kimchi_premium_client.js'), 'utf8');
  const clientScript = clientTpl
    .replace('__KP_DICT__', () => safeJsonForScript(KP))
    .replace('__KP_TITLES__', () => safeJsonForScript(KP_TITLES));

  const html = renderShell({ title, description, canonicalPath, robots: 'index, follow', jsonLdList, bodyHtml, clientScript, extraCss: KP_CSS });
  const outDir = path.join(ROOT_DIR, 'kimchi-premium');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}
