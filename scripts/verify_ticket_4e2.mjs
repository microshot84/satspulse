#!/usr/bin/env node
/**
 * SatsPulse Ticket 4E-2 Final Verification Suite with 5 Mandatory FAIL Gates (No Playwright)
 *
 * FAIL Gate 1: Zero duplicate chart colors in any stacked-bar or semantic-bars across all 15 guides x 4 langs
 * FAIL Gate 2: All stacked-bar segment sums === 100% (±0.5%) + Guide 04 5-stage gauge-zones <-> 5-row table parity (ko/en/ja/zh)
 * FAIL Gate 3: Complete CJK monospace elimination from GUIDES_SHARED_CSS (allowed ONLY on .gd-formula-expr)
 * FAIL Gate 4: All 11 interactive simulators (guides 4,6,7,8,9,10,11,12,13,14,15) mounted + JS syntax + 4-lang parity + zh CN¥ consistency
 * FAIL Gate 5: Full regression integrity (67 HTML scripts/JSON-LD, font >= 12px, sitemap 28 URLs, 0 broken links, 15 dark + 15 thumb WebPs, ca-pub 67/67, 39/39 briefing noindex, 0 .ad-slot, 7 GNB, 4 tools 3-level breadcrumb, protected files untouched, no root package.json/node_modules)
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { GUIDES } from './guides_data/index.mjs';
import { GUIDES_SHARED_CSS } from './guides_shared_css.mjs';

const ROOT = process.cwd();
const LANGS = ['ko', 'en', 'ja', 'zh'];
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
    if (['.git', 'node_modules', 'scripts', 'assets', 'data', 'src'].includes(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(full, out);
    else if (ent.isFile() && ent.name.endsWith('.html')) out.push(full);
  }
  return out;
}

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

console.log('=== SatsPulse Ticket 4E-2 Final Verification Suite (5 FAIL Gates) ===');

// =========================================================================
// [FAIL GATE 1] Zero duplicate chart colors across all 15 guides x 4 langs
// =========================================================================
const COLOR_BUCKET = {
  'sem-btc': 'orange', 'sem-orange': 'orange',
  'sem-copper': 'copper',
  'sem-red': 'red', 'sem-rose': 'rose',
  'sem-amber': 'amber', 'sem-gold': 'gold',
  'sem-green': 'green', 'sem-emerald': 'emerald', 'sem-stock': 'emerald',
  'sem-cyan': 'cyan',
  'sem-blue': 'blue', 'sem-equities': 'blue',
  'sem-purple': 'purple', 'sem-bonds': 'purple',
  'sem-slate': 'slate', 'sem-silver': 'silver',
};

let scannedCharts = 0;
let colorDupCount = 0;
for (const g of GUIDES) {
  for (const lang of LANGS) {
    const loc = g.i18n[lang];
    for (const sec of loc.sections || []) {
      const d = sec.diagram;
      if (!d) continue;
      if (d.type === 'stacked-bar' || d.type === 'semantic-bars') {
        scannedCharts++;
        const entries = d.type === 'stacked-bar' ? (d.segments || []) : (d.items || []);
        const seen = new Set();
        for (const entry of entries) {
          const b = COLOR_BUCKET[entry.colorClass] || entry.colorClass;
          if (seen.has(b)) {
            colorDupCount++;
            failures.push(`[GATE 1] Duplicate chart color "${entry.colorClass}" (${b}) in #${g.id} ${lang} ${sec.id}`);
          }
          seen.add(b);
        }
      }
    }
  }
}
check(colorDupCount === 0, `[GATE 1] Found ${colorDupCount} duplicate chart color(s)`);
console.log(`[GATE 1] Chart color uniqueness: ${scannedCharts} charts scanned across 15 guides × 4 langs, duplicates=${colorDupCount}`);

// =========================================================================
// [FAIL GATE 2] 100% stacked-bar sums + Guide 04 5-stage table<->card parity
// =========================================================================
let stackedChecked = 0;
let sumErrors = 0;
for (const g of GUIDES) {
  for (const lang of LANGS) {
    for (const sec of g.i18n[lang].sections || []) {
      const d = sec.diagram;
      if (d && d.type === 'stacked-bar') {
        stackedChecked++;
        const sum = (d.segments || []).reduce((acc, s) => acc + Number(s.pct || 0), 0);
        if (Math.abs(sum - 100) > 0.5) {
          sumErrors++;
          failures.push(`[GATE 2] Stacked-bar sum ${sum}% !== 100% in #${g.id} ${lang} ${sec.id}`);
        }
      }
    }
  }
}
check(sumErrors === 0, `[GATE 2] Stacked-bar sum errors: ${sumErrors}`);

const g04 = GUIDES.find((g) => g.id === '04');
const expectedG04Tones = ['red', 'orange', 'amber', 'green', 'emerald'];
let g04ParityOk = true;
for (const lang of LANGS) {
  const sec = g04.i18n[lang].sections[1];
  const zones = sec.diagram?.zones || [];
  const rows = sec.table?.rows || [];
  const tones = zones.map((z) => z.tone);
  const ok = zones.length === 5 && rows.length === 5 && tones.join(',') === expectedG04Tones.join(',');
  if (!ok) {
    g04ParityOk = false;
    failures.push(`[GATE 2] Guide 04 ${lang} gauge-zones(${zones.length}, ${tones.join(',')}) vs table(${rows.length})`);
  }
}
check(g04ParityOk, '[GATE 2] Guide 04 5-stage gauge-zones <-> table parity failed');
// Also verify rendered HTML of Guide 04 has is-count-5 and is-nowrap on range/label columns
const g04Html = fs.readFileSync(path.join(ROOT, 'guides/fear-greed-index-guide/index.html'), 'utf8');
check(g04Html.includes('gd-gauge-zones is-count-5'), '[GATE 2] Guide 04 HTML missing 5-zone class is-count-5');
check(g04Html.includes('<td class="is-nowrap">0 ~ 24</td>'), '[GATE 2] Guide 04 HTML missing is-nowrap on range col');
check(g04Html.includes('<td class="is-nowrap">극단적 공포</td>'), '[GATE 2] Guide 04 HTML missing is-nowrap on label col');
console.log(`[GATE 2] Stacked-bar 100% sums (${stackedChecked} checked, err=${sumErrors}) + Guide 04 5-stage parity & nowrap=OK`);

// =========================================================================
// [FAIL GATE 3] CJK Monospace Elimination in GUIDES_SHARED_CSS
// =========================================================================
// Parse every CSS rule block in GUIDES_SHARED_CSS and verify only .gd-formula-expr may use font-mono/monospace
const cssBlocks = GUIDES_SHARED_CSS.match(/[^{}]+\{[^{}]*\}/g) || [];
const monoViolations = [];
for (const block of cssBlocks) {
  const [selRaw, body] = block.split('{');
  const sel = selRaw.trim();
  if (/font-mono|monospace/i.test(body)) {
    if (!sel.includes('.gd-formula-expr')) {
      monoViolations.push(sel);
    }
  }
}
check(monoViolations.length === 0, `[GATE 3] CJK monospace found in disallowed CSS selectors: ${monoViolations.join(', ')}`);
check(GUIDES_SHARED_CSS.includes('font-variant-numeric: tabular-nums'), '[GATE 3] Missing tabular-nums in GUIDES_SHARED_CSS');
console.log(`[GATE 3] CJK monospace elimination: disallowed selectors=${monoViolations.length} (only .gd-formula-expr permitted), tabular-nums=OK`);

// =========================================================================
// [FAIL GATE 4] All 11 Interactive Simulators Mounted + JS + 4-Lang + CN¥
// =========================================================================
const expectedSims = [
  ['fear-greed-index-guide', 'sim-fear-greed'],
  ['bitcoin-halving-cycle', 'sim-halving'],
  ['upbit-vs-binance-liquidity', 'sim-exchange-cost'],
  ['btc-dominance-rotation', 'sim-btc-dominance'],
  ['us-spot-bitcoin-etf-flows', 'sim-etf-flows'],
  ['bitcoin-onchain-metrics-intro', 'sim-onchain-mvrv'],
  ['bitcoin-self-custody-guide', 'sim-self-custody'],
  ['crypto-trading-sessions-cme-gap', 'sim-sessions-cme'],
  ['bitcoin-mempool-utxo-fees', 'sim-mempool-utxo'],
  ['macro-liquidity-m2-dxy-bitcoin', 'sim-macro-liquidity'],
  ['bitcoin-mdd-risk-rebalancing', 'sim-mdd-rebalancing'],
];

for (const [slug, simId] of expectedSims) {
  const gHtml = fs.readFileSync(path.join(ROOT, 'guides', slug, 'index.html'), 'utf8');
  check(gHtml.includes(`data-sim-id="${simId}"`), `[GATE 4] Missing simulator mount ${simId} in /guides/${slug}/index.html`);
  check(gHtml.includes('SatsPulseGuideSims'), `[GATE 4] Missing simulator engine in /guides/${slug}/index.html`);
}

const simSrc = fs.readFileSync(path.join(ROOT, 'scripts/guides_simulators.js'), 'utf8');
try {
  new Function(simSrc);
  check(true, '[GATE 4] guides_simulators.js syntax OK');
} catch (e) {
  check(false, `[GATE 4] guides_simulators.js syntax error: ${e.message}`);
}

const simI18nMatch = simSrc.match(/const SIM_I18N = (\{[\s\S]*?\n      \});/);
check(Boolean(simI18nMatch), '[GATE 4] Could not parse SIM_I18N from guides_simulators.js');
let zhBareYenViolations = 0;
if (simI18nMatch) {
  const simI18n = new Function(`return ${simI18nMatch[1]};`)();
  for (const [, simId] of expectedSims) {
    const dict = simI18n[simId];
    check(Boolean(dict), `[GATE 4] Missing SIM_I18N entry for ${simId}`);
    if (dict) {
      const koKeys = Object.keys(dict.ko || {}).sort().join(',');
      for (const lang of ['en', 'ja', 'zh']) {
        const lKeys = Object.keys(dict[lang] || {}).sort().join(',');
        check(lKeys === koKeys, `[GATE 4] SIM_I18N[${simId}].${lang} keys mismatch vs ko`);
      }
      // Verify Chinese zh strings contain no ambiguous bare ¥\d (must be CN¥ or JP¥)
      const zhJson = JSON.stringify(dict.zh || {});
      if (/(?<!CN|JP)¥\s*\d/.test(zhJson)) {
        zhBareYenViolations++;
        failures.push(`[GATE 4] SIM_I18N[${simId}].zh uses bare ¥ instead of CN¥`);
      }
    }
  }
}
check(zhBareYenViolations === 0, `[GATE 4] Chinese simulator strings bare ¥ violations: ${zhBareYenViolations}`);
check(simSrc.includes("if (lang === 'zh') return 'CN¥'"), '[GATE 4] fmtFiatFromUsd missing CN¥ for zh');
console.log(`[GATE 4] Simulators: ${expectedSims.length}/11 mounted, JS syntax=OK, 4-lang key parity=OK, zh CN¥ violations=${zhBareYenViolations}`);

// =========================================================================
// [FAIL GATE 5] Full Regression Integrity
// =========================================================================
const guideAssets = fs.readdirSync(path.join(ROOT, 'assets/guides')).filter((f) => fs.statSync(path.join(ROOT, 'assets/guides', f)).isFile());
const rawAssets = fs.readdirSync(path.join(ROOT, 'assets/guides/raw')).filter((f) => fs.statSync(path.join(ROOT, 'assets/guides/raw', f)).isFile());
const lightInGuides = guideAssets.filter((f) => /-light\./i.test(f));
const lightInRaw = rawAssets.filter((f) => /-light\./i.test(f));
check(lightInGuides.length === 0, `[GATE 5] Found *-light* in assets/guides/: ${lightInGuides.join(', ')}`);
check(lightInRaw.length === 0, `[GATE 5] Found *-light* in assets/guides/raw/: ${lightInRaw.join(', ')}`);
check(fs.existsSync(path.join(ROOT, 'brand-icon-light.png')), '[GATE 5] brand-icon-light.png missing');
check(fs.existsSync(path.join(ROOT, 'brand-icon-dark.png')), '[GATE 5] brand-icon-dark.png missing');

const fullWebps = guideAssets.filter((f) => /^guide-\d{2}-.*\.webp$/.test(f)).sort();
const thumbDir = path.join(ROOT, 'assets/guides/thumbs');
const thumbWebps = fs.existsSync(thumbDir) ? fs.readdirSync(thumbDir).filter((f) => /^guide-\d{2}-.*\.webp$/.test(f)).sort() : [];
check(fullWebps.length === 15, `[GATE 5] Expected 15 fullsize WebPs, found ${fullWebps.length}`);
check(thumbWebps.length === 15, `[GATE 5] Expected 15 thumbnail WebPs, found ${thumbWebps.length}`);
for (const f of fullWebps) {
  const fi = readWebpInfo(path.join(ROOT, 'assets/guides', f));
  check(fi.riff === 'RIFF' && fi.webp === 'WEBP' && fi.width === 1600 && fi.height === 900, `[GATE 5] Invalid full WebP ${f}`);
  const ti = readWebpInfo(path.join(thumbDir, f));
  check(ti.riff === 'RIFF' && ti.webp === 'WEBP' && ti.width === 800 && ti.height === 450 && ti.bytes <= 90 * 1024, `[GATE 5] Invalid thumb WebP ${f}`);
}

const htmlFiles = walkHtml(ROOT).sort();
check(htmlFiles.length === 67, `[GATE 5] Expected 67 HTML files, found ${htmlFiles.length}`);

let scriptErr = 0;
let jsonLdErr = 0;
let caPubCount = 0;
let adSlotCount = 0;
let briefingTotal = 0;
let briefingNoindex = 0;
let brokenLinks = [];

for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file);
  const html = fs.readFileSync(file, 'utf8');

  if (html.includes('ca-pub-8996860436632695')) caPubCount++;
  if (/class="[^"]*\bad-slot\b/.test(html)) adSlotCount++;

  if (/^briefings\/[^/]+\/index\.html$/.test(rel)) {
    briefingTotal++;
    if (/<meta name="robots" content="noindex,\s*follow"\s*\/?>/i.test(html)) briefingNoindex++;
    else failures.push(`[GATE 5] Briefing missing noindex, follow: ${rel}`);
  }

  const scriptRe = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = scriptRe.exec(html)) !== null) {
    const attrs = m[1] || '';
    const body = (m[2] || '').trim();
    if (!body) continue;
    if (/type="application\/ld\+json"/i.test(attrs)) {
      try { JSON.parse(body); } catch (e) { jsonLdErr++; failures.push(`[GATE 5] JSON-LD error in ${rel}: ${e.message}`); }
    } else if (!/\bsrc=/.test(attrs)) {
      try { new Function(body); } catch (e) { scriptErr++; failures.push(`[GATE 5] Script syntax error in ${rel}: ${e.message}`); }
    }
  }

  const htmlNoScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  const hrefRe = /href="([^"]+)"/g;
  while ((m = hrefRe.exec(htmlNoScripts)) !== null) {
    const href = m[1];
    if (!href || /^(https?:|mailto:|tel:|javascript:)/.test(href)) continue;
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
      if (!fs.existsSync(diskPath) && !fs.existsSync(path.join(diskPath, 'index.html'))) {
        brokenLinks.push(`${rel} -> ${href}`);
      }
    }
  }
}

check(scriptErr === 0, `[GATE 5] Inline script errors: ${scriptErr}`);
check(jsonLdErr === 0, `[GATE 5] JSON-LD errors: ${jsonLdErr}`);
check(caPubCount === 67, `[GATE 5] ca-pub count ${caPubCount}/67`);
check(adSlotCount === 0, `[GATE 5] .ad-slot count ${adSlotCount}`);
check(briefingTotal === 39 && briefingNoindex === 39, `[GATE 5] Briefing noindex ${briefingNoindex}/${briefingTotal}`);
check(brokenLinks.length === 0, `[GATE 5] Broken internal links (${brokenLinks.length}): ${brokenLinks.slice(0, 5).join('; ')}`);

const fontSizes = [...GUIDES_SHARED_CSS.matchAll(/font-size:\s*([0-9.]+)px/g)].map((m) => Number(m[1]));
const minFont = Math.min(...fontSizes);
check(minFont >= 12, `[GATE 5] Found font-size < 12px: min=${minFont}px`);

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const sitemapUrls = (sitemap.match(/<loc>/g) || []).length;
check(sitemapUrls === 28, `[GATE 5] Expected 28 sitemap URLs, found ${sitemapUrls}`);

const sampleHtml = fs.readFileSync(path.join(ROOT, 'guides/bitcoin-mdd-risk-rebalancing/index.html'), 'utf8');
const navMatch = sampleHtml.match(/<nav class="nav-links"[\s\S]*?<\/nav>/);
const navLinks = navMatch ? (navMatch[0].match(/<a\s/g) || []).length : 0;
check(navLinks === 7, `[GATE 5] Expected 7 GNB nav links, found ${navLinks}`);
check(sampleHtml.includes('<footer>') && sampleHtml.slice(sampleHtml.indexOf('<footer>')).includes('/kimchi-premium/'), '[GATE 5] Footer missing /kimchi-premium/');

for (const toolPath of ['kimchi-premium/index.html', 'tools/sats/index.html', 'tools/marketcap/index.html', 'tools/dca/index.html']) {
  const tHtml = fs.readFileSync(path.join(ROOT, toolPath), 'utf8');
  check(tHtml.includes('분석 도구 허브'), `[GATE 5] Tool ${toolPath} missing 3-level breadcrumb "분석 도구 허브"`);
}

const protectedFiles = [
  'robots.txt', '_headers', 'src/worker.js',
  '.github/workflows/qa-visual.yml', 'scripts/qa_playwright.mjs',
  'brand-icon-light.png', 'brand-icon-dark.png',
];
const changedFiles = execSync('git diff --name-only main', { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
for (const pf of protectedFiles) {
  check(!changedFiles.includes(pf), `[GATE 5] Protected file modified: ${pf}`);
}

check(!fs.existsSync(path.join(ROOT, 'package.json')), '[GATE 5] Root package.json must not exist');
check(!fs.existsSync(path.join(ROOT, 'node_modules')), '[GATE 5] Root node_modules must not exist');

console.log(`[GATE 5] Regression: HTML=${htmlFiles.length}/67, scriptErr=${scriptErr}, jsonLdErr=${jsonLdErr}, minFont=${minFont}px, sitemap=${sitemapUrls}/28, brokenLinks=${brokenLinks.length}, caPub=${caPubCount}/67, briefingNoindex=${briefingNoindex}/${briefingTotal}, adSlot=${adSlotCount}, GNB=${navLinks}/7, lightImgs=${lightInGuides.length + lightInRaw.length}, webp=15+15, protected=untouched, rootClean=OK`);

console.log('');
console.log(`Passed checks: ${passed}, Failures: ${failures.length}`);
if (failures.length > 0) {
  for (const f of failures) console.error('  [FAIL]', f);
  process.exit(1);
}
console.log('VERIFY_TICKET_4E2_OK');
