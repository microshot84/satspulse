import fs from 'node:fs';
import path from 'node:path';
import { TOOLS_SHARED_CSS } from './tools_shared_css.mjs';
import { TOOLS_HUB_DICT, TOOLS_HUB_TITLES, TOOLS_HUB_DESC } from './tools_hub_content.mjs';

export function renderToolsHubPage({ renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR }) {
  const ko = TOOLS_HUB_DICT.ko;
  const canonicalPath = '/tools/';
  const url = `${SITE_URL}${canonicalPath}`;
  const title = TOOLS_HUB_TITLES.ko;
  const description = TOOLS_HUB_DESC.ko;

  const T = (k) => {
    if (ko[k] == null) throw new Error(`tools_hub missing ko key: ${k}`);
    return esc(ko[k]);
  };
  const tx = (tag, k, attrs = '') => `<${tag}${attrs ? ' ' + attrs : ''} data-i18n="${k}">${T(k)}</${tag}>`;

  const toolItems = [
    { n: 1, href: '/tools/sats/', pill: 'pill-orange' },
    { n: 2, href: '/tools/marketcap/', pill: 'pill-blue' },
    { n: 3, href: '/kimchi-premium/', pill: 'pill-green' },
    { n: 4, href: '/tools/dca/', pill: 'pill-purple' },
  ];

  const toolCardsHtml = toolItems.map(({ n, href, pill }) => `
      <a class="tl-hub-card" href="${href}">
        <div>
          <span class="pill ${pill}" data-i18n="t${n}Tag">${T(`t${n}Tag`)}</span>
          ${tx('h3', `t${n}Title`, 'class="kp-card-title" style="margin-top:10px;"')}
          ${tx('p', `t${n}Desc`, 'class="kp-card-desc" style="margin-bottom:10px;"')}
          <div class="tl-hub-use"><b data-i18n="t${n}UseLabel">${T(`t${n}UseLabel`)}</b>: <span data-i18n="t${n}Use">${T(`t${n}Use`)}</span></div>
        </div>
        <div class="tl-hub-foot">
          <span class="tl-open-btn" data-i18n="t${n}Btn">${T(`t${n}Btn`)}</span>
        </div>
      </a>`).join('');

  const stdCardsHtml = [1, 2, 3, 4].map((i) => `
      <div class="step-card ${['is-events', 'is-macro', 'is-watch', 'is-events'][i - 1]}">
        ${tx('h3', `std${i}T`, 'class="kp-card-title"')}
        ${tx('p', `std${i}D`, 'class="kp-card-desc" style="margin:0;"')}
      </div>`).join('');

  const bodyHtml = `
    <nav class="breadcrumb"><a href="/">SatsPulse</a><span>/</span><span data-i18n="crumb">${T('crumb')}</span></nav>
    <div class="card">
      <div class="kp-hero">
        <div>
          ${tx('h1', 'h1', 'style="margin:0 0 8px;"')}
          ${tx('p', 'sub', 'class="subtitle" style="margin:0;"')}
        </div>
      </div>
    </div>

    <section class="card kp-section" id="tool-list">
      ${tx('h2', 'secToolsH', 'style="margin:0 0 6px;"')}
      ${tx('p', 'secToolsSub', 'class="kp-desc" style="margin:0;"')}
      <div class="tl-hub-grid">${toolCardsHtml}</div>
    </section>

    <section class="card kp-section" id="standards">
      ${tx('h2', 'secStdH')}
      ${tx('p', 'secStdP1')}
      <div class="kp-cards">${stdCardsHtml}</div>
    </section>

    <section class="card kp-section" id="related">
      ${tx('h2', 'relH')}
      <div class="kp-links">
        <a class="kp-link" href="/guides/"><span><span class="kp-link-t" data-i18n="relGuides">${T('relGuides')}</span><span class="kp-link-d" data-i18n="relGuidesD">${T('relGuidesD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/"><span><span class="kp-link-t" data-i18n="relDash">${T('relDash')}</span><span class="kp-link-d" data-i18n="relDashD">${T('relDashD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/weekly/"><span><span class="kp-link-t" data-i18n="relWeekly">${T('relWeekly')}</span><span class="kp-link-d" data-i18n="relWeeklyD">${T('relWeeklyD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/briefings/"><span><span class="kp-link-t" data-i18n="relBriefings">${T('relBriefings')}</span><span class="kp-link-d" data-i18n="relBriefingsD">${T('relBriefingsD')}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
      </div>
    </section>

    <div class="kp-disc-box" role="note">
      ${tx('p', 'disc')}
    </div>
  `;

  const jsonLdList = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url,
      inLanguage: ['ko', 'en', 'ja', 'zh'],
      isPartOf: { '@type': 'WebSite', name: 'SatsPulse', url: `${SITE_URL}/` },
      publisher: { '@type': 'Organization', name: 'SatsPulse', url: `${SITE_URL}/` },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: 4,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: ko.t1Title, url: `${SITE_URL}/tools/sats/` },
          { '@type': 'ListItem', position: 2, name: ko.t2Title, url: `${SITE_URL}/tools/marketcap/` },
          { '@type': 'ListItem', position: 3, name: ko.t3Title, url: `${SITE_URL}/kimchi-premium/` },
          { '@type': 'ListItem', position: 4, name: ko.t4Title, url: `${SITE_URL}/tools/dca/` },
        ],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'SatsPulse', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: ko.crumb, item: url },
      ],
    },
  ];

  const clientScript = `
    const TH_DICT = ${safeJsonForScript(TOOLS_HUB_DICT)};
    const TH_TITLES = ${safeJsonForScript(TOOLS_HUB_TITLES)};
    function applyHubLang(lang) {
      if (!TH_DICT[lang]) lang = 'ko';
      curLang = lang;
      document.documentElement.lang = lang;
      safeSet('sp_lang', lang);
      syncShellNav(lang);
      const d = TH_DICT[lang] || TH_DICT.ko;
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const v = d[el.getAttribute('data-i18n')];
        if (v != null) el.textContent = v;
      });
      document.title = TH_TITLES[lang] || TH_TITLES.ko;
    }
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => applyHubLang(b.getAttribute('data-lang'))));
    applyHubLang(curLang);
  `;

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

  const outDir = path.join(ROOT_DIR, 'tools');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}
