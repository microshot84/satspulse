import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS_SHARED_CSS } from './tools_shared_css.mjs';
import { SATS_DICT, SATS_TITLES, SATS_DESC } from './tool_sats_content.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

export function renderToolSatsPage({ renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR }) {
  const ko = SATS_DICT.ko;
  const canonicalPath = '/tools/sats/';
  const url = `${SITE_URL}${canonicalPath}`;
  const title = SATS_TITLES.ko;
  const description = SATS_DESC.ko;

  const T = (k) => {
    if (ko[k] == null) throw new Error(`tool_sats missing ko key: ${k}`);
    return esc(ko[k]);
  };
  const tx = (tag, k, attrs = '') => `<${tag}${attrs ? ' ' + attrs : ''} data-i18n="${k}">${T(k)}</${tag}>`;

  const tableRows = [0, 1, 2, 3, 4, 5].map((i) => `<tr>
          <td class="mono" style="white-space:nowrap;" data-i18n="r${i}b">${T(`r${i}b`)}</td>
          <td class="mono" style="white-space:nowrap;" data-i18n="r${i}s">${T(`r${i}s`)}</td>
          <td data-i18n="r${i}n">${T(`r${i}n`)}</td>
          <td data-i18n="r${i}d">${T(`r${i}d`)}</td>
        </tr>`).join('');

  const feeCards = [1, 2, 3, 4].map((i) => `<div class="step-card ${['is-events', 'is-macro', 'is-watch', 'is-events'][i - 1]}">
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
        <span class="pill pill-orange" id="sats-rate-badge">₩1,000 ≈ -- Sats</span>
      </div>

      <div class="tl-chips" id="sats-presets" aria-label="Quick Amount Presets"></div>

      <div class="tl-input-grid">
        <div class="tl-field">
          <label for="in-fiat"><span data-i18n="lblFiat">${T('lblFiat')}</span><span id="lbl-fiat-cur">KRW</span></label>
          <input id="in-fiat" type="number" inputmode="decimal" min="0" step="any" value="100000" />
        </div>
        <div class="tl-field">
          <label for="in-sats"><span data-i18n="lblSats">${T('lblSats')}</span><span>Sats</span></label>
          <input id="in-sats" type="number" inputmode="numeric" min="0" step="1" />
        </div>
        <div class="tl-field">
          <label for="in-btc"><span data-i18n="lblBtc">${T('lblBtc')}</span><span>BTC</span></label>
          <input id="in-btc" type="number" inputmode="decimal" min="0" step="0.00000001" />
        </div>
      </div>

      <div class="kp-kpi-grid" aria-live="polite">
        <div class="kp-kpi is-main">
          <div>
            <small><span data-i18n="kSats">${T('kSats')}</span></small>
            <strong class="tabular" id="kpi-sats">-- Sats</strong>
          </div>
          <span class="kp-kpi-sub" id="kpi-btc">0.00000000 BTC</span>
        </div>
        <div class="kp-kpi is-half">
          <small><span data-i18n="kPerSat">${T('kPerSat')}</span></small>
          <strong class="tabular" id="kpi-persat">--</strong>
        </div>
        <div class="kp-kpi is-half">
          <small><span data-i18n="kSpot">${T('kSpot')}</span></small>
          <strong class="tabular" id="kpi-spot">--</strong>
          <span class="kp-kpi-sub" id="kpi-spot-sub">USD $--</span>
        </div>
      </div>

      <div class="tl-ms-grid">
        <div class="tl-ms-card">
          <div class="tl-ms-head">
            <span data-i18n="ms1Title">${T('ms1Title')}</span>
            <span class="tl-ms-pct" id="ms1-pct">0.00%</span>
          </div>
          <div class="tl-bar-track"><div class="tl-bar-fill" id="ms1-bar"></div></div>
          <div class="tl-ms-meta">
            <span id="ms1-rem">--</span>
            <span id="ms1-cost">--</span>
          </div>
        </div>
        <div class="tl-ms-card">
          <div class="tl-ms-head">
            <span data-i18n="ms2Title">${T('ms2Title')}</span>
            <span class="tl-ms-pct" id="ms2-pct">0.00%</span>
          </div>
          <div class="tl-bar-track"><div class="tl-bar-fill is-blue" id="ms2-bar"></div></div>
          <div class="tl-ms-meta">
            <span id="ms2-rem">--</span>
            <span id="ms2-cost">--</span>
          </div>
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

      <div class="kp-live" id="sats-status">${T('statusFallback')}</div>
    </div>

    <section class="card kp-section" id="everyday">
      ${tx('h2', 'evH', 'style="margin:0 0 6px;"')}
      ${tx('p', 'evSub', 'class="kp-desc" style="margin:0;"')}
      <div class="tl-everyday-grid" id="sats-everyday"></div>
    </section>

    <section class="card kp-section" id="definition">
      ${tx('h2', 's1h')}
      ${tx('p', 's1p1')}
      <div class="kp-formula">
        <small data-i18n="s1fLabel">${T('s1fLabel')}</small>
        <code data-i18n="s1fLine1">${T('s1fLine1')}</code>
        <span class="kp-formula-sub" data-i18n="s1fLine2">${T('s1fLine2')}</span>
      </div>
      ${tx('p', 's1p2')}
    </section>

    <section class="card kp-section" id="unit-table">
      ${tx('h2', 's2h')}
      ${tx('p', 's2p1')}
      <div class="sp-table-hint" aria-hidden="true" data-shell-i18n="tableSwipeHint">↔ 좌우로 스크롤</div>
      <div class="kp-table-wrap"><table class="kp-table is-cols-4">
        <thead><tr><th data-i18n="thBtc">${T('thBtc')}</th><th data-i18n="thSats">${T('thSats')}</th><th data-i18n="thName">${T('thName')}</th><th data-i18n="thNote">${T('thNote')}</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table></div>
    </section>

    <section class="card kp-section" id="unit-bias">
      ${tx('h2', 's3h')}
      ${tx('p', 's3p1')}
      ${tx('p', 's3p2')}
    </section>

    <section class="card kp-section" id="onchain-fees">
      ${tx('h2', 's4h')}
      <div class="kp-cards">${feeCards}</div>
    </section>

    <section class="card kp-section" id="faq">
      ${tx('h2', 's5h')}
      <div class="faq-list" style="margin:0;">${faqs}</div>
    </section>

    <section class="card kp-section" id="related">
      ${tx('h2', 'relH')}
      <div class="kp-links">
        <a class="kp-link" href="/guides/satoshi-unit-guide/"><span><span class="kp-link-t" data-i18n="relGuide">${T('relGuide')}</span><span class="kp-link-d" data-i18n="relGuideD">${T('relGuideD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/guides/bitcoin-mempool-utxo-fees/"><span><span class="kp-link-t" data-i18n="relUtxoGuide">${T('relUtxoGuide')}</span><span class="kp-link-d" data-i18n="relUtxoGuideD">${T('relUtxoGuideD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/guides/bitcoin-self-custody-guide/"><span><span class="kp-link-t" data-i18n="relCustodyGuide">${T('relCustodyGuide')}</span><span class="kp-link-d" data-i18n="relCustodyGuideD">${T('relCustodyGuideD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/tools/marketcap/"><span><span class="kp-link-t" data-i18n="relMcap">${T('relMcap')}</span><span class="kp-link-d" data-i18n="relMcapD">${T('relMcapD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/kimchi-premium/"><span><span class="kp-link-t" data-i18n="relKimp">${T('relKimp')}</span><span class="kp-link-d" data-i18n="relKimpD">${T('relKimpD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/tools/dca/"><span><span class="kp-link-t" data-i18n="relDca">${T('relDca')}</span><span class="kp-link-d" data-i18n="relDcaD">${T('relDcaD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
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
        'KRW·USD·JPY 법정화폐와 사토시(Sats)·BTC 실시간 양방향 환산',
        '1M Sats(0.01 BTC) 및 0.1 BTC 마일스톤 달성률 진행 바 계산',
        '일상 소비 품목 기준 사토시(Sats) 가격 비교 및 원클릭 프리셋',
        '계산 결과 공유 링크 및 PNG 리포트 카드 저장 지원',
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
  const clientTpl = fs.readFileSync(path.join(HERE, 'tool_sats_client.js'), 'utf8');
  const clientScript = shareScript + '\n' + clientTpl
    .replace('__SATS_DICT__', () => safeJsonForScript(SATS_DICT))
    .replace('__SATS_TITLES__', () => safeJsonForScript(SATS_TITLES));

  const html = renderShell({
    title,
    description,
    canonicalPath,
    robots: 'index, follow',
    jsonLdList,
    bodyHtml,
    clientScript,
    extraCss: TOOLS_SHARED_CSS,
  });

  const outDir = path.join(ROOT_DIR, 'tools', 'sats');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}
