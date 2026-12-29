#!/usr/bin/env node
/**
 * SatsPulse Ticket 5A Verification Suite (3 Mandatory FAIL Gates — No Playwright)
 *
 * [GATE 1] 11 Guide Simulators × 4 Languages Drag DOM Preservation Verification:
 *   - Mounts every simulator in an instrumented lightweight Mock DOM (no external deps)
 *   - Fires >= 2 consecutive `input` events on every `<input type="range">` + clicks presets/toggles/checks
 *   - Fails immediately if `container.innerHTML` is reassigned after mount, if any `<input>` reference changes,
 *     if outputs fail to update, or if any `NaN` / `undefined` / `[object Object]` / bare `¥` (zh) appears.
 *   - Also verifies `.gd-sim-range` drag UX CSS rules in `scripts/guides_shared_css.mjs`.
 *
 * [GATE 2] Zero `< 12px` Font-Size & Touch-Target Baseline Verification:
 *   - Verifies 0 `font-size < 12px` declarations across `index.html`, `about/index.html`, `privacy/index.html`,
 *     `weekly/2026-w51/index.html`, `weekly/2026-w52/index.html`, all rendered HTML pages,
 *     `scripts/render_pages.mjs`, `GUIDES_SHARED_CSS`, and `TOOLS_SHARED_CSS`.
 *   - Verifies mobile touch-target `min-height >= 30px` rules for `.tf-btn`, `.filter-pill`, `.btn-outline`,
 *     `.footer-links button`, and `.lang-btn` in `index.html`.
 *
 * [GATE 3] Full Regression Integrity:
 *   - All HTML inline scripts & JSON-LD syntax OK, `sitemap.xml` === 28 URLs, 0 broken internal links/anchors,
 *     `ca-pub-8996860436632695` 100%, briefing `noindex, follow` 100%, `.ad-slot` === 0,
 *     7 GNB links, 4 tools 3-level breadcrumbs, 15 dark + 15 thumb WebPs, protected files untouched,
 *     no root `package.json` or `node_modules`.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { GUIDES_SHARED_CSS } from './guides_shared_css.mjs';
import { TOOLS_SHARED_CSS } from './tools_shared_css.mjs';

const ROOT = process.cwd();
const LANGS = ['ko', 'en', 'ja', 'zh'];
let passed = 0;
const failures = [];

function check(cond, msg) {
  if (cond) passed++;
  else failures.push(msg);
}

// ============================================================================
// Lightweight Instrumented Mock DOM for Gate 1 (Zero dependencies, pure Node)
// ============================================================================
const VOID_TAGS = new Set(['input', 'img', 'br', 'hr', 'meta', 'link', 'path', 'circle', 'line', 'stop']);

class MockClassList {
  constructor(el) {
    this._el = el;
  }
  _set() {
    const raw = this._el._attrs.get('class') || '';
    return new Set(raw.trim().split(/\s+/).filter(Boolean));
  }
  _save(set) {
    this._el._attrs.set('class', [...set].join(' '));
  }
  contains(cls) {
    return this._set().has(cls);
  }
  add(...clss) {
    const s = this._set();
    for (const c of clss) if (c) s.add(c);
    this._save(s);
  }
  remove(...clss) {
    const s = this._set();
    for (const c of clss) s.delete(c);
    this._save(s);
  }
  toggle(cls, force) {
    const s = this._set();
    const on = force !== undefined ? Boolean(force) : !s.has(cls);
    if (on) s.add(cls);
    else s.delete(cls);
    this._save(s);
    return on;
  }
}

class MockStyle {
  constructor() {
    this._props = new Map();
  }
  setProperty(k, v) {
    this._props.set(k, String(v));
  }
  getPropertyValue(k) {
    return this._props.get(k) || '';
  }
}

function parseAttributes(attrStr) {
  const map = new Map();
  const re = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(attrStr)) !== null) {
    const name = m[1].toLowerCase();
    const val = m[2] !== undefined ? m[2] : (m[3] !== undefined ? m[3] : (m[4] !== undefined ? m[4] : ''));
    map.set(name, val);
  }
  return map;
}

function parseHtmlInto(parent, html) {
  parent.children = [];
  parent._text = '';
  const stack = [parent];
  const tokenRe = /<\/([a-zA-Z0-9-]+)\s*>|<([a-zA-Z0-9-]+)([^>]*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = tokenRe.exec(html)) !== null) {
    const top = stack[stack.length - 1];
    if (m[1]) {
      const closeTag = m[1].toLowerCase();
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].tagName === closeTag) {
          stack.length = i;
          break;
        }
      }
    } else if (m[2]) {
      const tag = m[2].toLowerCase();
      const attrs = parseAttributes(m[3] || '');
      const selfClosing = Boolean(m[4]) || VOID_TAGS.has(tag);
      const node = new MockElement(tag, attrs);
      node.parentElement = top;
      top.children.push(node);
      if (!selfClosing) stack.push(node);
    } else if (m[5]) {
      top._text += m[5];
    }
  }
}

function matchesSimpleSelector(el, sel) {
  const s = sel.trim();
  if (!s) return false;
  // Parse tag, #id, .class, [attr] or [attr="val"]
  let rest = s;
  const tagMatch = rest.match(/^([a-zA-Z][a-zA-Z0-9-]*)/);
  if (tagMatch) {
    if (el.tagName !== tagMatch[1].toLowerCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  const tokenRe = /#([a-zA-Z0-9_-]+)|\.([a-zA-Z0-9_-]+)|\[([a-zA-Z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]+)))?\]/g;
  let consumed = 0;
  let m;
  while ((m = tokenRe.exec(rest)) !== null) {
    consumed += m[0].length;
    if (m[1]) {
      if (el.getAttribute('id') !== m[1]) return false;
    } else if (m[2]) {
      if (!el.classList.contains(m[2])) return false;
    } else if (m[3]) {
      const attrName = m[3].toLowerCase();
      if (!el._attrs.has(attrName)) return false;
      const expected = m[4] !== undefined ? m[4] : (m[5] !== undefined ? m[5] : m[6]);
      if (expected !== undefined && el.getAttribute(attrName) !== expected) return false;
    }
  }
  return consumed === rest.length;
}

class MockElement {
  constructor(tagName, attrs = new Map()) {
    this.tagName = tagName.toLowerCase();
    this._attrs = attrs;
    this.children = [];
    this.parentElement = null;
    this._text = '';
    this._rawInnerHTML = '';
    this.innerHtmlWriteCount = 0;
    this._listeners = new Map();
    this.classList = new MockClassList(this);
    this.style = new MockStyle();
    this._value = attrs.has('value') ? attrs.get('value') : '';
  }
  get id() {
    return this.getAttribute('id') || '';
  }
  get min() {
    return this.getAttribute('min') || '';
  }
  get max() {
    return this.getAttribute('max') || '';
  }
  get step() {
    return this.getAttribute('step') || '1';
  }
  get type() {
    return (this.getAttribute('type') || '').toLowerCase();
  }
  get value() {
    return this._value;
  }
  set value(v) {
    this._value = String(v);
    this._attrs.set('value', this._value);
  }
  get innerHTML() {
    return this._rawInnerHTML;
  }
  set innerHTML(html) {
    this.innerHtmlWriteCount++;
    this._rawInnerHTML = String(html == null ? '' : html);
    parseHtmlInto(this, this._rawInnerHTML);
  }
  get textContent() {
    let out = this._text;
    for (const c of this.children) out += c.textContent;
    return out;
  }
  set textContent(v) {
    this.children = [];
    this._text = String(v == null ? '' : v);
    this._rawInnerHTML = this._text;
  }
  getAttribute(k) {
    const key = String(k).toLowerCase();
    return this._attrs.has(key) ? this._attrs.get(key) : null;
  }
  setAttribute(k, v) {
    const key = String(k).toLowerCase();
    this._attrs.set(key, String(v));
    if (key === 'value') this._value = String(v);
  }
  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(fn);
  }
  dispatchEvent(evt) {
    const type = typeof evt === 'string' ? evt : evt.type;
    const fns = this._listeners.get(type) || [];
    for (const fn of fns) fn({ type, target: this, currentTarget: this });
  }
  _walk(out = []) {
    for (const c of this.children) {
      out.push(c);
      c._walk(out);
    }
    return out;
  }
  querySelectorAll(selector) {
    const parts = selector.split(',').map((p) => p.trim()).filter(Boolean);
    const all = this._walk([]);
    return all.filter((el) => parts.some((p) => matchesSimpleSelector(el, p)));
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
}

function createSimSandbox(simCode, simId) {
  const root = new MockElement('div');
  const container = new MockElement('section', new Map([
    ['class', 'card gd-section gd-sim-card'],
    ['id', 'gd-simulator'],
    ['data-sim-id', simId],
  ]));
  root.children.push(container);
  container.parentElement = root;

  const sandbox = {
    window: {},
    document: {
      querySelectorAll: (sel) => root.querySelectorAll(sel),
      querySelector: (sel) => root.querySelector(sel),
    },
    console,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Date,
    RegExp,
    JSON,
    parseFloat,
    parseInt,
    isFinite,
    isNaN,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(simCode, sandbox, { filename: 'scripts/guides_simulators.js' });
  return { sandbox, container };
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

console.log('=== SatsPulse Ticket 5A Verification Suite (3 Mandatory FAIL Gates) ===');

// ============================================================================
// [GATE 1] 11 Simulators × 4 Languages Drag DOM Preservation + Live Output
// ============================================================================
const EXPECTED_SIMS = [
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

const simSrc = fs.readFileSync(path.join(ROOT, 'scripts/guides_simulators.js'), 'utf8');
try {
  new Function(simSrc);
  check(true, '[GATE 1] guides_simulators.js syntax OK');
} catch (e) {
  check(false, `[GATE 1] guides_simulators.js syntax error: ${e.message}`);
}

let totalRangeTests = 0;
let totalButtonTests = 0;
let innerHtmlRewrites = 0;
let refMismatches = 0;
let badTokenHits = 0;
let zhBareYenHits = 0;
let staticOutputHits = 0;

for (const [, simId] of EXPECTED_SIMS) {
  for (const lang of LANGS) {
    const { sandbox, container } = createSimSandbox(simSrc, simId);
    sandbox.SatsPulseGuideSims.mountAll(lang);

    check(
      container.innerHtmlWriteCount === 1,
      `[GATE 1] ${simId} (${lang}) expected 1 initial container.innerHTML write, got ${container.innerHtmlWriteCount}`
    );

    const beforeRanges = container.querySelectorAll('input[type="range"]');
    check(beforeRanges.length >= 1, `[GATE 1] ${simId} (${lang}) has 0 range sliders`);

    const getOutputsSnapshot = () =>
      container.querySelectorAll('[data-sim-output]').map((o) => o.innerHTML).join('\n')
      + '\n'
      + container.querySelectorAll('[data-sim-val]').map((v) => v.textContent).join('|');

    const checkCleanText = (snapshot, ctx) => {
      if (/\bNaN\b|\bundefined\b|\[object Object\]/.test(snapshot)) {
        badTokenHits++;
        failures.push(`[GATE 1] Bad token (NaN/undefined/[object Object]) in ${ctx}`);
      }
      if (lang === 'zh' && /(?<!CN|JP)¥\s*\d/.test(snapshot)) {
        zhBareYenHits++;
        failures.push(`[GATE 1] Bare ¥ in zh output in ${ctx}`);
      }
    };

    checkCleanText(getOutputsSnapshot(), `${simId} (${lang}) initial`);

    for (let rIdx = 0; rIdx < beforeRanges.length; rIdx++) {
      const inp = beforeRanges[rIdx];
      const min = Number(inp.min);
      const max = Number(inp.max);
      const step = Number(inp.step) || 1;
      const initialVal = Number(inp.value);
      const stepsTotal = Math.max(2, Math.round((max - min) / step));

      const pickStep = (frac, avoid) => {
        let s = Math.round(stepsTotal * frac);
        let candidate = Number((min + s * step).toFixed(4));
        if (Math.abs(candidate - avoid) < step * 0.25) {
          s = (s + 1) % (stepsTotal + 1);
          candidate = Number((min + s * step).toFixed(4));
        }
        return Math.max(min, Math.min(max, candidate));
      };

      const v1 = pickStep(0.22, initialVal);
      const v2 = pickStep(0.84, v1);

      const snap0 = getOutputsSnapshot();

      // Consecutive drag event #1
      inp.value = String(v1);
      inp.dispatchEvent('input');
      const snap1 = getOutputsSnapshot();

      // Consecutive drag event #2
      inp.value = String(v2);
      inp.dispatchEvent('input');
      const snap2 = getOutputsSnapshot();

      totalRangeTests++;

      if (container.innerHtmlWriteCount !== 1) {
        innerHtmlRewrites++;
        failures.push(`[GATE 1] ${simId} (${lang}) #${inp.id} reassigned container.innerHTML (${container.innerHtmlWriteCount} writes)`);
      }

      const afterRanges = container.querySelectorAll('input[type="range"]');
      if (afterRanges.length !== beforeRanges.length || afterRanges.some((el, i) => el !== beforeRanges[i])) {
        refMismatches++;
        failures.push(`[GATE 1] ${simId} (${lang}) #${inp.id} replaced <input type="range"> DOM node during drag`);
      }

      const pctProp = inp.style.getPropertyValue('--val-pct');
      check(/^\d+(\.\d+)?%$/.test(pctProp), `[GATE 1] ${simId} (${lang}) #${inp.id} missing --val-pct CSS var (got "${pctProp}")`);

      if (snap0 === snap1 && snap1 === snap2) {
        staticOutputHits++;
        failures.push(`[GATE 1] ${simId} (${lang}) #${inp.id} output did not change across drag (${initialVal} -> ${v1} -> ${v2})`);
      }

      checkCleanText(snap1, `${simId} (${lang}) #${inp.id} drag1=${v1}`);
      checkCleanText(snap2, `${simId} (${lang}) #${inp.id} drag2=${v2}`);
    }

    // Also click all preset/toggle/check buttons and verify zero DOM recreation
    const buttons = container.querySelectorAll('button');
    for (const btn of buttons) {
      btn.dispatchEvent('click');
      totalButtonTests++;
      if (container.innerHtmlWriteCount !== 1) {
        innerHtmlRewrites++;
        failures.push(`[GATE 1] ${simId} (${lang}) button click reassigned container.innerHTML`);
        break;
      }
      const afterRanges = container.querySelectorAll('input[type="range"]');
      if (afterRanges.some((el, i) => el !== beforeRanges[i])) {
        refMismatches++;
        failures.push(`[GATE 1] ${simId} (${lang}) button click replaced <input type="range"> reference`);
        break;
      }
      checkCleanText(getOutputsSnapshot(), `${simId} (${lang}) button click`);
    }

    // Verify language switch DOES remount cleanly (1 additional write)
    const nextLang = lang === 'ko' ? 'en' : 'ko';
    sandbox.SatsPulseGuideSims.mountAll(nextLang);
    check(
      container.innerHtmlWriteCount === 2,
      `[GATE 1] ${simId} (${lang}->${nextLang}) language switch should remount once (got ${container.innerHtmlWriteCount} writes)`
    );
  }
}

// Verify slider drag UX CSS tokens in GUIDES_SHARED_CSS
for (const cssTok of [
  '-webkit-appearance: none',
  'touch-action: pan-y',
  'cursor: pointer',
  '::-webkit-slider-thumb',
  '::-moz-range-thumb',
  '--val-pct',
  'width: 20px',
  'height: 20px',
]) {
  check(GUIDES_SHARED_CSS.includes(cssTok), `[GATE 1] GUIDES_SHARED_CSS missing slider UX token: ${cssTok}`);
}

check(innerHtmlRewrites === 0, `[GATE 1] container.innerHTML rewrites during drag/click: ${innerHtmlRewrites}`);
check(refMismatches === 0, `[GATE 1] <input type="range"> reference mismatches: ${refMismatches}`);
check(staticOutputHits === 0, `[GATE 1] Static outputs during drag: ${staticOutputHits}`);
check(badTokenHits === 0, `[GATE 1] Bad token hits (NaN/undefined/[object Object]): ${badTokenHits}`);
check(zhBareYenHits === 0, `[GATE 1] zh bare ¥ hits: ${zhBareYenHits}`);
console.log(
  `[GATE 1] 11 sims × 4 langs (44 mounts): rangeDrags=${totalRangeTests} (×2 events), btnClicks=${totalButtonTests}, containerRewrites=${innerHtmlRewrites}, refMismatches=${refMismatches}, staticOutputs=${staticOutputHits}, badTokens=${badTokenHits}, zhBareYen=${zhBareYenHits}`
);

// ============================================================================
// [GATE 2] Zero `< 12px` Font-Size + Mobile Touch Target Baseline
// ============================================================================
function scanTinyFonts(label, content) {
  const hits = [];
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    const matches = [...line.matchAll(/font-size\s*:\s*([0-9.]+)(px|rem|em)/gi)];
    for (const m of matches) {
      const val = parseFloat(m[1]);
      const unit = m[2].toLowerCase();
      const px = unit === 'px' ? val : val * 16;
      if (px < 12) {
        hits.push(`${label}:${idx + 1} (${m[0]})`);
      }
    }
  });
  return hits;
}

const htmlFiles = walkHtml(ROOT).sort();
const tinyFontTargets = [
  ['index.html', fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')],
  ['about/index.html', fs.readFileSync(path.join(ROOT, 'about/index.html'), 'utf8')],
  ['privacy/index.html', fs.readFileSync(path.join(ROOT, 'privacy/index.html'), 'utf8')],
  ['weekly/2026-w51/index.html', fs.readFileSync(path.join(ROOT, 'weekly/2026-w51/index.html'), 'utf8')],
  ['weekly/2026-w52/index.html', fs.readFileSync(path.join(ROOT, 'weekly/2026-w52/index.html'), 'utf8')],
  ['scripts/render_pages.mjs', fs.readFileSync(path.join(ROOT, 'scripts/render_pages.mjs'), 'utf8')],
  ['scripts/guides_shared_css.mjs', GUIDES_SHARED_CSS],
  ['scripts/tools_shared_css.mjs', TOOLS_SHARED_CSS],
];

const allTinyHits = [];
for (const [label, content] of tinyFontTargets) {
  allTinyHits.push(...scanTinyFonts(label, content));
}
// Also check EVERY HTML file across the entire repository
for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file);
  if (tinyFontTargets.some(([lbl]) => lbl === rel)) continue;
  allTinyHits.push(...scanTinyFonts(rel, fs.readFileSync(file, 'utf8')));
}

check(allTinyHits.length === 0, `[GATE 2] Found ${allTinyHits.length} font-size < 12px declaration(s): ${allTinyHits.slice(0, 8).join(', ')}`);

// Verify mobile touch target CSS (>= 30px) in index.html
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
check(/\.tf-btn\s*\{[^}]*min-height:\s*3[0-9]px/s.test(indexHtml), '[GATE 2] index.html .tf-btn missing min-height >= 30px');
check(/\.filter-pill\s*\{[^}]*min-height:\s*3[0-9]px/s.test(indexHtml), '[GATE 2] index.html .filter-pill missing min-height >= 30px');
check(/\.btn-outline\s*\{[^}]*min-height:\s*3[0-9]px/s.test(indexHtml), '[GATE 2] index.html .btn-outline missing min-height >= 30px');
check(/\.footer-links\s+button\s*\{[^}]*min-height:\s*3[0-9]px/s.test(indexHtml), '[GATE 2] index.html .footer-links button missing min-height >= 30px');
check(/\.lang-btn\s*\{[^}]*min-height:\s*3[0-9]px/s.test(indexHtml), '[GATE 2] index.html .lang-btn missing min-height >= 30px');

console.log(
  `[GATE 2] Zero <12px font-size across ${htmlFiles.length} HTML files + shared CSS: violations=${allTinyHits.length}, mobile touch-targets (>=30px)=OK`
);

// ============================================================================
// [GATE 3] Full Regression Integrity
// ============================================================================
check(htmlFiles.length >= 67, `[GATE 3] Expected >= 67 HTML files, found ${htmlFiles.length}`);

let scriptErr = 0;
let jsonLdErr = 0;
let caPubCount = 0;
let adSlotCount = 0;
let briefingTotal = 0;
let briefingNoindex = 0;
const brokenLinks = [];

for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file);
  const html = fs.readFileSync(file, 'utf8');

  if (html.includes('ca-pub-8996860436632695')) caPubCount++;
  if (/class="[^"]*\bad-slot\b/.test(html)) adSlotCount++;

  if (/^briefings\/[^/]+\/index\.html$/.test(rel)) {
    briefingTotal++;
    if (/<meta name="robots" content="noindex,\s*follow"\s*\/?>/i.test(html)) briefingNoindex++;
    else failures.push(`[GATE 3] Briefing missing noindex, follow: ${rel}`);
  }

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
        jsonLdErr++;
        failures.push(`[GATE 3] JSON-LD error in ${rel}: ${e.message}`);
      }
    } else if (!/\bsrc=/.test(attrs)) {
      try {
        new Function(body);
      } catch (e) {
        scriptErr++;
        failures.push(`[GATE 3] Script syntax error in ${rel}: ${e.message}`);
      }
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

check(scriptErr === 0, `[GATE 3] Inline script errors: ${scriptErr}`);
check(jsonLdErr === 0, `[GATE 3] JSON-LD errors: ${jsonLdErr}`);
check(caPubCount === htmlFiles.length, `[GATE 3] ca-pub count ${caPubCount}/${htmlFiles.length}`);
check(adSlotCount === 0, `[GATE 3] .ad-slot count ${adSlotCount}`);
check(briefingTotal >= 39 && briefingNoindex === briefingTotal, `[GATE 3] Briefing noindex ${briefingNoindex}/${briefingTotal}`);
check(brokenLinks.length === 0, `[GATE 3] Broken internal links (${brokenLinks.length}): ${brokenLinks.slice(0, 5).join('; ')}`);

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const sitemapUrls = (sitemap.match(/<loc>/g) || []).length;
check(sitemapUrls === 28, `[GATE 3] Expected 28 sitemap URLs, found ${sitemapUrls}`);

const sampleHtml = fs.readFileSync(path.join(ROOT, 'guides/bitcoin-mdd-risk-rebalancing/index.html'), 'utf8');
const navMatch = sampleHtml.match(/<nav class="nav-links"[\s\S]*?<\/nav>/);
const navLinks = navMatch ? (navMatch[0].match(/<a\s/g) || []).length : 0;
check(navLinks === 7, `[GATE 3] Expected 7 GNB nav links, found ${navLinks}`);
check(sampleHtml.includes('<footer>') && sampleHtml.slice(sampleHtml.indexOf('<footer>')).includes('/kimchi-premium/'), '[GATE 3] Footer missing /kimchi-premium/');

for (const toolPath of ['kimchi-premium/index.html', 'tools/sats/index.html', 'tools/marketcap/index.html', 'tools/dca/index.html']) {
  const tHtml = fs.readFileSync(path.join(ROOT, toolPath), 'utf8');
  check(tHtml.includes('분석 도구 허브'), `[GATE 3] Tool ${toolPath} missing 3-level breadcrumb`);
}

// 15 dark + 15 thumb WebPs
const guideAssets = fs.readdirSync(path.join(ROOT, 'assets/guides')).filter((f) => fs.statSync(path.join(ROOT, 'assets/guides', f)).isFile());
const rawAssets = fs.readdirSync(path.join(ROOT, 'assets/guides/raw')).filter((f) => fs.statSync(path.join(ROOT, 'assets/guides/raw', f)).isFile());
check(guideAssets.filter((f) => /-light\./i.test(f)).length === 0, '[GATE 3] Found *-light* in assets/guides/');
check(rawAssets.filter((f) => /-light\./i.test(f)).length === 0, '[GATE 3] Found *-light* in assets/guides/raw/');
const fullWebps = guideAssets.filter((f) => /^guide-\d{2}-.*\.webp$/.test(f)).sort();
const thumbDir = path.join(ROOT, 'assets/guides/thumbs');
const thumbWebps = fs.existsSync(thumbDir) ? fs.readdirSync(thumbDir).filter((f) => /^guide-\d{2}-.*\.webp$/.test(f)).sort() : [];
check(fullWebps.length === 15 && thumbWebps.length === 15, `[GATE 3] WebP counts full=${fullWebps.length} thumb=${thumbWebps.length}`);
for (const f of fullWebps) {
  const fi = readWebpInfo(path.join(ROOT, 'assets/guides', f));
  check(fi.riff === 'RIFF' && fi.webp === 'WEBP' && fi.width === 1600 && fi.height === 900, `[GATE 3] Invalid full WebP ${f}`);
  const ti = readWebpInfo(path.join(thumbDir, f));
  check(ti.riff === 'RIFF' && ti.webp === 'WEBP' && ti.width === 800 && ti.height === 450 && ti.bytes <= 90 * 1024, `[GATE 3] Invalid thumb WebP ${f}`);
}

// All 11 guide pages include updated mount/update simulator engine
for (const [slug, simId] of EXPECTED_SIMS) {
  const gHtml = fs.readFileSync(path.join(ROOT, 'guides', slug, 'index.html'), 'utf8');
  check(gHtml.includes(`data-sim-id="${simId}"`), `[GATE 3] Missing ${simId} in /guides/${slug}/index.html`);
  check(gHtml.includes('data-sim-mounted'), `[GATE 3] Rendered /guides/${slug}/index.html missing updated in-place simulator engine`);
}

// Protected files untouched
const protectedFiles = [
  'robots.txt', '_headers', 'src/worker.js',
  '.github/workflows/qa-visual.yml', 'scripts/qa_playwright.mjs',
  'brand-icon-light.png', 'brand-icon-dark.png',
];
const changedFiles = execSync('git diff --name-only main', { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
for (const pf of protectedFiles) {
  check(!changedFiles.includes(pf), `[GATE 3] Protected file modified: ${pf}`);
}

// No root package.json / node_modules
check(!fs.existsSync(path.join(ROOT, 'package.json')), '[GATE 3] Root package.json must not exist');
check(!fs.existsSync(path.join(ROOT, 'node_modules')), '[GATE 3] Root node_modules must not exist');

console.log(
  `[GATE 3] Regression: HTML=${htmlFiles.length}, scriptErr=${scriptErr}, jsonLdErr=${jsonLdErr}, sitemap=${sitemapUrls}/28, brokenLinks=${brokenLinks.length}, caPub=${caPubCount}/${htmlFiles.length}, briefingNoindex=${briefingNoindex}/${briefingTotal}, adSlot=${adSlotCount}, GNB=${navLinks}/7, webp=15+15, protected=untouched, rootClean=OK`
);

console.log('');
console.log(`Passed checks: ${passed}, Failures: ${failures.length}`);
if (failures.length > 0) {
  for (const f of failures) console.error('  [FAIL]', f);
  process.exit(1);
}
console.log('VERIFY_TICKET_5A_OK');
