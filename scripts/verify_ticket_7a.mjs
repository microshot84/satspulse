#!/usr/bin/env node
/**
 * SatsPulse Ticket 7A Verification Suite (Static QA — Zero Playwright/Chromium)
 *
 * 6 Mandatory FAIL Gates:
 *  [GATE 1] Email Security Gate: 0 @gmail.com across all HTML & public scripts; contact@satspulse.net present on /, /about/, /privacy/
 *  [GATE 2] Footer Copyright Year Gate: © 2026–2027 across all HTML files (0 standalone © 2026) + auto-year logic in render_pages.mjs
 *  [GATE 3] #briefing 360px Overflow Guard & 3 Live Progress Bars Gate (pulse beacon, shimmer, 15s tick flash, prefers-reduced-motion)
 *  [GATE 4] Site-Wide Mobile Tables (15 guides + 4 tools + /about/ + /), <wbr> safety, 2-row centered gauges, /tools/ DCA badge
 *  [GATE 5] 0 WARN Baseline Guard: 0 visible font-size < 12px, touch targets >= 32px, 7 protected files untouched, clean repo root
 *  [GATE 6] 100% Regression Pass across all 6 existing verification suites
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

let totalChecks = 0;
let passedChecks = 0;
const failures = [];

function check(cond, msg) {
  totalChecks += 1;
  if (cond) {
    passedChecks += 1;
  } else {
    failures.push(msg);
  }
}

function walkFiles(dir, predicate, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'qa-artifacts') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, out);
    } else if (predicate(full, entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const allHtmlFiles = walkFiles(ROOT, (_full, name) => name.endsWith('.html')).sort();
const publicScriptFiles = walkFiles(path.join(ROOT, 'scripts'), (full, name) => {
  if (!name.endsWith('.js') && !name.endsWith('.mjs')) return false;
  if (name.startsWith('verify_') || name === 'qa_playwright.mjs') return false;
  return fs.statSync(full).isFile();
}).sort();

console.log('=== [GATE 1] Email Security Gate ===');
const gmailHits = [];
for (const f of [...allHtmlFiles, ...publicScriptFiles]) {
  const txt = fs.readFileSync(f, 'utf8');
  if (/@gmail\.com/i.test(txt)) {
    gmailHits.push(path.relative(ROOT, f));
  }
}
check(gmailHits.length === 0, `[GATE 1] Remaining @gmail.com found in: ${gmailHits.join(', ')}`);

const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const aboutHtml = fs.readFileSync(path.join(ROOT, 'about/index.html'), 'utf8');
const privacyHtml = fs.readFileSync(path.join(ROOT, 'privacy/index.html'), 'utf8');

check(indexHtml.includes('contact@satspulse.net'), '[GATE 1] index.html missing contact@satspulse.net');
check(aboutHtml.includes('contact@satspulse.net') && aboutHtml.includes('mailto:contact@satspulse.net'), '[GATE 1] about/index.html missing contact@satspulse.net or mailto:');
check(privacyHtml.includes('contact@satspulse.net'), '[GATE 1] privacy/index.html missing contact@satspulse.net');
console.log(`  GATE 1 scanned ${allHtmlFiles.length} HTML + ${publicScriptFiles.length} public script files (gmail hits=${gmailHits.length}).`);

console.log('\n=== [GATE 2] Footer Copyright Year Gate (© 2026–2027) ===');
const missingRangeYear = [];
const standalone2026 = [];
for (const f of allHtmlFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f);
  if (!txt.includes('© 2026–2027')) missingRangeYear.push(rel);
  if (/©\s*2026(?![–-])/.test(txt)) standalone2026.push(rel);
}
check(allHtmlFiles.length >= 69, `[GATE 2] Expected >= 69 HTML files, found ${allHtmlFiles.length}`);
check(missingRangeYear.length === 0, `[GATE 2] HTML files missing "© 2026–2027": ${missingRangeYear.slice(0, 10).join(', ')}`);
check(standalone2026.length === 0, `[GATE 2] HTML files still containing standalone "© 2026": ${standalone2026.slice(0, 10).join(', ')}`);

const renderPagesSrc = fs.readFileSync(path.join(ROOT, 'scripts/render_pages.mjs'), 'utf8');
check(
  /const\s+CURRENT_YEAR\s*=\s*Math\.max\(2027,\s*new Date\(\)\.getFullYear\(\)\)/.test(renderPagesSrc) &&
  /const\s+COPYRIGHT_YEAR\s*=/.test(renderPagesSrc),
  '[GATE 2] render_pages.mjs missing automatic CURRENT_YEAR / COPYRIGHT_YEAR logic'
);
console.log(`  GATE 2 verified © 2026–2027 across ${allHtmlFiles.length} HTML files (standalone © 2026=${standalone2026.length}).`);

console.log('\n=== [GATE 3] #briefing 360px Overflow Guard & 3 Live Progress Bars Gate ===');
check(/\.briefing-layout\s*\{[^}]*minmax\(0,\s*2fr\)\s+minmax\(0,\s*1fr\)/s.test(indexHtml), '[GATE 3] index.html .briefing-layout desktop missing minmax(0, ...)');
check(/@media\s*\(max-width:\s*980px\)\s*\{[\s\S]*?\.briefing-layout\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\)/s.test(indexHtml), '[GATE 3] index.html .briefing-layout mobile missing minmax(0, 1fr)');
check(/\.briefing-layout\s*>\s*\*[\s\S]*?min-width:\s*0;[\s\S]*?max-width:\s*100%;[\s\S]*?box-sizing:\s*border-box;/s.test(indexHtml), '[GATE 3] index.html #briefing children missing min-width: 0 / max-width: 100% / box-sizing');
check(/\.source-chip\s*\{[^}]*min-width:\s*0;[^}]*max-width:\s*100%;/s.test(indexHtml), '[GATE 3] index.html .source-chip missing min-width: 0 / max-width: 100%');
check(/\.source-chip span\s*\{[^}]*white-space:\s*normal;[^}]*overflow-wrap:\s*anywhere;/s.test(indexHtml), '[GATE 3] index.html mobile .source-chip span missing safe wrap');
check(/\.level-row\s*\{[^}]*flex-wrap:\s*wrap;[^}]*min-width:\s*0;/s.test(indexHtml), '[GATE 3] index.html .level-row missing flex-wrap/min-width: 0');
check(/\.kv-row\s*\{[^}]*flex-wrap:\s*wrap;[^}]*min-width:\s*0;/s.test(indexHtml), '[GATE 3] index.html .kv-row missing flex-wrap/min-width: 0');
check(/\.hub-grid\s*\{[^}]*minmax\(0,\s*1fr\)/s.test(renderPagesSrc) && /\.step-grid\s*\{[^}]*minmax\(0,\s*1fr\)/s.test(renderPagesSrc), '[GATE 3] render_pages.mjs missing minmax(0, 1fr) guards for /briefings/ and /weekly/');

// 3 Live Progress Bars
check(indexHtml.includes('id="range-bar-track"') && indexHtml.includes('id="range-bar"'), '[GATE 3] Missing live range-bar track/fill');
check(indexHtml.includes('id="fng-bar-track"') && indexHtml.includes('id="fng-bar"'), '[GATE 3] Missing live fng-bar track/fill');
check(indexHtml.includes('id="btc-ath-bar-track"') && indexHtml.includes('id="btc-ath-bar"'), '[GATE 3] Missing live btc-ath-bar track/fill');
check((indexHtml.match(/class="bar-beacon"/g) || []).length === 3, '[GATE 3] Expected exactly 3 .bar-beacon elements for the 3 live progress bars');
check(/@keyframes\s+barShimmer\b/.test(indexHtml) && /@keyframes\s+barBeaconPulse\b/.test(indexHtml) && /@keyframes\s+barTickFlash\b/.test(indexHtml), '[GATE 3] Missing barShimmer / barBeaconPulse / barTickFlash keyframes');
check(/triggerLiveBarsTickFlash\(\)/.test(indexHtml) && /setLiveBarProgress\(/.test(indexHtml), '[GATE 3] Missing setLiveBarProgress / triggerLiveBarsTickFlash JS wiring');
check(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\.bar-fill\.is-live-fill::after[\s\S]*?animation:\s*none/s.test(indexHtml), '[GATE 3] Missing prefers-reduced-motion guard for live progress bars');
console.log('  GATE 3 verified #briefing 360px grid/flex guards & 3 live progress bars.');

console.log('\n=== [GATE 4] Mobile Tables, <wbr>, Vertical Gauges & /tools/ DCA Badge Gate ===');
const guidesCssSrc = fs.readFileSync(path.join(ROOT, 'scripts/guides_shared_css.mjs'), 'utf8');
const toolsCssSrc = fs.readFileSync(path.join(ROOT, 'scripts/tools_shared_css.mjs'), 'utf8');
const kimpPageSrc = fs.readFileSync(path.join(ROOT, 'scripts/kimchi_premium_page.mjs'), 'utf8');

// Tables: wrappers, column-count min-widths, no break-all / overflow-wrap: anywhere on table cells
check(/\.gd-table\.is-cols-3\s*\{\s*min-width:\s*520px;/.test(guidesCssSrc), '[GATE 4] guides_shared_css missing .gd-table.is-cols-3 min-width: 520px');
check(/\.gd-table\.is-cols-4\s*\{\s*min-width:\s*680px;/.test(guidesCssSrc), '[GATE 4] guides_shared_css missing .gd-table.is-cols-4 min-width: 680px');
check(/\.gd-table\.is-cols-5[^{]*\{\s*min-width:\s*820px;/.test(guidesCssSrc), '[GATE 4] guides_shared_css missing .gd-table.is-cols-5 min-width: 820px');
check(!/\.gd-table\s+th,\s*\.gd-table\s+td\s*\{[^}]*(?:word-break:\s*break-all|overflow-wrap:\s*anywhere)/s.test(guidesCssSrc), '[GATE 4] guides_shared_css still breaks table cells character-by-character');
check(/\.kp-table\.is-cols-4\s*\{\s*min-width:\s*680px;/.test(toolsCssSrc) && /\.kp-table\.is-cols-4\s*\{\s*min-width:\s*680px;/.test(kimpPageSrc), '[GATE 4] tools CSS missing .kp-table.is-cols-4 min-width: 680px');
check(!/\.kp-table\s+th:nth-child\(4\)[^{]*display:\s*none/.test(kimpPageSrc), '[GATE 4] kimchi_premium_page.mjs should no longer hide 4th column on mobile');

// Check all 15 guide HTML pages + 4 tool pages + about + index have table wrappers, min-width classes, swipe hints
const guideHtmlFiles = walkFiles(path.join(ROOT, 'guides'), (full, name) => name === 'index.html' && full !== path.join(ROOT, 'guides/index.html')).sort();
check(guideHtmlFiles.length === 15, `[GATE 4] Expected 15 guide pages, found ${guideHtmlFiles.length}`);

let wbrTotal = 0;
const wbrBadHits = [];
for (const gf of guideHtmlFiles) {
  const html = fs.readFileSync(gf, 'utf8');
  const rel = path.relative(ROOT, gf);
  check(html.includes('class="sp-table-hint"'), `[GATE 4] ${rel} missing mobile .sp-table-hint`);
  check(html.includes('class="gd-table-wrap table-wrap"'), `[GATE 4] ${rel} missing .gd-table-wrap.table-wrap`);
  check(/<table class="gd-table is-cols-[345]">/.test(html), `[GATE 4] ${rel} missing column-count class on .gd-table`);
  check(html.includes('class="gd-meta-item"') && !html.includes('class="gd-meta-dot"'), `[GATE 4] ${rel} .gd-meta should use .gd-meta-item without orphan .gd-meta-dot`);

  const mainMatch = html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i);
  const bodyOnly = mainMatch ? mainMatch[0] : '';
  const wbrCount = (bodyOnly.match(/<wbr>/g) || []).length;
  wbrTotal += wbrCount;
  check(wbrCount > 0, `[GATE 4] ${rel} has 0 <wbr> tags in SSR main body`);

  // Ensure <wbr> never leaked into HTML attributes, URLs, <code>, or <th>/<td>
  if (/<[^>]+<wbr>[^>]*>/.test(bodyOnly)) wbrBadHits.push(`${rel}: <wbr> inside HTML tag/attr`);
  if (/https?:\/\/[^\s<"']*<wbr>/i.test(bodyOnly)) wbrBadHits.push(`${rel}: <wbr> inside URL`);
  const codeBlocks = bodyOnly.match(/<code\b[^>]*>[\s\S]*?<\/code>/gi) || [];
  if (codeBlocks.some((c) => c.includes('<wbr>'))) wbrBadHits.push(`${rel}: <wbr> inside <code>`);
  const tdBlocks = bodyOnly.match(/<(?:th|td)\b[^>]*>[\s\S]*?<\/(?:th|td)>/gi) || [];
  if (tdBlocks.some((c) => c.includes('<wbr>'))) wbrBadHits.push(`${rel}: <wbr> inside table cell`);
}
check(wbrBadHits.length === 0, `[GATE 4] Unsafe <wbr> placement: ${wbrBadHits.join('; ')}`);

const toolPages = ['tools/sats/index.html', 'tools/dca/index.html', 'tools/marketcap/index.html', 'kimchi-premium/index.html'];
for (const tp of toolPages) {
  const html = fs.readFileSync(path.join(ROOT, tp), 'utf8');
  check(html.includes('class="sp-table-hint"'), `[GATE 4] ${tp} missing .sp-table-hint`);
  check(html.includes('class="kp-table-wrap"') && html.includes('class="kp-table is-cols-4"'), `[GATE 4] ${tp} missing .kp-table-wrap or is-cols-4`);
}
check(aboutHtml.includes('class="sp-table-hint"') && aboutHtml.includes('<table class="is-cols-4">'), '[GATE 4] about/index.html missing swipe hint or is-cols-4');
check(indexHtml.includes('class="sp-table-hint"') && indexHtml.includes('<table class="is-cols-4">'), '[GATE 4] index.html missing swipe hint or is-cols-4');

// /tools/ DCA badge
const toolsHubHtml = fs.readFileSync(path.join(ROOT, 'tools/index.html'), 'utf8');
check(
  toolsHubHtml.includes('pill-orange') && toolsHubHtml.includes('pill-blue') &&
  toolsHubHtml.includes('pill-green') && toolsHubHtml.includes('pill-purple'),
  '[GATE 4] /tools/index.html missing one of the 4 semantic pill classes (orange/blue/green/purple)'
);
check(!/class="tl-hub-card"[\s\S]*?pill-gray/.test(toolsHubHtml), '[GATE 4] /tools/index.html tool hub card still uses pill-gray');
check(toolsHubHtml.includes('--purple:') && toolsHubHtml.includes('.pill-purple'), '[GATE 4] /tools/index.html missing --purple / .pill-purple CSS');

// Gauges vertical 2-row centered layout & guide 04 dedup
check(/\.gd-gauge-readout\s*\{[^}]*flex-direction:\s*column;[^}]*align-items:\s*center;[^}]*text-align:\s*center;/s.test(guidesCssSrc), '[GATE 4] .gd-gauge-readout missing vertical 2-row centered flex layout');
const g04Src = fs.readFileSync(path.join(ROOT, 'scripts/guides_data/guide_04_fear_greed.mjs'), 'utf8');
check(!/valueLabel:\s*'[^']*[（(]46[)）]'/.test(g04Src), '[GATE 4] guide_04_fear_greed.mjs still has duplicate (46) in valueLabel');
console.log(`  GATE 4 verified 15 guides (total SSR <wbr>=${wbrTotal}, unsafe=0), 4 tools, /about/, /, /tools/ badges & vertical gauges.`);

console.log('\n=== [GATE 5] 0 WARN Baseline Guard (Font >= 12px, Touch >= 32px, Protected Files, Clean Root) ===');
const tinyFontHits = [];
const fontCheckTargets = [
  ...allHtmlFiles,
  path.join(ROOT, 'scripts/render_pages.mjs'),
  path.join(ROOT, 'scripts/guides_shared_css.mjs'),
  path.join(ROOT, 'scripts/tools_shared_css.mjs'),
  path.join(ROOT, 'scripts/kimchi_premium_page.mjs'),
];
for (const f of fontCheckTargets) {
  const txt = fs.readFileSync(f, 'utf8');
  const stylePortion = f.endsWith('.html') ? (txt.match(/<style\b[^>]*>[\s\S]*?<\/style>|style="[^"]*"/gi) || []).join('\n') : txt;
  const matches = stylePortion.match(/font-size\s*:\s*([0-9]+(?:\.[0-9]+)?)px/gi) || [];
  for (const m of matches) {
    const val = parseFloat(m.replace(/.*:\s*/, ''));
    if (Number.isFinite(val) && val > 0 && val < 12) {
      tinyFontHits.push(`${path.relative(ROOT, f)}: ${m}`);
    }
  }
}
check(tinyFontHits.length === 0, `[GATE 5] Found font-size < 12px (${tinyFontHits.length}): ${tinyFontHits.slice(0, 10).join(', ')}`);
check(/\.btn\s*\{[^}]*min-height:\s*3[2-9]px/s.test(renderPagesSrc), '[GATE 5] render_pages.mjs .btn missing min-height >= 32px');
check(/\.source-chip\s*\{[^}]*min-height:\s*3[2-9]px/s.test(indexHtml), '[GATE 5] index.html .source-chip missing min-height >= 32px');
check(!fs.existsSync(path.join(ROOT, 'package.json')), '[GATE 5] Repo root must NOT have package.json');
check(!fs.existsSync(path.join(ROOT, 'node_modules')), '[GATE 5] Repo root must NOT have node_modules');

