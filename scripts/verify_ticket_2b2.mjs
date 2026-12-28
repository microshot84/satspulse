// Static verification for Ticket 2B-2 (no browser). Usage: node scripts/verify_ticket_2b2.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PAGES = ['index.html', 'kimchi-premium/index.html', 'about/index.html', 'privacy/index.html', 'briefings/index.html', 'weekly/index.html'];
let fail = 0;
const bad = (m) => { fail++; console.log('FAIL', m); };
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// 1) syntax: inline JS + JSON-LD
for (const p of PAGES) {
  const h = rd(p);
  for (const m of h.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1], body = m[2];
    if (/ld\+json/.test(attrs)) { try { JSON.parse(body); } catch (e) { bad(`${p} JSON-LD: ${e.message}`); } }
    else if (body.trim()) { try { new vm.Script(body); } catch (e) { bad(`${p} inline JS: ${e.message}`); } }
  }
}
if (!fail) console.log('ALL_SYNTAX_CHECKS_PASSED');

// 2) i18n keys
function dictBlocks(src, re) { return re; }
let i18nMissing = 0;
for (const p of PAGES) {
  const h = rd(p);
  const used = [...h.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);
  const shell = [...h.matchAll(/data-shell-i18n="([^"]+)"/g)].map((m) => m[1]);
  const scripts = [...h.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  // keys defined as `key:` tokens per language block: check each key appears >= 4 times as a property (or in KP json) 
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

// 3) GNB / footer unified
const labelsOrder = [['/', 'dash'], ['kimchi-premium', 'kimchi'], ['#marketcap', 'mcap'], ['#tools', 'tools'], ['briefings', 'br'], ['weekly', 'wk'], ['about', 'about']];
for (const p of PAGES.filter((x) => !x.startsWith('briefings/') || true)) {
  const h = rd(p);
  const nav = (h.match(/<nav class="nav-links"[\s\S]*?<\/nav>/) || [''])[0];
  const hrefs = [...nav.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
  if (hrefs.length !== 7) bad(`${p} GNB items=${hrefs.length}`);
  labelsOrder.forEach(([frag], i) => { if (hrefs[i] === undefined || !(frag === '/' ? /^(\.\.\/|\/|#overview)$/.test(hrefs[i]) : hrefs[i].includes(frag))) bad(`${p} GNB[${i}]=${hrefs[i]} expected ~${frag}`); });
  if (!/nav-about-pill/.test(nav)) bad(`${p} missing about pill`);
  if (/nav-dash-btn"/.test(nav) || /← /.test(nav)) bad(`${p} legacy dashboard pill in GNB`);
  const mob = (h.match(/<div class="mobile-quick-track">[\s\S]*?<\/div>/) || [''])[0];
  if ([...mob.matchAll(/mobile-quick-chip/g)].length !== 7) bad(`${p} mobile quick nav chips != 7`);
  if (!/class="footer-links"/.test(h) || !/kimchi-premium\//.test((h.match(/<div class="footer-links">[\s\S]*?<\/div>/) || [''])[0])) bad(`${p} footer lacks kimchi link`);
}
// 4) index specifics
const idx = rd('index.html');
if (/kimp-hub-link/.test(idx)) bad('index.html still has kimp-hub-link'); else console.log('NO_KIMP_HUB_LINK_IN_CARD');
if (!/kimp-hub-pill/.test(idx) || !/USD\/KRW ₩\$\{state\.fx\.KRW\.toLocaleString\('en-US'/.test(idx)) bad('index header hub pill / comma fx missing'); else console.log('KO_HEADER_HUB_PILL_AND_FX_COMMA_OK');
for (const t of ['DXY range 95 ~ 110', 'BTC.D range 40% ~ 70%', 'is-clamp']) if (!idx.includes(t)) bad('index missing ' + t);
// 5) kimchi page
const kp = rd('kimchi-premium/index.html');
for (const t of ['kp-faq-q', 'kp-qb', 'kp-link-arrow', 'kp-disc-box', 'fFx(nv.fx)']) if (!(kp.includes(t))) bad('kimchi missing ' + t);
if (/btn btn-primary" href="\/"/.test(kp)) bad('kimchi related still has primary button');
if (/font-size:(?:9|10|11)(?:\.\d+)?px/.test(kp.split('</style>')[0].split('.kp-hero')[1] || '')) bad('kimchi KP css has <12px font');
if (/font-size="(?:9|10|11)"/.test(kp)) bad('kimchi svg font <12');
// 6) regressions
const sm = rd('sitemap.xml'); const urls = (sm.match(/<loc>/g) || []).length; console.log(`SITEMAP_URLS=${urls}`); if (urls !== 8) bad('sitemap != 8');
const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (['.git', 'node_modules', 'data'].includes(e.name) ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]);
const htmls = walk('.').filter((f) => f.endsWith('.html'));
let noidx = 0, brief = 0;
for (const f of htmls) {
  const h = rd(f);
  if (!h.includes('ca-pub-8996860436632695')) bad(`${f} missing AdSense client`);
  if (/class="[^"]*\bad-slot\b/.test(h)) bad(`${f} has .ad-slot`);
  if (/^briefings\/[^/]+\/index\.html$/.test(f)) { brief++; if (!/<meta name="robots" content="noindex, follow"/.test(h)) bad(`${f} not noindex, follow`); else noidx++; }
}
console.log(`HTML_FILES=${htmls.length} BRIEFINGS_NOINDEX=${noidx}/${brief}`);
const wk = rd('src/worker.js');
for (const r of ['/api/market-live', '/api/fx-history', '/api/kimp-history']) if (!wk.includes(r)) bad('worker missing ' + r);
console.log(fail ? `VERIFY_FAILED (${fail})` : 'VERIFY_ALL_PASSED');
process.exit(fail ? 1 : 0);
