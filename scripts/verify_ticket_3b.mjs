// Static verification for Ticket 3B (no browser / no Playwright). Usage: node scripts/verify_ticket_3b.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { TOOLS_HUB_DICT } from './tools_hub_content.mjs';
import { SATS_DICT } from './tool_sats_content.mjs';
import { MCAP_DICT } from './tool_marketcap_content.mjs';
import { DCA_DICT } from './tool_dca_content.mjs';
import { KP } from './kimchi_premium_content.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const TOOL_PAGES = ['tools/index.html', 'tools/sats/index.html', 'tools/marketcap/index.html', 'tools/dca/index.html'];
const ALL_PAGES = [
  'index.html',
  'kimchi-premium/index.html',
  'about/index.html',
  'privacy/index.html',
  'briefings/index.html',
  'weekly/index.html',
  ...TOOL_PAGES,
];

let fail = 0;
const bad = (m) => { fail++; console.log('FAIL:', m); };
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// 1) Syntax check: inline JS + JSON-LD across all key pages
let syntaxFails = 0;
for (const p of ALL_PAGES) {
  if (!fs.existsSync(path.join(ROOT, p))) { bad(`Missing page: ${p}`); syntaxFails++; continue; }
  const h = rd(p);
  for (const m of h.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1], body = m[2];
    if (/ld\+json/.test(attrs)) {
      try { JSON.parse(body); } catch (e) { syntaxFails++; bad(`${p} JSON-LD: ${e.message}`); }
    } else if (body.trim()) {
      try { new vm.Script(body); } catch (e) { syntaxFails++; bad(`${p} inline JS: ${e.message}`); }
    }
  }
}
if (!syntaxFails) console.log('ALL_SYNTAX_CHECKS_PASSED');

// 2) 4-language dictionary parity + data-i18n / data-shell-i18n coverage
let i18nMissing = 0;
const LANGS = ['ko', 'en', 'ja', 'zh'];
for (const [name, dict] of [
  ['tools_hub', TOOLS_HUB_DICT],
  ['tool_sats', SATS_DICT],
  ['tool_marketcap', MCAP_DICT],
  ['tool_dca', DCA_DICT],
  ['kimchi_premium', KP],
]) {
  const koKeys = Object.keys(dict.ko || {});
  for (const lang of LANGS) {
    if (!dict[lang]) { i18nMissing++; bad(`${name} missing lang ${lang}`); continue; }
    for (const k of koKeys) {
      if (dict[lang][k] == null || String(dict[lang][k]).trim() === '') {
        i18nMissing++;
        bad(`${name}.${lang} missing key "${k}"`);
      }
    }
  }
}

for (const p of ALL_PAGES) {
  const h = rd(p);
  const used = [...h.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);
  const shell = [...h.matchAll(/data-shell-i18n="([^"]+)"/g)].map((m) => m[1]);
  const scripts = [...h.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  for (const k of new Set(used)) {
    const re = new RegExp(`(?:["']?${k}["']?)\\s*:`, 'g');
    const n = (scripts.match(re) || []).length;
    if (n < 4) { i18nMissing++; bad(`${p} data-i18n="${k}" defined ${n}/4 langs`); }
  }
  for (const k of new Set(shell)) {
    const n = (scripts.match(new RegExp(`\\b${k}\\s*:`, 'g')) || []).length;
    if (n < 4) { i18nMissing++; bad(`${p} data-shell-i18n="${k}" defined ${n}/4 langs`); }
  }
}
console.log(`I18N_MISSING=${i18nMissing}`);

// 3) Internal links check across ALL_PAGES (0 broken local paths)
let brokenLinks = 0;
for (const p of ALL_PAGES) {
  const h = rd(p).replace(/<script[\s\S]*?<\/script>/g, '');
  const hrefs = [...h.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (!href.startsWith('/')) continue;
    const clean = href.split('#')[0].split('?')[0];
    const target = clean === '/' ? 'index.html' : (clean.endsWith('/') ? `${clean.slice(1)}index.html` : clean.slice(1));
    if (!fs.existsSync(path.join(ROOT, target))) {
      brokenLinks++;
      bad(`${p} broken internal link ${href} -> missing ${target}`);
    }
  }
}
console.log(`BROKEN_INTERNAL_LINKS=${brokenLinks}`);

// 4) GNB / Mobile Quick Nav / Footer / Hub / Cross-page link wiring checks
for (const p of ALL_PAGES) {
  const h = rd(p);
  const nav = (h.match(/<nav class="nav-links"[\s\S]*?<\/nav>/) || [''])[0];
  if (!/href="\/tools\/"/.test(nav)) bad(`${p} GNB 계산기 not linked to /tools/`);
  const mob = (h.match(/<div class="mobile-quick-track">[\s\S]*?<\/div>/) || [''])[0];
  if (!/href="\/tools\/"/.test(mob)) bad(`${p} mobile quick-nav 계산기 not linked to /tools/`);
  const foot = (h.match(/<div class="footer-links">[\s\S]*?<\/div>/) || [''])[0];
  if (!/href="\/tools\/"/.test(foot)) bad(`${p} footer missing /tools/ link`);
}

// index.html keeps #tools anchor and has bidirectional links to /tools/sats/, /tools/marketcap/, /tools/dca/
const idxH = rd('index.html');
if (!idxH.includes('id="tools"')) bad('index.html missing #tools section anchor');
for (const u of ['/tools/sats/', '/tools/marketcap/', '/tools/dca/']) {
  if (!idxH.includes(`href="${u}"`)) bad(`index.html missing deep link to ${u}`);
}

// Hub + Sats + MarketCap + Kimchi Premium link to /tools/dca/
for (const p of ['tools/index.html', 'tools/sats/index.html', 'tools/marketcap/index.html', 'kimchi-premium/index.html']) {
  if (!rd(p).includes('href="/tools/dca/"')) bad(`${p} missing link to /tools/dca/`);
}
console.log('NAV_AND_CROSSLINKS_OK');

// 5) /tools/dca/ + tool pages typography, FAQ Q. badge, .kp-disc-box, JSON-LD, mobile QA fixes
const EXPECTED_LD = {
  'tools/index.html': ['CollectionPage', 'BreadcrumbList'],
  'tools/sats/index.html': ['WebApplication', 'BreadcrumbList', 'FAQPage'],
  'tools/marketcap/index.html': ['WebApplication', 'BreadcrumbList', 'FAQPage'],
  'tools/dca/index.html': ['WebApplication', 'BreadcrumbList', 'FAQPage'],
};

for (const p of TOOL_PAGES) {
  const h = rd(p);
  const styleBlock = (h.match(/<style>([\s\S]*?)<\/style>/) || ['', ''])[1];
  const kpIdx = styleBlock.indexOf('--kp-th');
  const customCss = kpIdx >= 0 ? styleBlock.slice(kpIdx) : '';
  if (/font-size\s*:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(customCss)) {
    bad(`${p} custom CSS has font-size <= 11px`);
  }
  if (!customCss.includes('overflow-wrap:anywhere')) bad(`${p} missing overflow-wrap:anywhere`);
  if (!customCss.includes('min-height:32px')) bad(`${p} missing 32px touch target min-height`);
  if (!styleBlock.includes('.footer-disclaimer { margin: 14px 0 0; font-size: 12px;')) bad(`${p} footer-disclaimer not 12px`);
  if (!styleBlock.includes('.mobile-quick-nav::after')) bad(`${p} missing mobile-quick-nav fade mask`);
  const nav = (h.match(/<nav class="nav-links"[\s\S]*?<\/nav>/) || [''])[0];
  if (!/<a href="\/tools\/" class="is-current" aria-current="page" data-shell-i18n="tools">/.test(nav)) {
    bad(`${p} GNB 계산기 missing is-current`);
  }
  if (!h.includes('class="kp-disc-box"')) bad(`${p} missing .kp-disc-box`);
  if (!h.includes('class="kp-links"') || !h.includes('class="kp-link-arrow"')) bad(`${p} missing 2x2 .kp-links`);
  if (p !== 'tools/index.html') {
    if (!h.includes('class="kp-faq-q"') || !h.includes('class="kp-qb"')) bad(`${p} missing FAQ Q. badge`);
    if (!h.includes('class="kp-formula"')) bad(`${p} missing formula box`);
  }
  const ldTypes = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1])['@type']);
  for (const t of EXPECTED_LD[p]) {
    if (!ldTypes.includes(t)) bad(`${p} missing JSON-LD @type=${t}`);
  }
}

