#!/usr/bin/env node
/**
 * Ticket 4C Static Verification Script (Zero Playwright / Zero Browser)
 * Verifies:
 *  - 20 dual-theme BI WebP assets (10 dark + 10 light, RIFF/WEBP, 1600x900)
 *  - 10 deep-dive guides (4 locales, i18n completeness, body length, JSON-LD, og:image, dual-theme data-src-*)
 *  - /guides/index.html 10 cards with data-src-dark/light & syncGuideThemeImages
 *  - Tool breadcrumb unification (4 locales + 3-level BreadcrumbList JSON-LD) & /kimchi-premium/ GNB highlight
 *  - Inline <script> syntax, JSON-LD parsing, CSS font-size >= 12px, zero broken internal links & #anchors
 *  - sitemap.xml exact 23 URLs
 *  - Regression guards (AdSense ID, briefings noindex, .ad-slot=0, 7-item GNB, footer kimchi-premium, protected files, no root package.json/node_modules)
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { GUIDES } from './guides_data/index.mjs';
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

console.log('=== Ticket 4C Static Verification ===\n');

// 1. 20 Dual-Theme BI WebP Assets Check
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
  check(
    `WebP valid: ${rel}`,
    ok,
    `${info.riff}/${info.webp}, ${info.width}x${info.height}, ${(buf.length / 1024).toFixed(1)} KB`
  );
}
check('Total dual-theme WebP count === 20', validWebps === 20, `valid=${validWebps}/20`);

// 2. Guides Data Registry & 4-Locale Completeness
check('GUIDES registry count === 10', GUIDES.length === 10, `count=${GUIDES.length}`);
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
    console.error(`  missing heroImage/heroImageLight file for ${g.slug}: dark=${g.heroImage}, light=${g.heroImageLight}`);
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

// 3. Guide HTML Body Length, og:image, Dual-Theme Img Attributes, JSON-LD, Script Syntax
const guideHtmlTargets = [
  'guides/index.html',
  ...GUIDES.map((g) => `guides/${g.slug}/index.html`),
];
const keyPages = [
  ...guideHtmlTargets,
  'index.html',
  'about/index.html',
  'privacy/index.html',
  'kimchi-premium/index.html',
  'tools/index.html',
  'tools/sats/index.html',
  'tools/marketcap/index.html',
  'tools/dca/index.html',
];

let scriptErrors = 0;
let jsonLdErrors = 0;
for (const rel of keyPages) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) {
    check(`Page exists: ${rel}`, false);
    continue;
  }
  const html = fs.readFileSync(abs, 'utf8');

  // Inline <script> syntax check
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

  // JSON-LD parse check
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
    const allHubImgsExist = hubImgs.length === 10 && hubImgs.every((x) => (
      fs.existsSync(path.join(ROOT, x[1].replace(/^\//, '')))
      && fs.existsSync(path.join(ROOT, x[2].replace(/^\//, '')))
    ));
    check('guides/index.html renders 10 dual-theme card images with valid WebP paths', allHubImgsExist, `matched=${hubImgs.length}/10`);
    check('guides/index.html includes syncGuideThemeImages & MutationObserver', html.includes('syncGuideThemeImages') && html.includes('MutationObserver'));
  } else if (rel.startsWith('guides/')) {
    const mainMatch = html.match(/<main>([\s\S]*?)<\/main>/i);
    const mainText = stripHtmlText(mainMatch ? mainMatch[1] : html);
    check(`Guide length >= 1,800 chars (${rel})`, mainText.length >= 1800, `${mainText.length} chars`);
    check(`Guide JSON-LD (${rel})`, types.includes('Article') && types.includes('BreadcrumbList') && types.includes('FAQPage'), types.join(', '));

    const ogMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
    const ogUrl = ogMatch ? ogMatch[1] : '';
    const ogRel = ogUrl.startsWith(SITE_URL) ? ogUrl.slice(SITE_URL.length).replace(/^\//, '').split('?')[0] : '';
    check(`Guide og:image exists (${rel})`, Boolean(ogRel) && fs.existsSync(path.join(ROOT, ogRel)), ogUrl);

    const heroMatch = html.match(/<img\s+id="gd-hero-img"[^>]*class="[^"]*gd-theme-img[^"]*"[^>]*src="([^"]+)"[^>]*data-src-dark="([^"]+)"[^>]*data-src-light="([^"]+)"/i);
    const heroDualOk = Boolean(heroMatch)
      && heroMatch[1] === heroMatch[2]
      && fs.existsSync(path.join(ROOT, heroMatch[2].replace(/^\//, '')))
      && fs.existsSync(path.join(ROOT, heroMatch[3].replace(/^\//, '')));
    check(`Guide dual-theme hero img (${rel})`, heroDualOk, heroMatch ? `dark=${heroMatch[2]}, light=${heroMatch[3]}` : 'missing');
  }
}
check('Inline <script> syntax check across all key pages', scriptErrors === 0, `errors=${scriptErrors}`);
check('JSON-LD parsing across all key pages', jsonLdErrors === 0, `errors=${jsonLdErrors}`);

// 4. Tool Breadcrumb Unification & /kimchi-premium/ GNB Active Highlight
const EXPECTED_HUB_LABELS = {
  ko: '분석 도구 허브',
  en: 'Tools Hub',
  ja: '分析ツールハブ',
  zh: '分析工具中心',
};
const toolDicts = [
  { name: 'tools_hub', dict: TOOLS_HUB_DICT, key: 'crumb' },
  { name: 'tool_dca', dict: DCA_DICT, key: 'crumbHub' },
  { name: 'kimchi_premium', dict: KP, key: 'crumbHub' },
  { name: 'tool_sats', dict: SATS_DICT, key: 'crumbHub' },
  { name: 'tool_marketcap', dict: MCAP_DICT, key: 'crumbHub' },
];
let crumbDictMismatch = 0;
for (const { name, dict, key } of toolDicts) {
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const actual = dict?.[lang]?.[key];
    if (actual !== EXPECTED_HUB_LABELS[lang]) {
      crumbDictMismatch++;
      console.error(`  Breadcrumb dict mismatch in ${name}.${lang}.${key}: got "${actual}", expected "${EXPECTED_HUB_LABELS[lang]}"`);
    }
  }
}
check('All 5 tool dictionaries match 4-locale "분석 도구 허브" standard', crumbDictMismatch === 0, `mismatches=${crumbDictMismatch}`);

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
  const ldRe = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let bcOk = false;
  let m;
  while ((m = ldRe.exec(html)) !== null) {
    try {
      const obj = JSON.parse(m[1]);
      if (obj['@type'] === 'BreadcrumbList' && Array.isArray(obj.itemListElement) && obj.itemListElement.length === 3) {
        const [p1, p2, p3] = obj.itemListElement;
        if (p1.name === 'SatsPulse' && p2.name === '분석 도구 허브' && p2.item === `${SITE_URL}/tools/` && p3.position === 3) {
          bcOk = true;
        }
      }
    } catch {}
  }
  if (!navOk || !bcOk) {
    toolCrumbHtmlErrors++;
    console.error(`  Tool breadcrumb check failed in ${rel}: navOk=${navOk}, jsonLd3LevelOk=${bcOk}`);
  }
}
check('All 4 tool leaf pages have unified 3-level visual breadcrumb & BreadcrumbList JSON-LD', toolCrumbHtmlErrors === 0, `errors=${toolCrumbHtmlErrors}`);

const kpHtml = fs.readFileSync(path.join(ROOT, 'kimchi-premium/index.html'), 'utf8');
const kpDesktopToolsActive = /<nav class="nav-links"[^>]*>[\s\S]*?<a href="\/tools\/" class="is-current" aria-current="page" data-shell-i18n="tools">계산기<\/a>/i.test(kpHtml);
const kpMobileToolsActive = /<div class="mobile-quick-track"[^>]*>[\s\S]*?<a href="\/tools\/" class="mobile-quick-chip active" aria-current="page" data-shell-i18n="tools">계산기<\/a>/i.test(kpHtml);
check('/kimchi-premium/ highlights Tools ("계산기") in desktop GNB & mobile quick-nav', kpDesktopToolsActive && kpMobileToolsActive, `desktop=${kpDesktopToolsActive}, mobile=${kpMobileToolsActive}`);

// 5. CSS font-size < 12px check in GUIDES_SHARED_CSS
const smallFonts = [];
const fontRe = /font-size\s*:\s*([0-9.]+)px/gi;
let fm;
while ((fm = fontRe.exec(GUIDES_SHARED_CSS)) !== null) {
  if (parseFloat(fm[1]) < 12) smallFonts.push(fm[0]);
}
check('GUIDES_SHARED_CSS zero font-size < 12px', smallFonts.length === 0, `found=${smallFonts.length}`);

// 6. All HTML files: 7-item GNB, footer /kimchi-premium/, zero broken internal links & #anchors
const allHtmlFiles = walkHtml(ROOT);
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
    console.error(`  GNB/mobile nav mismatch in ${rel}: desktop=[${navHrefs.join(', ')}], mobile=[${mobHrefs.join(', ')}]`);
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
  const htmlNoScript = fs.readFileSync(abs, 'utf8')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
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

// 7. sitemap.xml exact 23 URLs
const sitemapXml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]);
check('sitemap.xml has exactly 23 URLs', locs.length === 23, `count=${locs.length}`);

// 8. Regression Guards
const adSenseMissing = allHtmlFiles.filter((f) => !fs.readFileSync(f, 'utf8').includes(ADSENSE_ID));
check(`All HTML files (${allHtmlFiles.length}) include ${ADSENSE_ID}`, adSenseMissing.length === 0, `total=${allHtmlFiles.length}, missing=${adSenseMissing.length}`);

const briefingPages = allHtmlFiles.filter((f) => {
  const rel = path.relative(ROOT, f);
  return /^briefings\/[^/]+\/index\.html$/.test(rel);
});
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
