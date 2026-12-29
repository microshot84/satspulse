#!/usr/bin/env node
/**
 * SatsPulse Ticket 4E-1 Comprehensive Static Verification Suite (No Playwright)
 *
 * Verifies:
 *   1. Light guide image cleanup (0 *-light* in assets/guides/ & raw/) + brand-icon-light.png preserved
 *   2. 15 fullsize dark WebPs (1600x900) + 15 hub thumbnails (800x450, <= 90 KB each) with WebP header/dimension check
 *   3. Zero dual-theme image remnants (data-src-light, syncGuideThemeImages, gd-theme-img) across all HTML
 *   4. /guides/index.html 15 cards all reference /assets/guides/thumbs/ (800x450) with lazy loading after first 2
 *   5. 6 interactive simulators mounted on guides 4, 6, 7, 8, 9, 10 + JS syntax + 4-language key parity
 *   6. All 67 HTML files: inline <script> syntax, JSON-LD parsing, ca-pub 67/67, 39/39 briefing noindex, 0 .ad-slot, 0 broken internal links/anchors
 *   7. GUIDES_SHARED_CSS: 0 font-size < 12px, 2-col sticky TOC CSS, desktop table overflow-x: visible & wrapping CSS
 *   8. sitemap.xml 28 URLs, 7 GNB links, footer /kimchi-premium/, 4 tools 3-level breadcrumb, protected files untouched, no root package.json/node_modules
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { GUIDES } from './guides_data/index.mjs';
import { GUIDES_SHARED_CSS } from './guides_shared_css.mjs';

const ROOT = process.cwd();
let passed = 0;
const failures = [];

function check(cond, msg) {
  if (cond) {
    passed++;
  } else {
    failures.push(msg);
  }
}

function walkHtml(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === 'scripts' || ent.name === 'assets' || ent.name === 'data' || ent.name === 'src') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(full, out);
    else if (ent.isFile() && ent.name.endsWith('.html')) out.push(full);
  }
  return out;
}

// Parse WebP dimensions directly from RIFF/WEBP VP8/VP8L/VP8X header (zero external deps)
function readWebpInfo(filePath) {
  const buf = fs.readFileSync(filePath);
  const riff = buf.subarray(0, 4).toString('ascii');
  const webp = buf.subarray(8, 12).toString('ascii');
  const chunk = buf.subarray(12, 16).toString('ascii');
  let width = 0;
  let height = 0;
  if (chunk === 'VP8X') {
    width = 1 + buf.readUIntLE(24, 3);
    height = 1 + buf.readUIntLE(27, 3);
  } else if (chunk === 'VP8 ') {
    width = buf.readUInt16LE(26) & 0x3fff;
    height = buf.readUInt16LE(28) & 0x3fff;
  } else if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    width = (bits & 0x3fff) + 1;
    height = ((bits >> 14) & 0x3fff) + 1;
  }
  return { riff, webp, chunk, width, height, bytes: buf.length };
}

console.log('=== SatsPulse Ticket 4E-1 Static Verification ===');

// 1. Light image cleanup & brand-icon preservation
const guideAssets = fs.readdirSync(path.join(ROOT, 'assets/guides')).filter((f) => fs.statSync(path.join(ROOT, 'assets/guides', f)).isFile());
const rawAssets = fs.readdirSync(path.join(ROOT, 'assets/guides/raw')).filter((f) => fs.statSync(path.join(ROOT, 'assets/guides/raw', f)).isFile());
const lightInGuides = guideAssets.filter((f) => /-light\./i.test(f));
const lightInRaw = rawAssets.filter((f) => /-light\./i.test(f));
check(lightInGuides.length === 0, `Found *-light* in assets/guides/: ${lightInGuides.join(', ')}`);
check(lightInRaw.length === 0, `Found *-light* in assets/guides/raw/: ${lightInRaw.join(', ')}`);
check(fs.existsSync(path.join(ROOT, 'brand-icon-light.png')), 'brand-icon-light.png missing');
check(fs.existsSync(path.join(ROOT, 'brand-icon-dark.png')), 'brand-icon-dark.png missing');
console.log(`[1] Light cleanup: assets/guides=${lightInGuides.length}, raw=${lightInRaw.length}, brand-icon-light.png=OK`);

// 2. 15 fullsize (1600x900) + 15 thumbs (800x450, <= 90 KB)
const fullWebps = guideAssets.filter((f) => /^guide-\d{2}-.*\.webp$/.test(f)).sort();
const thumbDir = path.join(ROOT, 'assets/guides/thumbs');
const thumbWebps = fs.existsSync(thumbDir) ? fs.readdirSync(thumbDir).filter((f) => /^guide-\d{2}-.*\.webp$/.test(f)).sort() : [];
check(fullWebps.length === 15, `Expected 15 fullsize WebPs, found ${fullWebps.length}`);
check(thumbWebps.length === 15, `Expected 15 thumbnail WebPs, found ${thumbWebps.length}`);

let maxThumbKb = 0;
let totalFullBytes = 0;
let totalThumbBytes = 0;
for (const f of fullWebps) {
  const fullInfo = readWebpInfo(path.join(ROOT, 'assets/guides', f));
  check(fullInfo.riff === 'RIFF' && fullInfo.webp === 'WEBP', `Invalid full WebP header: ${f}`);
  check(fullInfo.width === 1600 && fullInfo.height === 900, `Full WebP ${f} expected 1600x900, got ${fullInfo.width}x${fullInfo.height}`);
  totalFullBytes += fullInfo.bytes;

  const tPath = path.join(thumbDir, f);
  check(fs.existsSync(tPath), `Missing thumb WebP: ${f}`);
  if (fs.existsSync(tPath)) {
    const tInfo = readWebpInfo(tPath);
    const tKb = tInfo.bytes / 1024;
    if (tKb > maxThumbKb) maxThumbKb = tKb;
    totalThumbBytes += tInfo.bytes;
    check(tInfo.riff === 'RIFF' && tInfo.webp === 'WEBP', `Invalid thumb WebP header: ${f}`);
    check(tInfo.width === 800 && tInfo.height === 450, `Thumb WebP ${f} expected 800x450, got ${tInfo.width}x${tInfo.height}`);
    check(tKb <= 90, `Thumb WebP ${f} exceeds 90 KB: ${tKb.toFixed(1)} KB`);
  }
}
console.log(`[2] WebP assets: 15 full (1600x900, ${(totalFullBytes / 1024).toFixed(1)} KB) + 15 thumbs (800x450, ${(totalThumbBytes / 1024).toFixed(1)} KB, max ${maxThumbKb.toFixed(1)} KB)`);

// 3 & 6. Walk all HTML files
const htmlFiles = walkHtml(ROOT).sort();
check(htmlFiles.length === 67, `Expected 67 HTML files, found ${htmlFiles.length}`);

let dualThemeRemnants = 0;
let scriptSyntaxErrors = 0;
let jsonLdErrors = 0;
let caPubCount = 0;
let adSlotCount = 0;
let brokenLinks = [];
let briefingNoindexCount = 0;
let briefingTotal = 0;

for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file);
  const html = fs.readFileSync(file, 'utf8');

  if (/data-src-light|data-src-dark|syncGuideThemeImages|gd-theme-img/.test(html)) {
    dualThemeRemnants++;
    failures.push(`Dual-theme image remnant in ${rel}`);
  }
  if (html.includes('ca-pub-8996860436632695')) caPubCount++;
  if (/class="[^"]*\bad-slot\b/.test(html)) adSlotCount++;

  // Briefing individual noindex check
  if (/^briefings\/[^/]+\/index\.html$/.test(rel)) {
    briefingTotal++;
    if (/<meta name="robots" content="noindex,\s*follow"\s*\/?>/i.test(html)) {
      briefingNoindexCount++;
    } else {
      failures.push(`Briefing missing noindex, follow: ${rel}`);
    }
  }

  // Inline script syntax & JSON-LD parsing
  const scriptRe = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = scriptRe.exec(html)) !== null) {
    const attrs = m[1] || '';
    const body = (m[2] || '').trim();
    if (!body) continue;
    if (/type="application\/ld\+json"/i.test(attrs)) {
      try {
        JSON.parse(body);
      } catch (e) {
        jsonLdErrors++;
        failures.push(`JSON-LD parse error in ${rel}: ${e.message}`);
      }
    } else if (!/\bsrc=/.test(attrs)) {
      try {
        new Function(body);
      } catch (e) {
        scriptSyntaxErrors++;
        failures.push(`Inline script syntax error in ${rel}: ${e.message}`);
      }
    }
  }

  // Internal link & anchor check (HTML markup outside <script> tags)
  const htmlNoScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  const hrefRe = /href="([^"]+)"/g;
  while ((m = hrefRe.exec(htmlNoScripts)) !== null) {
    const href = m[1];
    if (!href || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
    if (href.startsWith('#')) {
      const targetId = href.slice(1);
      if (targetId && !new RegExp(`id="${targetId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(html)) {
        brokenLinks.push(`${rel} -> ${href}`);
      }
      continue;
    }
    if (href.startsWith('/')) {
      const cleanPath = href.split('#')[0].split('?')[0];
      if (!cleanPath || cleanPath === '/') continue;
      const diskPath = path.join(ROOT, cleanPath.slice(1));
      const exists = fs.existsSync(diskPath) || fs.existsSync(path.join(diskPath, 'index.html'));
      if (!exists) {
        brokenLinks.push(`${rel} -> ${href}`);
      }
    }
  }
}

check(dualThemeRemnants === 0, `Dual-theme image remnants found in ${dualThemeRemnants} HTML file(s)`);
check(scriptSyntaxErrors === 0, `Inline script syntax errors: ${scriptSyntaxErrors}`);
check(jsonLdErrors === 0, `JSON-LD parse errors: ${jsonLdErrors}`);
check(caPubCount === 67, `ca-pub count ${caPubCount}/67`);
check(adSlotCount === 0, `.ad-slot count ${adSlotCount} (must be 0)`);
check(briefingTotal === 39 && briefingNoindexCount === 39, `Briefing noindex ${briefingNoindexCount}/${briefingTotal}`);
check(brokenLinks.length === 0, `Broken internal links/anchors (${brokenLinks.length}): ${brokenLinks.slice(0, 5).join('; ')}`);
console.log(`[3] HTML audit (${htmlFiles.length} files): dualThemeRemnants=${dualThemeRemnants}, scriptErr=${scriptSyntaxErrors}, jsonLdErr=${jsonLdErrors}, caPub=${caPubCount}/67, briefingNoindex=${briefingNoindexCount}/${briefingTotal}, adSlot=${adSlotCount}, brokenLinks=${brokenLinks.length}`);

// 4. /guides/index.html 15 hub cards check
const hubHtml = fs.readFileSync(path.join(ROOT, 'guides/index.html'), 'utf8');
const thumbMatches = hubHtml.match(/<div class="gd-hub-thumb">\s*<img[^>]+src="\/assets\/guides\/thumbs\/guide-\d{2}-[^"]+\.webp"[^>]*>/g) || [];
check(thumbMatches.length === 15, `Expected 15 /assets/guides/thumbs/ imgs in /guides/index.html, found ${thumbMatches.length}`);
const eagerCount = thumbMatches.filter((s) => !s.includes('loading="lazy"')).length;
const lazyCount = thumbMatches.filter((s) => s.includes('loading="lazy"')).length;
check(eagerCount === 2 && lazyCount === 13, `Hub card lazy split expected 2 eager + 13 lazy, got ${eagerCount} eager + ${lazyCount} lazy`);
const dim800Count = thumbMatches.filter((s) => s.includes('width="800"') && s.includes('height="450"')).length;
check(dim800Count === 15, `Expected 15 hub cards with width="800" height="450", got ${dim800Count}`);
console.log(`[4] /guides/index.html: ${thumbMatches.length}/15 thumbs, ${eagerCount} eager + ${lazyCount} lazy, 800x450=${dim800Count}/15`);

// 5. 6 interactive simulators check + JS syntax + 4-lang key parity
const expectedSims = [
  ['fear-greed-index-guide', 'sim-fear-greed'],
  ['bitcoin-halving-cycle', 'sim-halving'],
  ['upbit-vs-binance-liquidity', 'sim-exchange-cost'],
  ['btc-dominance-rotation', 'sim-btc-dominance'],
  ['us-spot-bitcoin-etf-flows', 'sim-etf-flows'],
  ['bitcoin-onchain-metrics-intro', 'sim-onchain-mvrv'],
];
for (const [slug, simId] of expectedSims) {
  const gHtml = fs.readFileSync(path.join(ROOT, 'guides', slug, 'index.html'), 'utf8');
  check(gHtml.includes(`data-sim-id="${simId}"`), `Missing simulator mount ${simId} in /guides/${slug}/index.html`);
  check(gHtml.includes('SatsPulseGuideSims'), `Missing simulator engine in /guides/${slug}/index.html`);
}
const simSrc = fs.readFileSync(path.join(ROOT, 'scripts/guides_simulators.js'), 'utf8');
try {
  new Function(simSrc);
  check(true, 'guides_simulators.js syntax OK');
} catch (e) {
  check(false, `guides_simulators.js syntax error: ${e.message}`);
}
// Verify 4-language key parity in SIM_I18N
const simI18nMatch = simSrc.match(/const SIM_I18N = (\{[\s\S]*?\n      \});/);
check(Boolean(simI18nMatch), 'Could not parse SIM_I18N from guides_simulators.js');
if (simI18nMatch) {
  const simI18n = new Function(`return ${simI18nMatch[1]};`)();
  for (const [, simId] of expectedSims) {
    const dict = simI18n[simId];
    check(Boolean(dict), `Missing SIM_I18N entry for ${simId}`);
    if (dict) {
      const koKeys = Object.keys(dict.ko || {}).sort().join(',');
      for (const lang of ['en', 'ja', 'zh']) {
        const lKeys = Object.keys(dict[lang] || {}).sort().join(',');
        check(lKeys === koKeys, `SIM_I18N[${simId}].${lang} keys mismatch vs ko`);
      }
    }
  }
}
console.log(`[5] Simulators: 6/6 mounted, JS syntax OK, 4-language key parity OK`);

// 7. CSS checks: 0 font-size < 12px, 2-col sticky TOC, desktop table wrapping
const fontSizes = [...GUIDES_SHARED_CSS.matchAll(/font-size:\s*([0-9.]+)px/g)].map((m) => Number(m[1]));
const smallFonts = fontSizes.filter((sz) => sz < 12);
check(smallFonts.length === 0, `Found font-size < 12px in GUIDES_SHARED_CSS: ${smallFonts.join(', ')}`);
check(GUIDES_SHARED_CSS.includes('max-width: 1120px'), 'Missing max-width: 1120px for desktop 2-col layout');
check(GUIDES_SHARED_CSS.includes('grid-template-columns: minmax(0, 1fr) 236px'), 'Missing 2-col grid-template-columns in GUIDES_SHARED_CSS');
check(GUIDES_SHARED_CSS.includes('position: sticky'), 'Missing position: sticky for aside TOC');
check(GUIDES_SHARED_CSS.includes('overflow-x: visible'), 'Missing desktop table overflow-x: visible');
check(GUIDES_SHARED_CSS.includes('word-break: keep-all') && GUIDES_SHARED_CSS.includes('overflow-wrap: anywhere'), 'Missing table cell wrapping rules');
console.log(`[7] CSS: minFont=${Math.min(...fontSizes)}px (>=12px), 2-col sticky TOC=OK, desktop table wrap=OK`);

// 8. Sitemap, GNB, breadcrumbs, protected files, root hygiene
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const sitemapUrls = (sitemap.match(/<loc>/g) || []).length;
check(sitemapUrls === 28, `Expected 28 URLs in sitemap.xml, found ${sitemapUrls}`);

// 7 GNB links & footer /kimchi-premium/
const sampleGuideHtml = fs.readFileSync(path.join(ROOT, 'guides/bitcoin-mdd-risk-rebalancing/index.html'), 'utf8');
const navMatch = sampleGuideHtml.match(/<nav class="nav-links"[\s\S]*?<\/nav>/);
const navLinks = navMatch ? (navMatch[0].match(/<a\s/g) || []).length : 0;
check(navLinks === 7, `Expected 7 GNB nav links, found ${navLinks}`);
check(sampleGuideHtml.includes('<footer>') && sampleGuideHtml.slice(sampleGuideHtml.indexOf('<footer>')).includes('/kimchi-premium/'), 'Footer missing /kimchi-premium/');

// 4 tools 3-level breadcrumb check
for (const toolPath of ['kimchi-premium/index.html', 'tools/sats/index.html', 'tools/marketcap/index.html', 'tools/dca/index.html']) {
  const tHtml = fs.readFileSync(path.join(ROOT, toolPath), 'utf8');
  check(tHtml.includes('분석 도구 허브'), `Tool ${toolPath} missing 3-level breadcrumb "분석 도구 허브"`);
}

// Protected files untouched
const protectedFiles = [
  'robots.txt',
  '_headers',
  'src/worker.js',
  '.github/workflows/qa-visual.yml',
  'scripts/qa_playwright.mjs',
  'brand-icon-light.png',
  'brand-icon-dark.png',
];
const changedFiles = execSync('git diff --name-only main', { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
for (const pf of protectedFiles) {
  check(!changedFiles.includes(pf), `Protected file was modified: ${pf}`);
}

// No root package.json or node_modules
check(!fs.existsSync(path.join(ROOT, 'package.json')), 'Root package.json must not exist');
check(!fs.existsSync(path.join(ROOT, 'node_modules')), 'Root node_modules must not exist');
console.log(`[8] Sitemap=${sitemapUrls}/28, GNB=${navLinks}/7, 4 tools breadcrumbs=OK, protectedFiles=untouched, rootClean=OK`);

console.log('');
console.log(`Passed checks: ${passed}, Failures: ${failures.length}`);
if (failures.length > 0) {
  for (const f of failures) console.error('  [FAIL]', f);
  process.exit(1);
}
console.log('VERIFY_TICKET_4E1_OK');
