import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS_SHARED_CSS } from './tools_shared_css.mjs';
import { DCA_DICT, DCA_TITLES, DCA_DESC } from './tool_dca_content.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const DCA_EXTRA_CSS = `
  .dca-controls-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-top:14px; }
  .dca-ctrl-card { padding:14px 16px; border-radius:var(--radius-md); background:var(--bg-subtle); border:1px solid var(--border); display:flex; flex-direction:column; gap:8px; min-width:0; }
  .dca-ctrl-label { display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:12px; font-weight:700; color:var(--text-muted); }
  .dca-ctrl-card input { width:100%; padding:10px 12px; font-size:15px; font-family:var(--font-mono); color:var(--text); background:var(--bg-card); border:1px solid var(--border); border-radius:10px; }
  .dca-ctrl-card input:focus { outline:2px solid var(--accent); outline-offset:1px; }
  .dca-seg-full { display:grid; grid-template-columns:repeat(3,1fr); gap:4px; padding:3px; background:var(--bg-card); border:1px solid var(--border); border-radius:10px; }
  .dca-seg-full.is-4 { grid-template-columns:repeat(4,1fr); }
  .dca-seg-full .tl-seg-btn { padding:6px 8px; text-align:center; }
  .dca-kpi-4 { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-top:16px; }
  .dca-kpi-4 .kp-kpi { grid-column:auto; }
  .dca-cmp-strip { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-top:14px; }
  .dca-cmp-cell { padding:14px 16px; border-radius:var(--radius-md); background:var(--bg-subtle); border:1px solid var(--border); display:flex; flex-direction:column; gap:4px; min-width:0; }
  .dca-cmp-lbl { font-size:12px; font-weight:700; color:var(--text-muted); }
  .dca-cmp-val { font-size:16px; font-weight:800; font-family:var(--font-mono); font-variant-numeric:tabular-nums; color:var(--text); overflow-wrap:anywhere; }
  .dca-cmp-note { font-size:12px; line-height:1.5; color:var(--text-muted); }
  .dca-chart-head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px; }
  .dca-legend { display:flex; flex-wrap:wrap; gap:8px 16px; font-size:12px; color:var(--text-muted); }
  .dca-legend span { display:inline-flex; align-items:center; gap:6px; }
  .dca-swatch { display:inline-block; width:14px; height:3px; border-radius:2px; background:var(--btc); }
  .dca-swatch.is-cost { background:none; border-top:2px dashed #64748B; height:0; }
  .dca-chart-wrap { position:relative; width:100%; height:240px; }
  .dca-chart-wrap svg { width:100%; height:100%; display:block; overflow:visible; }
  .dca-tip { display:none; position:absolute; z-index:5; pointer-events:none; padding:8px 10px; font-size:12px; line-height:1.5; color:var(--text); background:var(--bg-card); border:1px solid var(--btc-border); border-radius:10px; box-shadow:0 4px 14px rgba(0,0,0,0.15); white-space:nowrap; }
  @media (max-width:860px) {
    .dca-controls-grid { grid-template-columns:1fr; }
    .dca-kpi-4 { grid-template-columns:repeat(2,1fr); }
    .dca-cmp-strip { grid-template-columns:1fr; }
  }
  @media (max-width:640px) {
    .dca-chart-wrap { height:210px; }
  }
`;

export function renderToolDcaPage({ renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR }) {
  const ko = DCA_DICT.ko;
  const canonicalPath = '/tools/dca/';
  const url = `${SITE_URL}${canonicalPath}`;
  const title = DCA_TITLES.ko;
  const description = DCA_DESC.ko;

  const T = (k) => {
    if (ko[k] == null) throw new Error(`tool_dca missing ko key: ${k}`);
    return esc(ko[k]);
  };
  const tx = (tag, k, attrs = '') => `<${tag}${attrs ? ' ' + attrs : ''} data-i18n="${k}">${T(k)}</${tag}>`;

  const regimeRows = [0, 1, 2].map((i) => `<tr>
          <td style="font-weight:700;color:var(--text);" data-i18n="r${i}a">${T(`r${i}a`)}</td>
          <td style="white-space:nowrap;font-weight:700;color:var(--btc-deep);" data-i18n="r${i}b">${T(`r${i}b`)}</td>
          <td data-i18n="r${i}c">${T(`r${i}c`)}</td>
          <td data-i18n="r${i}d">${T(`r${i}d`)}</td>
        </tr>`).join('');

  const checkCards = [1, 2, 3, 4].map((i) => `<div class="step-card ${['is-events', 'is-macro', 'is-watch', 'is-events'][i - 1]}">
        ${tx('h3', `s4c${i}t`, 'class="kp-card-title"')}
        ${tx('p', `s4c${i}d`, 'class="kp-card-desc" style="margin:0;"')}
      </div>`).join('');

  const faqs = [1, 2, 3, 4].map((i) => `<div class="kp-faq-item">
        <div class="kp-faq-q"><span class="kp-qb" aria-hidden="true">Q.</span>${tx('span', `f${i}q`)}</div>
        ${tx('p', `f${i}a`, 'class="kp-faq-a"')}
      </div>`).join('');

  const bodyHtml = `
    <nav class="breadcrumb"><a href="/">SatsPulse</a><span>/</span><a href="/tools/" data-i18n="crumbHub">${T('crumbHub')}</a><span>/</span><span data-i18n="crumb">${T('crumb')}</span></nav>

    <div class="card">
      <div class="kp-hero">
        <div>
          ${tx('h1', 'h1', 'style="margin:0 0 6px;"')}
          ${tx('p', 'sub', 'class="subtitle" style="margin:0;"')}
        </div>
      </div>

      <div class="tl-ctrl-row">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span style="font-size:12.5px;font-weight:700;color:var(--text-muted);" data-i18n="curLabel">${T('curLabel')}</span>
          <div class="tl-seg" role="group" aria-label="Currency">
            <button type="button" class="tl-seg-btn active" data-cur="KRW" aria-pressed="true">KRW (₩)</button>
            <button type="button" class="tl-seg-btn" data-cur="USD" aria-pressed="false">USD ($)</button>
            <button type="button" class="tl-seg-btn" data-cur="JPY" aria-pressed="false">JPY (¥)</button>
          </div>
        </div>
        <span class="pill pill-orange tabular" id="dca-range-badge">--</span>
      </div>

      <div class="dca-controls-grid">
        <div class="dca-ctrl-card">
          <label class="dca-ctrl-label" for="dca-amount"><span data-i18n="amtLabel">${T('amtLabel')}</span><span id="dca-amt-cur">KRW</span></label>
          <input id="dca-amount" type="number" inputmode="decimal" min="1" step="any" value="100000" />
          <div class="tl-chips" id="dca-presets" style="margin-top:2px;"></div>
        </div>
        <div class="dca-ctrl-card">
          <span class="dca-ctrl-label" data-i18n="freqLabel">${T('freqLabel')}</span>
          <div class="dca-seg-full" role="group" aria-label="Frequency">
            <button type="button" class="tl-seg-btn active" data-freq="weekly" aria-pressed="true" data-i18n="freqWeekly">${T('freqWeekly')}</button>
            <button type="button" class="tl-seg-btn" data-freq="biweekly" aria-pressed="false" data-i18n="freqBiweekly">${T('freqBiweekly')}</button>
            <button type="button" class="tl-seg-btn" data-freq="monthly" aria-pressed="false" data-i18n="freqMonthly">${T('freqMonthly')}</button>
          </div>
        </div>
        <div class="dca-ctrl-card">
          <span class="dca-ctrl-label" data-i18n="horizonLabel">${T('horizonLabel')}</span>
          <div class="dca-seg-full is-4" role="group" aria-label="Horizon">
            <button type="button" class="tl-seg-btn" data-horizon="6M" aria-pressed="false">6M</button>
            <button type="button" class="tl-seg-btn" data-horizon="1Y" aria-pressed="false">1Y</button>
            <button type="button" class="tl-seg-btn active" data-horizon="3Y" aria-pressed="true">3Y</button>
            <button type="button" class="tl-seg-btn" data-horizon="5Y" aria-pressed="false">5Y</button>
          </div>
        </div>
      </div>

      <div class="dca-kpi-4" aria-live="polite">
        <div class="kp-kpi">
          <small><span data-i18n="kInvested">${T('kInvested')}</span></small>
          <strong class="tabular" id="kpi-invested">--</strong>
          <span class="kp-kpi-sub" id="kpi-buys">--</span>
        </div>
        <div class="kp-kpi">
          <small><span data-i18n="kValue">${T('kValue')}</span></small>
          <strong class="tabular" id="kpi-value">--</strong>
          <span class="kp-kpi-sub" id="kpi-profit">--</span>
        </div>
        <div class="kp-kpi">
          <small><span data-i18n="kRoi">${T('kRoi')}</span><span class="pill pill-green tabular" id="kpi-mult">--x</span></small>
          <strong class="tabular" id="kpi-roi">--%</strong>
          <span class="kp-kpi-sub" id="kpi-cagr">--</span>
        </div>
        <div class="kp-kpi">
          <small><span data-i18n="kAvgCost">${T('kAvgCost')}</span></small>
          <strong class="tabular" id="kpi-avg-cost">$--</strong>
          <span class="kp-kpi-sub" id="kpi-avg-gap">--</span>
        </div>
      </div>

      <div class="dca-cmp-strip" aria-live="polite">
        <div class="dca-cmp-cell">
          <span class="dca-cmp-lbl" data-i18n="cmpAvgLabel">${T('cmpAvgLabel')}</span>
          <span class="dca-cmp-val" id="cmp-avg-val">--</span>
          <span class="dca-cmp-note" id="cmp-avg-note">--</span>
        </div>
        <div class="dca-cmp-cell">
          <span class="dca-cmp-lbl" data-i18n="cmpLumpLabel">${T('cmpLumpLabel')}</span>
          <span class="dca-cmp-val" id="cmp-lump-val">--</span>
          <span class="dca-cmp-note" id="cmp-lump-note">--</span>
        </div>
        <div class="dca-cmp-cell">
          <span class="dca-cmp-lbl" data-i18n="cmpSatsLabel">${T('cmpSatsLabel')}</span>
          <span class="dca-cmp-val" id="cmp-sats-val">--</span>
          <span class="dca-cmp-note" id="cmp-sats-note">--</span>
        </div>
      </div>

      <div class="tl-share-bar" role="group" aria-label="Share Results">
        <button type="button" class="tl-share-btn" id="btn-share-link">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path stroke-linecap="round" stroke-linejoin="round" d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          <span data-i18n="shareLinkBtn">${T('shareLinkBtn')}</span>
        </button>
        <button type="button" class="tl-share-btn is-primary" id="btn-share-png">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline stroke-linecap="round" stroke-linejoin="round" points="7 10 12 15 17 10"/><line stroke-linecap="round" stroke-linejoin="round" x1="12" y1="15" x2="12" y2="3"/></svg>
          <span data-i18n="sharePngBtn">${T('sharePngBtn')}</span>
        </button>
        <span class="tl-share-toast" id="share-toast" role="status" aria-live="polite"></span>
      </div>

      <div class="kp-live" id="dca-status">${T('statusFallback')}</div>
    </div>

    <section class="card kp-section" id="chart">
      <div class="dca-chart-head">
        ${tx('h2', 'chartH', 'class="kp-h2" style="margin:0;"')}
        <div class="dca-legend">
          <span><i class="dca-swatch"></i><span data-i18n="legValue">${T('legValue')}</span></span>
          <span><i class="dca-swatch is-cost"></i><span data-i18n="legCost">${T('legCost')}</span></span>
        </div>
      </div>
      <div class="dca-chart-wrap" id="dca-chart-wrap">
        <svg id="dca-chart" role="img" aria-label="DCA Backtest Chart"></svg>
        <div class="dca-tip" id="dca-tip"></div>
      </div>
    </section>

    <section class="card kp-section" id="harmonic-mean">
      ${tx('h2', 's1h')}
      ${tx('p', 's1p1')}
      <div class="kp-formula">
        <small data-i18n="s1fLabel">${T('s1fLabel')}</small>
        <code data-i18n="s1fLine1">${T('s1fLine1')}</code>
        <span class="kp-formula-sub" data-i18n="s1fLine2">${T('s1fLine2')}</span>
      </div>
      ${tx('p', 's1p2')}
    </section>

    <section class="card kp-section" id="dca-vs-lumpsum">
      ${tx('h2', 's2h')}
      ${tx('p', 's2p1')}
      <div class="sp-table-hint" aria-hidden="true" data-shell-i18n="tableSwipeHint">↔ 좌우로 스크롤</div>
      <div class="kp-table-wrap"><table class="kp-table is-cols-4">
        <thead><tr><th data-i18n="thRegime">${T('thRegime')}</th><th data-i18n="thAdvantage">${T('thAdvantage')}</th><th class="is-desc-col" data-i18n="thMechanism">${T('thMechanism')}</th><th class="is-desc-col" data-i18n="thNote">${T('thNote')}</th></tr></thead>
        <tbody>${regimeRows}</tbody>
      </table></div>
    </section>

    <section class="card kp-section" id="cadence-compounding">
      ${tx('h2', 's3h')}
      ${tx('p', 's3p1')}
      ${tx('p', 's3p2')}
    </section>

    <section class="card kp-section" id="checkpoints">
      ${tx('h2', 's4h')}
      <div class="kp-cards">${checkCards}</div>
    </section>

    <section class="card kp-section" id="faq">
      ${tx('h2', 's5h')}
      <div class="faq-list" style="margin:0;">${faqs}</div>
    </section>

    <section class="card kp-section" id="related">
      ${tx('h2', 'relH')}
      <div class="kp-links">
        <a class="kp-link" href="/guides/dca-backtest-strategy/"><span><span class="kp-link-t" data-i18n="relGuide">${T('relGuide')}</span><span class="kp-link-d" data-i18n="relGuideD">${T('relGuideD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/guides/bitcoin-mdd-risk-rebalancing/"><span><span class="kp-link-t" data-i18n="relMddGuide">${T('relMddGuide')}</span><span class="kp-link-d" data-i18n="relMddGuideD">${T('relMddGuideD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/tools/sats/"><span><span class="kp-link-t" data-i18n="relSats">${T('relSats')}</span><span class="kp-link-d" data-i18n="relSatsD">${T('relSatsD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/tools/marketcap/"><span><span class="kp-link-t" data-i18n="relMcap">${T('relMcap')}</span><span class="kp-link-d" data-i18n="relMcapD">${T('relMcapD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/kimchi-premium/"><span><span class="kp-link-t" data-i18n="relKimp">${T('relKimp')}</span><span class="kp-link-d" data-i18n="relKimpD">${T('relKimpD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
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
        '6개월·1년·3년·5년 실제 역사적 BTC 시세 기반 적립식 매수(DCA) 백테스트',
        '주간·격주·월간 매수 주기 및 KRW·USD·JPY 통화별 수익률·CAGR·조화평균 매수가 산출',
        '일시불 거치식(Lump-Sum) 대비 수익률·보유 Sats 비교 및 누적 평가액 SVG 차트',
        '백테스트 결과 URL 공유 및 PNG 이미지 카드 다운로드 지원',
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

  const shareScript = fs.readFileSync(path.join(HERE, 'tools_share_client.js'), 'utf8');
  const clientTpl = fs.readFileSync(path.join(HERE, 'tool_dca_client.js'), 'utf8');
  const clientScript = shareScript + '\n' + clientTpl
    .replace('__DCA_DICT__', () => safeJsonForScript(DCA_DICT))
    .replace('__DCA_TITLES__', () => safeJsonForScript(DCA_TITLES));

  const html = renderShell({
    title,
    description,
    canonicalPath,
    robots: 'index, follow',
    jsonLdList,
    bodyHtml,
    clientScript,
    extraCss: TOOLS_SHARED_CSS + DCA_EXTRA_CSS,
  });

  const outDir = path.join(ROOT_DIR, 'tools', 'dca');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}
