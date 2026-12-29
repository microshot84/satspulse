#!/usr/bin/env node
/**
 * Ticket 4B Static Verification Script (Zero Playwright / Zero Browser)
 * Verifies BI WebP assets, 5 deep-dive guides (4 locales), navigation/cross-links,
 * sitemap.xml (18 URLs), inline script & JSON-LD validity, and regression guards.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { GUIDES } from './guides_data/index.mjs';
import { GUIDES_SHARED_CSS } from './guides_shared_css.mjs';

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

console.log('=== Ticket 4B Static Verification ===\n');

// 1. BI WebP Assets Check
const expectedWebps = [
  'assets/guides/guide-01-kimchi-premium.webp',
  'assets/guides/guide-02-satoshi.webp',
  'assets/guides/guide-03-dca.webp',
  'assets/guides/guide-04-fear-greed.webp',
  'assets/guides/guide-05-marketcap.webp',
];
for (const rel of expectedWebps) {
  const abs = path.join(ROOT, rel);
  const exists = fs.existsSync(abs);
  if (!exists) {
    check(`WebP exists: ${rel}`, false, 'missing');
    continue;
  }
  const buf = fs.readFileSync(abs);
  const info = readWebpDimensions(buf);
  check(
    `WebP valid: ${rel}`,
    info.riff === 'RIFF' && info.webp === 'WEBP' && info.width === 1600 && info.height === 900,
    `${info.riff}/${info.webp}, ${info.width}x${info.height}, ${(buf.length / 1024).toFixed(1)} KB`
  );
}

// 2. Guides Data Registry & 4-Locale Completeness
check('GUIDES registry count === 5', GUIDES.length === 5, `count=${GUIDES.length}`);
const requiredLocaleKeys = [
  'title', 'shortTitle', 'description', 'categoryLabel', 'eyebrow',
  'heroAlt', 'heroCaption', 'summaryBullets', 'formula', 'sections', 'faqs', 'cta', 'relatedCards',
];
let missingI18nCount = 0;
for (const g of GUIDES) {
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
    }
  }
}
check('Guides 4-locale i18n completeness (0 missing)', missingI18nCount === 0, `missing=${missingI18nCount}`);

// 3. Guide HTML Body Length, og:image, JSON-LD, Script Syntax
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
  } else if (rel.startsWith('guides/')) {
    const mainMatch = html.match(/<main>([\s\S]*?)<\/main>/i);
    const mainText = stripHtmlText(mainMatch ? mainMatch[1] : html);
    check(`Guide length >= 1,800 chars (${rel})`, mainText.length >= 1800, `${mainText.length} chars`);
    check(`Guide JSON-LD (${rel})`, types.includes('Article') && types.includes('BreadcrumbList') && types.includes('FAQPage'), types.join(', '));

    const ogMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
    const ogUrl = ogMatch ? ogMatch[1] : '';
    const ogRel = ogUrl.startsWith(SITE_URL) ? ogUrl.slice(SITE_URL.length).replace(/^\//, '').split('?')[0] : '';
    check(`Guide og:image exists (${rel})`, Boolean(ogRel) && fs.existsSync(path.join(ROOT, ogRel)), ogUrl);
  }
}
check('Inline <script> syntax check across all key pages', scriptErrors === 0, `errors=${scriptErrors}`);
check('JSON-LD parsing across all key pages', jsonLdErrors === 0, `errors=${jsonLdErrors}`);

// 4. CSS font-size < 12px check in GUIDES_SHARED_CSS
const smallFonts = [];
const fontRe = /font-size\s*:\s*([0-9.]+)px/gi;
let fm;
while ((fm = fontRe.exec(GUIDES_SHARED_CSS)) !== null) {
  if (parseFloat(fm[1]) < 12) smallFonts.push(fm[0]);
}
check('GUIDES_SHARED_CSS zero font-size < 12px', smallFonts.length === 0, `found=${smallFonts.length}`);
const filterCountRuleOk = /\.gd-filter-btn\s*>\s*span,\s*\.gd-filter-count\s*\{[^}]*font-family:\s*inherit;[^}]*tabular-nums;[^}]*line-height:\s*1;[^}]*vertical-align:\s*middle;/i.test(GUIDES_SHARED_CSS)
  && !/\.gd-filter-count\s*\{[^}]*--font-mono/i.test(GUIDES_SHARED_CSS);
check('GUIDES_SHARED_CSS aligns .gd-filter-btn/.gd-filter-count without monospace', filterCountRuleOk);

// 5. Navigation 7-item GNB & mobile quick-nav order, /guides/ unification, footer kimchi-premium retention & internal broken links check
let navGuideMissing = 0;
let footerKimchiMissing = 0;
for (const rel of keyPages) {
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const headerMatch = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/i);
  const footerMatch = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i);
  const hasHeaderGuides = headerMatch && headerMatch[0].includes('href="/guides/"');
  const hasFooterGuides = footerMatch && footerMatch[0].includes('href="/guides/"');
  if (!hasHeaderGuides || !hasFooterGuides) {
    navGuideMissing++;
    console.error(`  missing /guides/ in header/footer of ${rel}`);
  }
  const hasFooterKimchi = footerMatch && /href="(?:\.\.?\/|\/)kimchi-premium\/"/.test(footerMatch[0]);
  if (!hasFooterKimchi) {
    footerKimchiMissing++;
    console.error(`  missing kimchi-premium link in footer of ${rel}`);
  }
}
check('All key pages unify header/mobile/footer guide links to /guides/', navGuideMissing === 0, `missing=${navGuideMissing}`);
check('All key pages preserve kimchi-premium link in footer', footerKimchiMissing === 0, `missing=${footerKimchiMissing}`);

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
for (const abs of allHtmlFiles) {
  const rel = path.relative(ROOT, abs);
  const html = fs.readFileSync(abs, 'utf8');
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
}
check(`All HTML files (${allHtmlFiles.length}) match 7-item GNB & mobile quick-nav order (no kimchi-premium in header)`, gnbMismatchCount === 0, `checked=${allHtmlFiles.length}, mismatches=${gnbMismatchCount}`);
let brokenInternalLinks = 0;
for (const abs of allHtmlFiles) {
  const relDir = path.dirname(path.relative(ROOT, abs));
  const htmlNoScript = fs.readFileSync(abs, 'utf8')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const hrefRe = /href="([^"]+)"/g;
  let hm;
  while ((hm = hrefRe.exec(htmlNoScript)) !== null) {
    const href = hm[1];
    if (!href || href.startsWith('#') || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('javascript:')) continue;
    const clean = href.split('#')[0].split('?')[0];
    if (!clean) continue;
    let targetPath;
    if (clean.startsWith('/')) {
      targetPath = path.join(ROOT, clean.slice(1));
    } else {
      targetPath = path.resolve(path.join(ROOT, relDir), clean);
    }
    const exists = fs.existsSync(targetPath)
      || fs.existsSync(path.join(targetPath, 'index.html'));
    if (!exists) {
      brokenInternalLinks++;
      console.error(`  Broken link in ${path.relative(ROOT, abs)}: ${href}`);
    }
  }
}
check('Zero broken internal links across all HTML files', brokenInternalLinks === 0, `checked=${allHtmlFiles.length} HTML files, broken=${brokenInternalLinks}`);

// 6. sitemap.xml exact 18 URLs
const sitemapXml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]);
check('sitemap.xml has exactly 18 URLs', locs.length === 18, `count=${locs.length}`);

// 7. Regression Guards
const adSenseMissing = allHtmlFiles.filter((f) => !fs.readFileSync(f, 'utf8').includes(ADSENSE_ID));
check(`All HTML files (${allHtmlFiles.length}) include ${ADSENSE_ID}`, adSenseMissing.length === 0, `total=${allHtmlFiles.length}, missing=${adSenseMissing.length}`);

const briefingDetailFiles = allHtmlFiles.filter((f) => {
  const rel = path.relative(ROOT, f);
  return rel.startsWith('briefings/') && rel !== 'briefings/index.html';
});
const briefingMissingNoindex = briefingDetailFiles.filter((f) => !/<meta\s+name="robots"\s+content="noindex,\s*follow"/i.test(fs.readFileSync(f, 'utf8')));
check(`All individual briefings (${briefingDetailFiles.length}) have noindex, follow`, briefingDetailFiles.length > 0 && briefingMissingNoindex.length === 0, `${briefingDetailFiles.length - briefingMissingNoindex.length}/${briefingDetailFiles.length}`);

const adSlotHits = allHtmlFiles.filter((f) => /class="[^"]*\bad-slot\b/.test(fs.readFileSync(f, 'utf8')));
check('Zero .ad-slot elements across all HTML files', adSlotHits.length === 0, `hits=${adSlotHits.length}`);

// Ghost DOM reference check in index.html
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const indexIds = new Set([...indexHtml.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]));
const scriptBody = [...indexHtml.matchAll(/<script(?![^>]*src=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/gi)].map((x) => x[1]).join('\n');
const dynamicIds = new Set([...scriptBody.matchAll(/\bid="([^"$]+)"/g)].map((x) => x[1]));
const ghostRefs = [];
for (const m of scriptBody.matchAll(/document\.getElementById\(['"]([a-zA-Z0-9_-]+)['"]\)/g)) {
  const id = m[1];
  if (!indexIds.has(id) && !dynamicIds.has(id)) ghostRefs.push(id);
}
const uniqueGhosts = [...new Set(ghostRefs)];
check('Zero ghost DOM ID references in index.html', uniqueGhosts.length === 0, uniqueGhosts.join(', '));

// Protected files unchanged vs origin/main
const protectedFiles = [
  'robots.txt',
  '_headers',
  'src/worker.js',
  '.github/workflows/qa-visual.yml',
  'scripts/qa_playwright.mjs',
];
const diffOut = execSync(`git diff --name-only origin/main -- ${protectedFiles.join(' ')}`, { encoding: 'utf8' }).trim();
check('Protected files untouched vs origin/main', diffOut === '', diffOut || 'clean');

// No root package.json or node_modules
check('No root package.json or node_modules', !fs.existsSync(path.join(ROOT, 'package.json')) && !fs.existsSync(path.join(ROOT, 'node_modules')));

console.log(`\n=== Summary: ${failures === 0 ? 'ALL CHECKS PASSED' : `${failures} FAILURE(S)`} ===`);
process.exit(failures === 0 ? 0 : 1);
