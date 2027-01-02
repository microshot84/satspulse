import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS_SHARED_CSS } from './tools_shared_css.mjs';
import { MCAP_DICT, MCAP_TITLES, MCAP_DESC } from './tool_marketcap_content.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

export function renderToolMarketCapPage({ renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR }) {
  const ko = MCAP_DICT.ko;
  const canonicalPath = '/tools/marketcap/';
  const url = `${SITE_URL}${canonicalPath}`;
  const title = MCAP_TITLES.ko;
  const description = MCAP_DESC.ko;

  const T = (k) => {
    if (ko[k] == null) throw new Error(`tool_marketcap missing ko key: ${k}`);
    return esc(ko[k]);
  };
  const tx = (tag, k, attrs = '') => `<${tag}${attrs ? ' ' + attrs : ''} data-i18n="${k}">${T(k)}</${tag}>`;

  const assetRows = [0, 1, 2, 3, 4].map((i) => `<tr>
          <td style="font-weight:700;color:var(--text);" data-i18n="m${i}a">${T(`m${i}a`)}</td>
          <td class="mono" style="white-space:nowrap;" data-i18n="m${i}c">${T(`m${i}c`)}</td>
          <td data-i18n="m${i}r">${T(`m${i}r`)}</td>
          <td data-i18n="m${i}m">${T(`m${i}m`)}</td>
        </tr>`).join('');

  const riskCards = [1, 2, 3, 4].map((i) => `<div class="step-card ${['is-events', 'is-macro', 'is-watch', 'is-events'][i - 1]}">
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

      <div style="margin-top:16px;">
        <span style="display:block;font-size:12.5px;font-weight:700;color:var(--text-muted);" data-i18n="assetLabel">${T('assetLabel')}</span>
        <div class="tl-chips" id="mc-quick-assets" role="group" aria-label="Benchmark Assets"></div>
      </div>

      <div class="tl-input-grid is-cols-2">
        <div class="tl-field">
          <label for="mc-asset-select"><span data-i18n="allAssetLabel">${T('allAssetLabel')}</span></label>
          <select id="mc-asset-select"></select>
        </div>
        <div class="tl-field">
          <label for="mc-custom-t"><span data-i18n="customLabel">${T('customLabel')}</span></label>
          <input id="mc-custom-t" type="number" inputmode="decimal" min="0.1" step="0.1" value="9.10" />
        </div>
      </div>

      <div class="tl-slider-box">
        <div class="tl-slider-head">
          <label for="mc-slider" data-i18n="ratioLabel">${T('ratioLabel')}</label>
          <span class="tl-slider-val" id="mc-ratio-val">50%</span>
        </div>
        <input id="mc-slider" class="tl-range" type="range" min="10" max="150" step="5" value="50" />
        <div class="tl-chips" id="mc-ratio-chips" style="margin-top:10px;"></div>
      </div>

      <div class="kp-kpi-grid" aria-live="polite">
        <div class="kp-kpi is-main">
          <div>
            <small><span data-i18n="kTargetPrice">${T('kTargetPrice')}</span></small>
            <strong class="tabular" id="kpi-target-usd">$--</strong>
          </div>
          <span class="kp-kpi-sub" id="kpi-target-krw" style="font-size:18px;color:var(--btc-deep);font-weight:800;">₩--</span>
        </div>
        <div class="kp-kpi">
          <small><span data-i18n="kMult">${T('kMult')}</span></small>
          <strong class="tabular" id="kpi-mult">--x</strong>
          <span class="kp-kpi-sub" id="kpi-upside">--%</span>
        </div>
        <div class="kp-kpi">
          <small><span data-i18n="kTargetCap">${T('kTargetCap')}</span></small>
          <strong class="tabular" id="kpi-target-cap">$--T</strong>
        </div>
        <div class="kp-kpi">
          <small><span data-i18n="kLiveCap">${T('kLiveCap')}</span></small>
          <strong class="tabular" id="kpi-live-cap">$--T</strong>
          <span class="kp-kpi-sub" id="kpi-live-btc">$--</span>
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

      <div class="kp-live" id="mc-status">${T('statusFallback')}</div>
    </div>

    <section class="card kp-section" id="comparison">
      ${tx('h2', 'cmpH', 'style="margin:0 0 6px;"')}
      <div class="tl-cmp-wrap">
        <div class="tl-cmp-row">
          <div class="tl-cmp-head"><span data-i18n="cmpBtc">${T('cmpBtc')}</span><span class="tl-cmp-val" id="cmp-btc-val">$--T</span></div>
          <div class="tl-cmp-track"><div class="tl-cmp-fill is-btc" id="cmp-btc-bar" style="width:10%;"></div></div>
        </div>
        <div class="tl-cmp-row">
          <div class="tl-cmp-head"><span data-i18n="cmpTarget">${T('cmpTarget')}</span><span class="tl-cmp-val" id="cmp-target-val">$--T</span></div>
          <div class="tl-cmp-track"><div class="tl-cmp-fill is-target" id="cmp-target-bar" style="width:50%;"></div></div>
        </div>
        <div class="tl-cmp-row">
          <div class="tl-cmp-head"><span id="cmp-bench-name" data-i18n="cmpBench">${T('cmpBench')}</span><span class="tl-cmp-val" id="cmp-bench-val">$--T</span></div>
          <div class="tl-cmp-track"><div class="tl-cmp-fill is-bench" id="cmp-bench-bar" style="width:100%;"></div></div>
        </div>
      </div>
    </section>

    <section class="card kp-section" id="formula">
      ${tx('h2', 's1h')}
      ${tx('p', 's1p1')}
      <div class="kp-formula">
        <small data-i18n="s1fLabel">${T('s1fLabel')}</small>
        <code data-i18n="s1fLine1">${T('s1fLine1')}</code>
        <span class="kp-formula-sub" data-i18n="s1fLine2">${T('s1fLine2')}</span>
      </div>
      ${tx('p', 's1p2')}
    </section>

    <section class="card kp-section" id="asset-table">
      ${tx('h2', 's2h')}
      ${tx('p', 's2p1')}
      <div class="sp-table-hint" aria-hidden="true" data-shell-i18n="tableSwipeHint">↔ 좌우로 스크롤</div>
      <div class="kp-table-wrap"><table class="kp-table is-cols-4">
        <thead><tr><th data-i18n="thAsset">${T('thAsset')}</th><th data-i18n="thCap">${T('thCap')}</th><th data-i18n="thRole">${T('thRole')}</th><th data-i18n="thMeaning">${T('thMeaning')}</th></tr></thead>
        <tbody>${assetRows}</tbody>
      </table></div>
    </section>

    <section class="card kp-section" id="supply-float">
      ${tx('h2', 's3h')}
      ${tx('p', 's3p1')}
      ${tx('p', 's3p2')}
    </section>

    <section class="card kp-section" id="pitfalls">
      ${tx('h2', 's4h')}
      <div class="kp-cards">${riskCards}</div>
    </section>

    <section class="card kp-section" id="faq">
      ${tx('h2', 's5h')}
      <div class="faq-list" style="margin:0;">${faqs}</div>
    </section>

    <section class="card kp-section" id="related">
      ${tx('h2', 'relH')}
      <div class="kp-links">
        <a class="kp-link" href="/guides/bitcoin-marketcap-valuation/"><span><span class="kp-link-t" data-i18n="relGuide">${T('relGuide')}</span><span class="kp-link-d" data-i18n="relGuideD">${T('relGuideD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/guides/macro-liquidity-m2-dxy-bitcoin/"><span><span class="kp-link-t" data-i18n="relMacroGuide">${T('relMacroGuide')}</span><span class="kp-link-d" data-i18n="relMacroGuideD">${T('relMacroGuideD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/#marketcap"><span><span class="kp-link-t" data-i18n="relRank">${T('relRank')}</span><span class="kp-link-d" data-i18n="relRankD">${T('relRankD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/tools/"><span><span class="kp-link-t" data-i18n="relHub">${T('relHub')}</span><span class="kp-link-d" data-i18n="relHubD">${T('relHubD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/tools/sats/"><span><span class="kp-link-t" data-i18n="relSats">${T('relSats')}</span><span class="kp-link-d" data-i18n="relSatsD">${T('relSatsD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/kimchi-premium/"><span><span class="kp-link-t" data-i18n="relKimp">${T('relKimp')}</span><span class="kp-link-d" data-i18n="relKimpD">${T('relKimpD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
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
        '금·은·빅테크·글로벌 주식·채권 대비 비트코인 목표 시가총액 및 환산 단가 시뮬레이션',
        '10%~150% 목표 비율 슬라이더 및 커스텀 시가총액(조 달러) 직접 입력',
        '실시간 유통량 기반 BTC 목표 배수(x)·상승 여력(%) 및 KRW/USD 동시 환산',
        '시뮬레이션 결과 링크 공유 및 PNG 비교 카드 저장 지원',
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
  const clientTpl = fs.readFileSync(path.join(HERE, 'tool_marketcap_client.js'), 'utf8');
  const clientScript = shareScript + '\n' + clientTpl
    .replace('__MCAP_DICT__', () => safeJsonForScript(MCAP_DICT))
    .replace('__MCAP_TITLES__', () => safeJsonForScript(MCAP_TITLES));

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

  const outDir = path.join(ROOT_DIR, 'tools', 'marketcap');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}
