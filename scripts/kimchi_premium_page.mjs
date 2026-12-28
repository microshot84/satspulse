import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KP, KP_TITLE, KP_DESC, KP_TITLES } from './kimchi_premium_content.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const KP_CSS = `
  .kp-hero { display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:12px; margin-bottom:6px; }
  .kp-section { margin-top:22px; }
  .kp-section > h2 { margin:0 0 12px; font-size:19px; font-weight:800; letter-spacing:-0.02em; }
  .kp-section p { margin:0 0 12px; font-size:15px; color:var(--text); }
  .kp-kpi-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-top:16px; }
  .kp-kpi { background:var(--bg-subtle); border:1px solid var(--border); border-radius:var(--radius-md); padding:14px 16px; min-width:0; }
  .kp-kpi small { display:flex; justify-content:space-between; gap:6px; font-size:11.5px; color:var(--text-soft); font-weight:600; }
  .kp-kpi strong { display:block; margin-top:4px; font-size:21px; font-family:var(--font-mono); overflow-wrap:anywhere; }
  .kp-kpi.is-main { border-left:3px solid var(--btc); grid-column:span 3; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; }
  .kp-kpi.is-main strong { font-size:34px; margin:0; }
  .kp-live { font-size:11.5px; color:var(--text-soft); margin-top:10px; }
  .kp-tabs { display:inline-flex; gap:4px; padding:3px; background:var(--bg-subtle); border:1px solid var(--border); border-radius:10px; }
  .kp-tab { padding:5px 14px; border-radius:8px; font-size:12.5px; font-weight:800; color:var(--text-muted); }
  .kp-tab.active { background:var(--btc); color:#FFFFFF; }
  .kp-chart-wrap { position:relative; margin-top:12px; }
  .kp-tip { display:none; position:absolute; z-index:5; pointer-events:none; padding:8px 10px; font-size:12px; line-height:1.5; background:var(--bg-card); border:1px solid var(--btc-border); border-radius:10px; box-shadow:0 4px 14px rgba(0,0,0,0.15); white-space:nowrap; }
  .kp-msg { min-height:18px; margin:8px 0 0; font-size:12.5px; color:var(--text-muted); }
  .kp-legend { display:flex; flex-wrap:wrap; gap:6px 16px; margin-top:10px; font-size:12px; color:var(--text-muted); }
  .kp-legend i { display:inline-block; width:14px; height:3px; margin-right:6px; vertical-align:middle; border-radius:2px; }
  .kp-sim-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-top:14px; }
  .kp-field label { display:block; margin-bottom:4px; font-size:12px; font-weight:700; color:var(--text-muted); }
  .kp-field input { width:100%; padding:10px 12px; font-size:15px; font-family:var(--font-mono); color:var(--text); background:var(--bg-card); border:1px solid var(--border); border-radius:10px; }
  .kp-field input:focus { outline:2px solid var(--accent); outline-offset:1px; }
  .kp-formula { padding:16px 18px; margin:14px 0; border-radius:var(--radius-md); background:var(--btc-tint); border-left:3px solid var(--btc); }
  .kp-formula small { display:block; font-size:11.5px; font-weight:800; color:var(--btc-deep); text-transform:uppercase; letter-spacing:0.04em; }
  .kp-formula code { display:block; margin-top:6px; font-family:var(--font-mono); font-size:14px; font-weight:700; overflow-wrap:anywhere; }
  .kp-table-wrap { overflow-x:auto; }
  .kp-table { width:100%; border-collapse:collapse; font-size:13.5px; }
  .kp-table th, .kp-table td { padding:11px 12px; text-align:left; vertical-align:top; border-bottom:1px solid var(--border); }
  .kp-table th { font-size:11.5px; color:var(--text-soft); text-transform:uppercase; letter-spacing:0.04em; }
  .kp-cards { display:grid; grid-template-columns:repeat(2,1fr); gap:12px; }
  .kp-links { display:flex; flex-wrap:wrap; gap:8px; margin-top:6px; }
  .kp-disc { margin-top:22px; padding:14px 16px; font-size:12.5px; color:var(--text-muted); background:var(--bg-subtle); border:1px solid var(--border); border-radius:var(--radius-md); }
  @media (max-width:720px) {
    .kp-kpi-grid { grid-template-columns:repeat(2,1fr); }
    .kp-kpi.is-main { grid-column:span 2; }
    .kp-kpi.is-main strong { font-size:28px; }
    .kp-kpi strong { font-size:17px; }
    .kp-sim-grid, .kp-cards { grid-template-columns:1fr; }
    .kp-table th:nth-child(4), .kp-table td:nth-child(4) { display:none; }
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
        ${tx('h3', `s4t${i}`)}
        ${tx('p', `s4c${i}`)}
      </div>`).join('');

  const faqs = [1, 2, 3, 4].map((i) => `<div class="faq-item">
        ${tx('strong', `f${i}q`)}
        ${tx('p', `f${i}a`)}
      </div>`).join('');

  const kpi = (id, label, extra = '') => `<div class="kp-kpi"><small><span data-i18n="${label}">${T(label)}</span>${extra}</small><strong class="tabular" id="${id}">--</strong></div>`;

  const bodyHtml = `
    <nav class="breadcrumb"><a href="/">SatsPulse</a><span>/</span><span data-i18n="crumb">${T('crumb')}</span></nav>
    <div class="card">
      <div class="kp-hero">
        <div>
          ${tx('h1', 'h1', 'style="margin:0 0 6px;"')}
          ${tx('p', 'sub', 'class="subtitle" style="margin:0;"')}
        </div>
      </div>
      <div class="kp-kpi-grid" aria-live="off">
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
        ${tx('h2', 'chartH', 'style="margin:0;font-size:19px;font-weight:800;"')}
        <div class="kp-tabs" role="group" aria-label="Period">
          <button type="button" class="kp-tab active" data-days="90" aria-pressed="true" data-i18n="tab90">${T('tab90')}</button>
          <button type="button" class="kp-tab" data-days="365" aria-pressed="false" data-i18n="tab1y">${T('tab1y')}</button>
        </div>
      </div>
      ${tx('p', 'chartSub', 'style="margin:8px 0 0;font-size:13px;color:var(--text-muted);"')}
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
      ${tx('p', 'pctNote', 'style="margin:8px 0 0;font-size:12px;color:var(--text-soft);"')}
    </section>

    <section class="card kp-section" id="simulator">
      ${tx('h2', 'simH', 'style="margin:0 0 6px;"')}
      ${tx('p', 'simSub', 'style="margin:0;font-size:13.5px;color:var(--text-muted);"')}
      <div class="kp-sim-grid">
        <div class="kp-field"><label for="sim-krw" data-i18n="simKrw">${T('simKrw')}</label><input id="sim-krw" type="number" inputmode="decimal" min="0" step="1000" /></div>
        <div class="kp-field"><label for="sim-usd" data-i18n="simUsd">${T('simUsd')}</label><input id="sim-usd" type="number" inputmode="decimal" min="0" step="10" /></div>
        <div class="kp-field"><label for="sim-fx" data-i18n="simFx">${T('simFx')}</label><input id="sim-fx" type="number" inputmode="decimal" min="0" step="0.5" /></div>
      </div>
      <div class="kp-kpi-grid">
        <div class="kp-kpi"><small data-i18n="simResPrem">${T('simResPrem')}</small><strong class="tabular" id="sim-prem">--</strong><span class="pill pill-gray" id="sim-badge" style="margin-top:6px;">--</span></div>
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
      <div class="kp-table-wrap"><table class="kp-table">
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
        <a class="btn btn-primary" href="/" data-i18n="relDash">${T('relDash')}</a>
        <a class="btn" href="/about/" data-i18n="relAbout">${T('relAbout')}</a>
        <a class="btn" href="/privacy/" data-i18n="relPrivacy">${T('relPrivacy')}</a>
        <a class="btn" href="/weekly/" data-i18n="relWeekly">${T('relWeekly')}</a>
      </div>
      ${tx('p', 'disc', 'class="kp-disc"')}
    </section>
  `;

  const jsonLdList = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url,
      inLanguage: ['ko', 'en', 'ja', 'zh'],
      isPartOf: { '@type': 'WebSite', name: 'SatsPulse', url: `${SITE_URL}/` },
      publisher: { '@type': 'Organization', name: 'SatsPulse', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'SatsPulse', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: '김치프리미엄', item: url },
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
