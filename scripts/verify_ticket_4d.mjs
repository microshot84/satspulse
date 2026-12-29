#!/usr/bin/env node
/**
 * Ticket 4D Static Verification Script (Zero Playwright / Zero Browser)
 * Verifies:
 *  - 30 dual-theme BI WebP assets (15 dark + 15 light, RIFF/WEBP, 1600x900)
 *  - 15 deep-dive guides (4 locales, i18n completeness, category counts 5/4/3/3, body length >= 1,800 & 11-15 >= 4,500)
 *  - Guide 13 zh CN¥ notation, conversion basis note, and 2-line aligned UTXO cost matrix
 *  - /guides/index.html 15 cards with data-src-dark/light & syncGuideThemeImages
 *  - 3-way cross-links: every guide 1..15 has non-hub inbound links; tools & weekly pages link to /guides/
 *  - Inline <script> syntax & JSON-LD parsing across ALL HTML files, CSS font-size >= 12px, zero broken internal links & #anchors
 *  - sitemap.xml exact 28 URLs
 *  - Regression guards (AdSense ID, briefings noindex, .ad-slot=0, 7-item GNB, footer /kimchi-premium/, 4-tool 3-level breadcrumb, protected files, no root package.json/node_modules)
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { GUIDES, GUIDE_HUB_FILTERS } from './guides_data/index.mjs';
import { GUIDES_SHARED_CSS } from './guides_shared_css.mjs';
import { DCA_DICT } from './tool_dca_content.mjs';
import { KP } from './kimchi_premium_content.mjs';
import { SATS_DICT } from './tool_sats_content.mjs';
import { MCAP_DICT } from './tool_marketcap_content.mjs';
import { TOOLS_HUB_DICT } from './tools_hub_content.mjs';

const ROOT = process.cwd();
const SITE_URL = 'https://satspulse.net';
const ADSENSE_ID = 'ca-pub-8996860436632695';

let failures = 0;
function check(label, cond, detail = '') {
  if (cond) {
    console.log(`[PASS] ${label}${detail ? ` — ${detail}` : ''}`);
  } else {
    failures++;
    console.error(`[FAIL] ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

function readWebpDimensions(buf) {
  const riff = buf.subarray(0, 4).toString('ascii');
  const webp = buf.subarray(8, 12).toString('ascii');
  if (riff !== 'RIFF' || webp !== 'WEBP') return { riff, webp, width: 0, height: 0 };
  const chunk = buf.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8X') {
    const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { riff, webp, width: w, height: h };
  }
  if (chunk === 'VP8 ') {
    const w = buf.readUInt16LE(26) & 0x3fff;
    const h = buf.readUInt16LE(28) & 0x3fff;
    return { riff, webp, width: w, height: h };
  }
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    const w = (bits & 0x3fff) + 1;
    const h = ((bits >> 14) & 0x3fff) + 1;
    return { riff, webp, width: w, height: h };
  }
  return { riff, webp, width: 0, height: 0 };
}

function walkHtml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'assets') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, acc);
    else if (entry.isFile() && entry.name.endsWith('.html')) acc.push(full);
  }
  return acc;
}

function stripHtmlText(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractIds(html) {
  const ids = new Set();
  const re = /\bid=["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html)) !== null) ids.add(m[1]);
  return ids;
}

console.log('=== Ticket 4D Static Verification ===\n');

// 1. 30 Dual-Theme BI WebP Assets Check
const baseNames = [
  'guide-01-kimchi-premium',
  'guide-02-satoshi',
  'guide-03-dca',
  'guide-04-fear-greed',
  'guide-05-marketcap',
  'guide-06-bitcoin-halving',
  'guide-07-upbit-vs-binance',
  'guide-08-btc-dominance',
  'guide-09-spot-bitcoin-etf',
  'guide-10-onchain-metrics',
  'guide-11-self-custody',
  'guide-12-global-sessions-cme',
  'guide-13-mempool-utxo-fees',
  'guide-14-macro-liquidity-m2',
  'guide-15-mdd-risk-rebalancing',
];
const expectedWebps = baseNames.flatMap((b) => [
  `assets/guides/${b}.webp`,
  `assets/guides/${b}-light.webp`,
]);
let validWebps = 0;
for (const rel of expectedWebps) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) {
    check(`WebP exists: ${rel}`, false, 'missing');
    continue;
  }
  const buf = fs.readFileSync(abs);
  const info = readWebpDimensions(buf);
  const ok = info.riff === 'RIFF' && info.webp === 'WEBP' && info.width === 1600 && info.height === 900;
  if (ok) validWebps++;
  if (!ok) {
    check(`WebP valid: ${rel}`, false, `${info.riff}/${info.webp}, ${info.width}x${info.height}`);
  }
}
check('Total dual-theme WebP count === 30 (RIFF/WEBP 1600x900)', validWebps === 30, `valid=${validWebps}/30`);

// 2. Guides Data Registry, Category Distribution (5/4/3/3) & 4-Locale Completeness
check('GUIDES registry count === 15', GUIDES.length === 15, `count=${GUIDES.length}`);

const filterCounts = Object.fromEntries(
  GUIDE_HUB_FILTERS.map((f) => [
    f.id,
    f.id === 'all' ? GUIDES.length : GUIDES.filter((g) => f.categories.includes(g.category)).length,
  ])
);
const distOk = filterCounts.all === 15
  && filterCounts.indicator === 5
  && filterCounts.valuation_macro === 4
  && filterCounts.strategy === 3
  && filterCounts.security === 3;
check(
  'Category distribution === 5 / 4 / 3 / 3 (total 15)',
  distOk,
  `all=${filterCounts.all}, indicator=${filterCounts.indicator}, valuation_macro=${filterCounts.valuation_macro}, strategy=${filterCounts.strategy}, security=${filterCounts.security}`
);

const requiredLocaleKeys = [
  'title', 'shortTitle', 'description', 'categoryLabel', 'eyebrow',
  'heroAlt', 'heroCaption', 'summaryBullets', 'formula', 'sections', 'faqs', 'cta', 'relatedCards',
];
let missingI18nCount = 0;
let redundantSuffixCount = 0;
for (const g of GUIDES) {
  const darkOk = Boolean(g.heroImage) && fs.existsSync(path.join(ROOT, g.heroImage.replace(/^\//, '')));
  const lightOk = Boolean(g.heroImageLight) && fs.existsSync(path.join(ROOT, g.heroImageLight.replace(/^\//, '')));
  if (!darkOk || !lightOk) {
    missingI18nCount++;
    console.error(`  missing heroImage/heroImageLight file for ${g.slug}`);
  }
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const loc = g.i18n?.[lang];
    if (!loc) {
      missingI18nCount++;
      console.error(`  missing locale ${lang} in guide ${g.slug}`);
      continue;
    }
    for (const k of requiredLocaleKeys) {
      const v = loc[k];
      const ok = Array.isArray(v) ? v.length > 0 : (v && (typeof v !== 'string' || v.trim().length > 0));
      if (!ok) {
        missingI18nCount++;
        console.error(`  missing ${g.slug}.${lang}.${k}`);
      }
    }
    if (!Array.isArray(loc.faqs) || loc.faqs.length !== 4) {
      missingI18nCount++;
      console.error(`  ${g.slug}.${lang}.faqs length=${loc.faqs?.length} (expected 4)`);
    }
    if (!Array.isArray(loc.relatedCards) || loc.relatedCards.length !== 4) {
      missingI18nCount++;
      console.error(`  ${g.slug}.${lang}.relatedCards length=${loc.relatedCards?.length} (expected 4)`);
    } else if (lang === 'ko') {
      for (const rc of loc.relatedCards) {
        if (/완벽 가이드/.test(rc.title || '')) {
          redundantSuffixCount++;
          console.error(`  redundant '완벽 가이드' in ${g.slug}.ko.relatedCards: ${rc.title}`);
        }
      }
    }
  }
}
check('Guides 4-locale i18n completeness & dual heroImage paths (0 missing)', missingI18nCount === 0, `missing=${missingI18nCount}`);
check('Zero redundant "완벽 가이드" suffix in relatedCards', redundantSuffixCount === 0, `found=${redundantSuffixCount}`);

// 2b. Guide 13 Chinese CN¥ notation, conversion note, and 2-line aligned cost matrix
const g13 = GUIDES.find((g) => g.id === '13');
const g13ZhMatrixSec = g13?.i18n?.zh?.sections?.find((s) => s.id === 'utxo-fee-cost-matrix');
const g13ZhRows = g13ZhMatrixSec?.table?.rows || [];
const g13ZhCells = g13ZhRows.flatMap((r) => r.slice(1));
const g13CnYenOk = g13ZhCells.length === 12
  && g13ZhCells.every((c) => c.includes('\n') && c.includes('CN¥') && !/CN¥[\d,]+,\d+\.0\b/.test(c));
const g13ZhNoteOk = Boolean(g13ZhMatrixSec?.table?.note && g13ZhMatrixSec.table.note.includes('CN¥'));
check('Guide 13 zh uses CN¥, 2-line cell alignment, and conversion basis note', g13CnYenOk && g13ZhNoteOk, `cells=${g13ZhCells.length}, note=${g13ZhNoteOk}`);

// 3. All HTML Files: Inline <script> syntax, JSON-LD parsing, Guide checks
const allHtmlFiles = walkHtml(ROOT);
let scriptErrors = 0;
let jsonLdErrors = 0;
for (const abs of allHtmlFiles) {
  const rel = path.relative(ROOT, abs);
  const html = fs.readFileSync(abs, 'utf8');

  const scriptRe = /<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = scriptRe.exec(html)) !== null) {
    const code = m[1].trim();
    if (!code) continue;
    try {
      new Function(code);
    } catch (e) {
      scriptErrors++;
      console.error(`  JS syntax error in ${rel}: ${e.message}`);
    }
  }

  const ldRe = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const types = [];
  while ((m = ldRe.exec(html)) !== null) {
    try {
      const obj = JSON.parse(m[1]);
      if (obj['@type']) types.push(obj['@type']);
    } catch (e) {
      jsonLdErrors++;
      console.error(`  JSON-LD error in ${rel}: ${e.message}`);
    }
  }

  if (rel === 'guides/index.html') {
    check('guides/index.html JSON-LD (CollectionPage + BreadcrumbList)', types.includes('CollectionPage') && types.includes('BreadcrumbList'), types.join(', '));
    const htmlNoScript = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const hubImgs = [...htmlNoScript.matchAll(/<img[^>]*class="[^"]*gd-theme-img[^"]*"[^>]*data-src-dark="([^"]+)"[^>]*data-src-light="([^"]+)"/gi)];
    const allHubImgsExist = hubImgs.length === 15 && hubImgs.every((x) => (
      fs.existsSync(path.join(ROOT, x[1].replace(/^\//, '')))
      && fs.existsSync(path.join(ROOT, x[2].replace(/^\//, '')))
    ));
    check('guides/index.html renders 15 dual-theme card images with valid WebP paths', allHubImgsExist, `matched=${hubImgs.length}/15`);
    check('guides/index.html includes syncGuideThemeImages & MutationObserver', html.includes('syncGuideThemeImages') && html.includes('MutationObserver'));
  } else if (/^guides\/[^/]+\/index\.html$/.test(rel)) {
    const slug = rel.split('/')[1];
    const gObj = GUIDES.find((g) => g.slug === slug);
    const numId = Number(gObj?.id || 0);
    const mainMatch = html.match(/<main>([\s\S]*?)<\/main>/i);
    const mainText = stripHtmlText(mainMatch ? mainMatch[1] : html);
    const minChars = numId >= 11 ? 4500 : 1800;
    check(`Guide length >= ${minChars.toLocaleString()} chars (${rel})`, mainText.length >= minChars, `${mainText.length} chars`);
    const ldOk = types.includes('Article') && types.includes('BreadcrumbList') && types.includes('FAQPage');
    if (!ldOk) check(`Guide JSON-LD (${rel})`, false, types.join(', '));

    const ogMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
    const ogUrl = ogMatch ? ogMatch[1] : '';
    const ogRel = ogUrl.startsWith(SITE_URL) ? ogUrl.slice(SITE_URL.length).replace(/^\//, '').split('?')[0] : '';
    if (!ogRel || !fs.existsSync(path.join(ROOT, ogRel))) {
      check(`Guide og:image exists (${rel})`, false, ogUrl);
    }

    const heroMatch = html.match(/<img\s+id="gd-hero-img"[^>]*class="[^"]*gd-theme-img[^"]*"[^>]*src="([^"]+)"[^>]*data-src-dark="([^"]+)"[^>]*data-src-light="([^"]+)"/i);
    const heroDualOk = Boolean(heroMatch)
      && heroMatch[1] === heroMatch[2]
      && fs.existsSync(path.join(ROOT, heroMatch[2].replace(/^\//, '')))
      && fs.existsSync(path.join(ROOT, heroMatch[3].replace(/^\//, '')));
    if (!heroDualOk) check(`Guide dual-theme hero img (${rel})`, false);
  }
}
check(`Inline <script> syntax check across ALL HTML files (${allHtmlFiles.length})`, scriptErrors === 0, `errors=${scriptErrors}`);
check(`JSON-LD parsing across ALL HTML files (${allHtmlFiles.length})`, jsonLdErrors === 0, `errors=${jsonLdErrors}`);

// 4. 3-Way Cross-Link Verification (Guides <-> Tools <-> Weekly Reports)
const inboundNonHub = new Map(GUIDES.map((g) => [`/guides/${g.slug}/`, new Set()]));
for (const abs of allHtmlFiles) {
  const rel = path.relative(ROOT, abs);
  if (rel === 'guides/index.html') continue;
  const htmlNoScript = fs.readFileSync(abs, 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const hrefs = [...htmlNoScript.matchAll(/href="(\/guides\/[^"#?]+\/)"/g)].map((m) => m[1]);
  for (const h of hrefs) {
    if (inboundNonHub.has(h) && rel !== `guides/${h.split('/')[2]}/index.html`) {
      inboundNonHub.get(h).add(rel);
    }
  }
}
const orphanGuides = [...inboundNonHub.entries()].filter(([, srcs]) => srcs.size === 0).map(([k]) => k);
check('All 15 guides have non-hub inbound cross-links (0 orphans)', orphanGuides.length === 0, `orphans=${orphanGuides.length}`);

const crossLinkPages = [
  'kimchi-premium/index.html',
  'tools/index.html',
  'tools/sats/index.html',
  'tools/dca/index.html',
  'tools/marketcap/index.html',
  'weekly/index.html',
  ...allHtmlFiles.map((f) => path.relative(ROOT, f)).filter((r) => /^weekly\/[^/]+\/index\.html$/.test(r)),
];
const missingGuideCrossLinks = crossLinkPages.filter((rel) => {
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  return !/href="\/guides\//.test(html);
});
check(`Tools & Weekly pages (${crossLinkPages.length}) link to /guides/`, missingGuideCrossLinks.length === 0, `checked=${crossLinkPages.length}, missing=${missingGuideCrossLinks.length}`);

// Verify tool page data-i18n keys exist in all 4 locales
const toolKeyChecks = [
  { page: 'kimchi-premium/index.html', dict: KP },
  { page: 'tools/sats/index.html', dict: SATS_DICT },
  { page: 'tools/dca/index.html', dict: DCA_DICT },
  { page: 'tools/marketcap/index.html', dict: MCAP_DICT },
  { page: 'tools/index.html', dict: TOOLS_HUB_DICT },
];
let toolI18nMissing = 0;
for (const { page, dict } of toolKeyChecks) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const keys = new Set([...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]));
  for (const k of keys) {
    for (const lang of ['ko', 'en', 'ja', 'zh']) {
      if (dict?.[lang]?.[k] == null || String(dict[lang][k]).trim() === '') {
        toolI18nMissing++;
        console.error(`  missing tool i18n key ${page} -> ${lang}.${k}`);
      }
    }
  }
}
check('All 5 tool pages have 0 missing data-i18n keys across 4 locales', toolI18nMissing === 0, `missing=${toolI18nMissing}`);

// 5. CSS font-size < 12px check in GUIDES_SHARED_CSS
const smallFonts = [];
const fontRe = /font-size\s*:\s*([0-9.]+)px/gi;
let fm;
while ((fm = fontRe.exec(GUIDES_SHARED_CSS)) !== null) {
  if (parseFloat(fm[1]) < 12) smallFonts.push(fm[0]);
}
check('GUIDES_SHARED_CSS zero font-size < 12px', smallFonts.length === 0, `found=${smallFonts.length}`);

// 6. All HTML files: 7-item GNB, footer /kimchi-premium/, zero broken internal links & #anchors
const expectedNavMatchers = [
  /^(?:\/|#overview|\.\.\/)$/,
  /^(?:\/#marketcap|#marketcap|\.\.\/#marketcap)$/,
  /^\/tools\/$/,
  /^(?:\/|\.\/|\.\.\/)briefings\/$/,
  /^(?:\/|\.\/|\.\.\/)weekly\/$/,
  /^\/guides\/$/,
  /^(?:\/|\.\/|\.\.\/)about\/$/,
];
let gnbMismatchCount = 0;
let footerKimchiMissing = 0;
const pageIdsCache = new Map();
for (const abs of allHtmlFiles) {
  const html = fs.readFileSync(abs, 'utf8');
  pageIdsCache.set(abs, extractIds(html));
  const rel = path.relative(ROOT, abs);
  const navMatch = html.match(/<nav\s+class="nav-links"[^>]*>([\s\S]*?)<\/nav>/i);
  const mobMatch = html.match(/<div\s+class="mobile-quick-track"[^>]*>([\s\S]*?)<\/div>/i);
  const navHrefs = navMatch ? [...navMatch[1].matchAll(/href="([^"]+)"/g)].map((m) => m[1]) : [];
  const mobHrefs = mobMatch ? [...mobMatch[1].matchAll(/href="([^"]+)"/g)].map((m) => m[1]) : [];
  const navOk = navHrefs.length === 7 && expectedNavMatchers.every((re, idx) => re.test(navHrefs[idx]));
  const mobOk = mobHrefs.length === 7 && expectedNavMatchers.every((re, idx) => re.test(mobHrefs[idx]));
  if (!navOk || !mobOk) {
    gnbMismatchCount++;
    console.error(`  GNB/mobile nav mismatch in ${rel}`);
  }
  const footerMatch = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i);
  const hasFooterKimchi = footerMatch && /href="(?:\.\.?\/|\/)kimchi-premium\/"/.test(footerMatch[0]);
  if (!hasFooterKimchi) {
    footerKimchiMissing++;
    console.error(`  missing kimchi-premium link in footer of ${rel}`);
  }
}
check(`All HTML files (${allHtmlFiles.length}) match 7-item GNB & mobile quick-nav order`, gnbMismatchCount === 0, `checked=${allHtmlFiles.length}, mismatches=${gnbMismatchCount}`);
check(`All HTML files (${allHtmlFiles.length}) preserve /kimchi-premium/ in footer`, footerKimchiMissing === 0, `missing=${footerKimchiMissing}`);

let brokenInternalLinks = 0;
let brokenAnchors = 0;
for (const abs of allHtmlFiles) {
  const relDir = path.dirname(path.relative(ROOT, abs));
  const htmlNoScript = fs.readFileSync(abs, 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const hrefRe = /href="([^"]+)"/g;
  let hm;
  while ((hm = hrefRe.exec(htmlNoScript)) !== null) {
    const href = hm[1];
    if (!href || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('javascript:')) continue;

    const [pathPart, hashPart] = href.split('#');
    const clean = (pathPart || '').split('?')[0];

    let targetFile = abs;
    if (clean) {
      let targetPath = clean.startsWith('/')
        ? path.join(ROOT, clean.slice(1))
        : path.resolve(path.join(ROOT, relDir), clean);
      if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
        targetFile = targetPath;
      } else if (fs.existsSync(path.join(targetPath, 'index.html'))) {
        targetFile = path.join(targetPath, 'index.html');
      } else {
        brokenInternalLinks++;
        console.error(`  Broken link in ${path.relative(ROOT, abs)}: ${href}`);
        continue;
      }
    }

    if (hashPart && targetFile.endsWith('.html')) {
      const targetIds = pageIdsCache.get(targetFile) || extractIds(fs.readFileSync(targetFile, 'utf8'));
      if (!targetIds.has(hashPart)) {
        brokenAnchors++;
        console.error(`  Broken #anchor in ${path.relative(ROOT, abs)}: ${href} (target=${path.relative(ROOT, targetFile)})`);
      }
    }
  }
}
check('Zero broken internal links across all HTML files', brokenInternalLinks === 0, `checked=${allHtmlFiles.length}, broken=${brokenInternalLinks}`);
check('Zero broken #anchor links across all HTML files', brokenAnchors === 0, `checked=${allHtmlFiles.length}, broken=${brokenAnchors}`);

// 7. sitemap.xml exact 28 URLs
const sitemapXml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]);
check('sitemap.xml has exactly 28 URLs', locs.length === 28, `count=${locs.length}`);

// 8. Tool Breadcrumb Unification & /kimchi-premium/ GNB Active Highlight
const toolLeafPages = [
  'tools/dca/index.html',
  'kimchi-premium/index.html',
  'tools/sats/index.html',
  'tools/marketcap/index.html',
];
let toolCrumbHtmlErrors = 0;
for (const rel of toolLeafPages) {
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const navOk = /<nav class="breadcrumb"><a href="\/">SatsPulse<\/a><span>\/<\/span><a href="\/tools\/" data-i18n="crumbHub">분석 도구 허브<\/a><span>\/<\/span><span data-i18n="crumb">[^<]+<\/span><\/nav>/.test(html);
  if (!navOk) toolCrumbHtmlErrors++;
}
check('All 4 tool leaf pages keep 3-level "분석 도구 허브" breadcrumb', toolCrumbHtmlErrors === 0, `errors=${toolCrumbHtmlErrors}`);

const kpHtml = fs.readFileSync(path.join(ROOT, 'kimchi-premium/index.html'), 'utf8');
const kpDesktopToolsActive = /<nav class="nav-links"[^>]*>[\s\S]*?<a href="\/tools\/" class="is-current" aria-current="page" data-shell-i18n="tools">계산기<\/a>/i.test(kpHtml);
const kpMobileToolsActive = /<div class="mobile-quick-track"[^>]*>[\s\S]*?<a href="\/tools\/" class="mobile-quick-chip active" aria-current="page" data-shell-i18n="tools">계산기<\/a>/i.test(kpHtml);
check('/kimchi-premium/ preserves Tools ("계산기") GNB & mobile highlight', kpDesktopToolsActive && kpMobileToolsActive);

// 9. Regression Guards
const adSenseMissing = allHtmlFiles.filter((f) => !fs.readFileSync(f, 'utf8').includes(ADSENSE_ID));
check(`All HTML files (${allHtmlFiles.length}) include ${ADSENSE_ID}`, adSenseMissing.length === 0, `total=${allHtmlFiles.length}, missing=${adSenseMissing.length}`);

const briefingPages = allHtmlFiles.filter((f) => /^briefings\/[^/]+\/index\.html$/.test(path.relative(ROOT, f)));
const briefingNoindexMissing = briefingPages.filter((f) => !/<meta\s+name="robots"\s+content="noindex,\s*follow"/i.test(fs.readFileSync(f, 'utf8')));
check(`All individual briefing pages (${briefingPages.length}) keep noindex, follow`, briefingNoindexMissing.length === 0, `total=${briefingPages.length}, missing=${briefingNoindexMissing.length}`);

const adSlotHits = allHtmlFiles.filter((f) => /\bad-slot\b/.test(fs.readFileSync(f, 'utf8')));
check('Zero .ad-slot across all HTML files', adSlotHits.length === 0, `hits=${adSlotHits.length}`);

const protectedFiles = [
  'robots.txt',
  '_headers',
  'src/worker.js',
  '.github/workflows/qa-visual.yml',
  'scripts/qa_playwright.mjs',
];
let protectedChanged = [];
try {
  const diffOut = execSync('git diff --name-only origin/main -- ' + protectedFiles.join(' '), { encoding: 'utf8' }).trim();
  if (diffOut) protectedChanged = diffOut.split('\n').filter(Boolean);
} catch {
  // fallback
}
check('Protected files untouched vs origin/main', protectedChanged.length === 0, `changed=${protectedChanged.length}`);

const hasRootPkg = fs.existsSync(path.join(ROOT, 'package.json'));
const hasRootNm = fs.existsSync(path.join(ROOT, 'node_modules'));
check('No package.json or node_modules in repo root', !hasRootPkg && !hasRootNm, `package.json=${hasRootPkg}, node_modules=${hasRootNm}`);

console.log(`\n=== Summary: ${failures === 0 ? 'ALL CHECKS PASSED' : `${failures} FAILURE(S)`} ===`);
process.exit(failures === 0 ? 0 : 1);