const PROTECTED = [
  'robots.txt', '_headers', 'src/worker.js', '.github/workflows/qa-visual.yml',
  'scripts/qa_playwright.mjs', 'brand-icon-light.png', 'brand-icon-dark.png',
];
const diffRes = spawnSync('git', ['diff', '--name-only', 'main'], { cwd: ROOT, encoding: 'utf8' });
const changedFiles = (diffRes.stdout || '').split('\n').map((s) => s.trim()).filter(Boolean);
for (const pf of PROTECTED) {
  check(!changedFiles.includes(pf), `[GATE 5] Protected file was modified: ${pf}`);
}
console.log(`  GATE 5 verified 0 tiny fonts across ${fontCheckTargets.length} targets, touch targets, 7 protected files untouched, clean root.`);

console.log('\n=== [GATE 6] Existing 6 Verification Suites 100% Regression ===');
const SUITES = [
  'scripts/audit_guides_facts.mjs',
  'scripts/audit_guides_deep.mjs',
  'scripts/verify_ticket_5a.mjs',
  'scripts/verify_ticket_5b.mjs',
  'scripts/verify_ticket_5c_full_qa.mjs',
  'scripts/verify_ticket_6b.mjs',
];
for (const s of SUITES) {
  const res = spawnSync(process.execPath, [path.join(ROOT, s)], { cwd: ROOT, encoding: 'utf8' });
  const ok = res.status === 0;
  const lastLine = (res.stdout || res.stderr || '').trim().split('\n').slice(-1)[0] || '';
  console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${s} -> ${lastLine}`);
  check(ok, `[GATE 6] Regression suite failed: ${s}\n${res.stdout}\n${res.stderr}`);
}

console.log('\n============================================================');
if (failures.length > 0) {
  console.error(`[verify_ticket_7a] FAILED: ${passedChecks}/${totalChecks} checks passed, ${failures.length} failed.`);
  for (const f of failures) {
    console.error('FAIL:', f);
  }
  process.exit(1);
}
console.log(`[verify_ticket_7a] ALL PASS (${passedChecks}/${totalChecks} checks, 0 warnings, 0 failures).`);
console.log('VERIFY_TICKET_7A_OK');
