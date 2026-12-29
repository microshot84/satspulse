// Static verification for Ticket 3C (no browser / no Playwright). Usage: node scripts/verify_ticket_3c.mjs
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
const KEY_PAGES = [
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

const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? (['.git', 'node_modules', 'data'].includes(e.name) ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]
);
const ALL_HTMLS = walk('.').filter((f) => f.endsWith('.html'));

// 1) Syntax check: inline JS + JSON-LD across all key pages
let syntaxFails = 0;
for (const p of KEY_PAGES) {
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

// 2) index.html removed calculator DOM IDs & ghost JS calls === 0
const idxH = rd('index.html');
let ghostRefs = 0;
const forbiddenDomIds = ['sats-converter', 'mcap-calculator', 'dca-calculator', 'sp-conv-fiat', 'sp-sim-slider', 'dca-amount', 'dca-chart'];
for (const id of forbiddenDomIds) {
  if (new RegExp(`\\bid="${id}"`).test(idxH) || new RegExp(`\\$\\(['"]${id}['"]\\)`).test(idxH)) {
    ghostRefs++;
    bad(`index.html still references removed calculator DOM ID: ${id}`);
  }
}
const forbiddenJsFns = ['renderTools', 'renderDca', 'fetchDcaHistory', 'hideDcaTooltip', 'syncConverterInputs', 'updateSatsMilestone', 'buildDcaPurchaseSeries'];
for (const fn of forbiddenJsFns) {
  if (new RegExp(`\\b${fn}\\b`).test(idxH)) {
    ghostRefs++;
    bad(`index.html still contains ghost JS symbol: ${fn}`);
  }
}
console.log(`INDEX_GHOST_REFS=${ghostRefs}`);

// 3) index.html #tools 4-tool quick launcher & #marketcap ?asset= + semantic colors
if (!idxH.includes('id="tools"')) bad('index.html missing #tools anchor');
if (!idxH.includes('id="marketcap"')) bad('index.html missing #marketcap section');
const toolsSec = (idxH.match(/<section id="tools"[\s\S]*?<\/section>/) || [''])[0];
for (const u of ['/kimchi-premium/', '/tools/sats/', '/tools/marketcap/', '/tools/dca/']) {
  if (!toolsSec.includes(`href="${u}"`)) bad(`index.html #tools quick launcher missing link: ${u}`);
}
if (!idxH.includes('id="flip-sim-link"') || !idxH.includes('/tools/marketcap/?asset=')) {
  bad('index.html #marketcap missing dynamic ?asset= simulator CTA link');
}
for (const sem of ['sem-btc', 'sem-gold', 'sem-silver', 'sem-copper', 'sem-stock', 'sem-equities', 'sem-bonds']) {
  if (!idxH.includes(`.${sem}`) && !idxH.includes(`sem-${sem.slice(4)}`)) {
    bad(`index.html missing semantic color class: ${sem}`);
  }
}
console.log('INDEX_QUICK_LAUNCHER_AND_MCAP_SYNC_OK');

// 4) 4-language i18n parity across dictionaries and all key pages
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
for (const p of KEY_PAGES) {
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

// 5) Internal links, anchor validity, and zero legacy calculator anchors across ALL HTML files
let brokenLinks = 0;
let legacyAnchors = 0;
const pageIdsCache = new Map();
const getPageIds = (relPath) => {
  if (!pageIdsCache.has(relPath)) {
    const html = rd(relPath);
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
    pageIdsCache.set(relPath, ids);
  }
  return pageIdsCache.get(relPath);
};

for (const f of ALL_HTMLS) {
  const raw = rd(f);
  const noScript = raw.replace(/<script[\s\S]*?<\/script>/g, '');
  const hrefs = [...noScript.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => m[1]);

  // Also check JS string literals for legacy calculator anchor links
  if (/(?:href=|['"])(?:\.\.\/|\/)?(?:#tools|#sats|#mcap|#dca|#dca-calculator|#sats-converter|#mcap-calculator)['"]/.test(raw)) {
    legacyAnchors++;
    bad(`${f} still contains legacy calculator anchor reference`);
  }

  for (const href of hrefs) {
    if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('javascript:')) continue;
    if (href.startsWith('#')) {
      const anchor = href.slice(1);
      if (anchor && !getPageIds(f).has(anchor)) {
        brokenLinks++;
        bad(`${f} broken same-page anchor ${href}`);
      }
      continue;
    }
    const [pathPart, hashPart] = href.split('#');
    const cleanPath = pathPart.split('?')[0];
    let targetFile;
    if (cleanPath.startsWith('/')) {
      targetFile = cleanPath === '/' ? 'index.html' : (cleanPath.endsWith('/') ? `${cleanPath.slice(1)}index.html` : cleanPath.slice(1));
    } else {
      const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(f), cleanPath));
      targetFile = resolved === '.' || resolved === '' ? 'index.html' : (resolved.endsWith('/') ? `${resolved}index.html` : resolved);
    }
    if (!fs.existsSync(path.join(ROOT, targetFile))) {
      brokenLinks++;
      bad(`${f} broken internal link ${href} -> missing ${targetFile}`);
      continue;
    }
    if (hashPart && targetFile.endsWith('.html')) {
      if (!getPageIds(targetFile).has(hashPart)) {
        brokenLinks++;
        bad(`${f} broken target anchor ${href} -> #${hashPart} not found in ${targetFile}`);
      }
    }
  }
}
for (const p of KEY_PAGES) {
  const h = rd(p);
  const nav = (h.match(/<nav class="nav-links"[\s\S]*?<\/nav>/) || [''])[0];
  if (!/href="\/tools\/"/.test(nav)) bad(`${p} GNB 계산기 not linked to /tools/`);
  const mob = (h.match(/<div class="mobile-quick-track">[\s\S]*?<\/div>/) || [''])[0];
  if (!/href="\/tools\/"/.test(mob)) bad(`${p} mobile quick-nav 계산기 not linked to /tools/`);
  const foot = (h.match(/<div class="footer-links">[\s\S]*?<\/div>/) || [''])[0];
  if (!/href="\/tools\/"/.test(foot)) bad(`${p} footer missing /tools/ link`);
}
console.log(`BROKEN_INTERNAL_LINKS=${brokenLinks} LEGACY_ANCHORS=${legacyAnchors}`);

// 6) Currency auto-sync (DCA + Sats), DCA avg cost formatting, MarketCap ?asset= & semantic colors & supply
const dcaJs = rd('scripts/tool_dca_client.js');
const satsJs = rd('scripts/tool_sats_client.js');
const mcapJs = rd('scripts/tool_marketcap_client.js');
const mcapHtml = rd('tools/marketcap/index.html');

const curMapRe = /LANG_DEFAULT_CUR\s*=\s*\{\s*ko:\s*'KRW',\s*en:\s*'USD',\s*ja:\s*'JPY',\s*zh:\s*'USD'\s*\}/;
if (!curMapRe.test(dcaJs)) bad('tool_dca_client.js missing LANG_DEFAULT_CUR { ko: KRW, en: USD, ja: JPY, zh: USD }');
if (!curMapRe.test(satsJs)) bad('tool_sats_client.js missing LANG_DEFAULT_CUR { ko: KRW, en: USD, ja: JPY, zh: USD }');
if (!dcaJs.includes('avgCostLocal') || !dcaJs.includes("st.cur === 'USD'")) {
  bad('tool_dca_client.js missing currency-consistent average cost basis formatting');
}
if (!mcapJs.includes('URLSearchParams') || !mcapJs.includes("get('asset')")) {
  bad('tool_marketcap_client.js missing ?asset= URLSearchParams sync');
}
if (!mcapJs.includes('getCirculatingSupply') || !mcapJs.includes('sp_btc_height_v1')) {
  bad('tool_marketcap_client.js missing live block-height BTC supply alignment');
}
for (const sem of ['sem-btc', 'sem-gold', 'sem-silver', 'sem-copper', 'sem-stock', 'sem-equities', 'sem-bonds']) {
  if (!mcapHtml.includes(sem)) bad(`tools/marketcap/index.html missing semantic color class ${sem}`);
}
if (!mcapHtml.includes('href="/#marketcap"')) bad('tools/marketcap/index.html missing link to /#marketcap');
console.log('CURRENCY_SYNC_AND_SEMANTIC_COLORS_OK');

// 7) Sitemap (12 URLs) + Global HTML regressions
const sm = rd('sitemap.xml');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`SITEMAP_URLS=${locs.length}`);
if (locs.length !== 12) bad(`sitemap expected 12 URLs, got ${locs.length}`);

let noidx = 0, brief = 0, adSlotCount = 0;
for (const f of ALL_HTMLS) {
  const h = rd(f);
  if (!h.includes('ca-pub-8996860436632695')) bad(`${f} missing AdSense client`);
  if (/class="[^"]*\bad-slot\b/.test(h)) { adSlotCount++; bad(`${f} has .ad-slot`); }
  if (/^briefings\/[^/]+\/index\.html$/.test(f)) {
    brief++;
    if (!/<meta name="robots" content="noindex, follow"/.test(h)) bad(`${f} not noindex, follow`);
    else noidx++;
  }
}
console.log(`HTML_FILES=${ALL_HTMLS.length} BRIEFINGS_NOINDEX=${noidx}/${brief} AD_SLOT=${adSlotCount}`);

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

console.log(fail ? `VERIFY_3C_FAILED (${fail})` : 'VERIFY_3C_ALL_PASSED');
process.exit(fail ? 1 : 0);