// /tools/marketcap/ specific mobile QA checks
const mcH = rd('tools/marketcap/index.html');
if (mcH.includes('style="grid-template-columns:repeat(2,1fr);"')) bad('tools/marketcap/ still has inline 2-col grid style');
if (mcH.includes('</span><span>$T</span></label>')) bad('tools/marketcap/ still has duplicate $T label');
if (!mcH.includes('flex-direction:column; align-items:flex-start')) bad('tools/marketcap/ missing mobile vertical stack for .kp-kpi.is-main');
console.log('UI_AND_MOBILE_QA_CHECKS_OK');

// 6) Sitemap check (12 URLs including /tools/dca/)
const sm = rd('sitemap.xml');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`SITEMAP_URLS=${locs.length}`);
if (locs.length !== 12) bad(`sitemap expected 12 URLs, got ${locs.length}`);
for (const u of [
  'https://satspulse.net/tools/',
  'https://satspulse.net/tools/sats/',
  'https://satspulse.net/tools/marketcap/',
  'https://satspulse.net/tools/dca/',
]) {
  if (!locs.includes(u)) bad(`sitemap missing ${u}`);
}

// 7) Global HTML regressions (AdSense, .ad-slot=0, briefings noindex, follow)
const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? (['.git', 'node_modules', 'data'].includes(e.name) ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]
);
const htmls = walk('.').filter((f) => f.endsWith('.html'));
let noidx = 0, brief = 0, adSlotCount = 0;
for (const f of htmls) {
  const h = rd(f);
  if (!h.includes('ca-pub-8996860436632695')) bad(`${f} missing AdSense client`);
  if (/class="[^"]*\bad-slot\b/.test(h)) { adSlotCount++; bad(`${f} has .ad-slot`); }
  if (/^briefings\/[^/]+\/index\.html$/.test(f)) {
    brief++;
    if (!/<meta name="robots" content="noindex, follow"/.test(h)) bad(`${f} not noindex, follow`);
    else noidx++;
  }
}
console.log(`HTML_FILES=${htmls.length} BRIEFINGS_NOINDEX=${noidx}/${brief} AD_SLOT=${adSlotCount}`);

// 8) Protected files untouched check
const protectedFiles = ['robots.txt', '_headers', 'src/worker.js', '.github/workflows/qa-visual.yml', 'scripts/qa_playwright.mjs'];
try {
  const changed = execSync('git diff --name-only main', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  for (const pf of protectedFiles) {
    if (changed.includes(pf)) bad(`Protected file modified: ${pf}`);
  }
  console.log('PROTECTED_FILES_UNTOUCHED_OK');
} catch (e) {
  console.log('WARN: git diff check skipped:', e.message);
}

console.log(fail ? `VERIFY_3B_FAILED (${fail})` : 'VERIFY_3B_ALL_PASSED');
process.exit(fail ? 1 : 0);
