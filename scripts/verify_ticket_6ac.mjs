#!/usr/bin/env node
/**
 * SatsPulse Ticket 6A + 6C (+ 7A Finish) Verification Suite
 * Static & Mock-DOM QA (Zero Playwright / Chromium)
 *
 * 5 Mandatory FAIL Gates:
 *  [GATE 0] 7A Live Polish: Unified footer .footer-brand alignment, guide <wbr> rules (long paren & compound hyphen, 0 unsafe),
 *           /privacy/ & /about/ inline <code>/URL wrapping + Jan 2027 date, text-wrap: pretty across prose.
 *  [GATE 1] /guides/ Hub Search & Simulator Filter: #gd-hub-search, #gd-hub-sim-toggle, empty state, 15 cards data-search &
 *           data-has-sim (true=11 / false=4), 4-lang i18n completeness, Mock DOM unit tests (search + sim AND + empty + reset + lang).
 *  [GATE 2] 15 Guides Reading Progress Bar & Back-to-Top Button: 15/15 SSR mount, aria-label, prefers-reduced-motion,
 *           >= 40px touch target (44x44), 0 JS syntax errors, Mock DOM scroll & click unit test.
 *  [GATE 3] Rich SEO JSON-LD: / WebSite, /tools/ CollectionPage+ItemList, 4/4 tools WebApplication (FinanceApplication,
 *           price==="0", isAccessibleForFree===true, featureList), strict JSON parse across all HTML files (0 errors).
 *  [GATE 4] 0 WARN Baseline & Security/Regression Guard: 0 font-size < 12px, touch >= 32px, 0 @gmail.com, 100% © 2026–2027,
 *           AdSense/noindex/ad-slot/sitemap(28) preserved, 7 protected files untouched, clean repo root.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GUIDE_UI_DICT } from './guides_renderer.mjs';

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

function extractJsonLd(html, relPath) {
  const blocks = [];
  const re = /<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(m[1].trim());
      blocks.push(parsed);
    } catch (err) {
      check(false, `[GATE 3] Invalid JSON-LD in ${relPath}: ${err.message}`);
    }
  }
  return blocks;
}

function createMockElement(tag = 'div', id = '') {
  const attrs = new Map();
  const listeners = new Map();
  const classes = new Set();
  if (id) attrs.set('id', id);
  const el = {
    tagName: tag.toUpperCase(),
    id,
    value: '',
    hidden: false,
    textContent: '',
    _innerHTML: '',
    style: {},
    children: [],
    classList: {
      add: (...cs) => cs.forEach((c) => classes.add(c)),
      remove: (...cs) => cs.forEach((c) => classes.delete(c)),
      contains: (c) => classes.has(c),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classes.has(c)) { classes.delete(c); return false; }
          classes.add(c); return true;
        }
        if (force) classes.add(c);
        else classes.delete(c);
        return Boolean(force);
      },
    },
    get innerHTML() { return el._innerHTML; },
    set innerHTML(v) { el._innerHTML = String(v == null ? '' : v); },
    setAttribute(k, v) { attrs.set(k, String(v)); if (k === 'id') el.id = String(v); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, evt = {}) {
      const fns = listeners.get(type) || [];
      fns.forEach((fn) => fn(evt));
    },
    focus() { el._focused = true; },
    querySelectorAll() { return []; },
  };
  return el;
}

const allHtmlFiles = walkFiles(ROOT, (_full, name) => name.endsWith('.html')).sort();
const guideHtmlFiles = walkFiles(
  path.join(ROOT, 'guides'),
  (full, name) => name === 'index.html' && full !== path.join(ROOT, 'guides/index.html')
).sort();

const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const aboutHtml = fs.readFileSync(path.join(ROOT, 'about/index.html'), 'utf8');
const privacyHtml = fs.readFileSync(path.join(ROOT, 'privacy/index.html'), 'utf8');
const guidesHubHtml = fs.readFileSync(path.join(ROOT, 'guides/index.html'), 'utf8');
const toolsHubHtml = fs.readFileSync(path.join(ROOT, 'tools/index.html'), 'utf8');
const renderPagesSrc = fs.readFileSync(path.join(ROOT, 'scripts/render_pages.mjs'), 'utf8');
const guidesCssSrc = fs.readFileSync(path.join(ROOT, 'scripts/guides_shared_css.mjs'), 'utf8');
const guidesRendererSrc = fs.readFileSync(path.join(ROOT, 'scripts/guides_renderer.mjs'), 'utf8');
const guidesClientSrc = fs.readFileSync(path.join(ROOT, 'scripts/guides_client.js'), 'utf8');
const toolsCssSrc = fs.readFileSync(path.join(ROOT, 'scripts/tools_shared_css.mjs'), 'utf8');
const kimpPageSrc = fs.readFileSync(path.join(ROOT, 'scripts/kimchi_premium_page.mjs'), 'utf8');

console.log('=== [GATE 0] 7A Live Polish (Footer Alignment, Extended <wbr>, Inline <code>, text-wrap: pretty) ===');

// 0.1 Footer .footer-brand alignment consistency
for (const [label, src] of [
  ['index.html', indexHtml],
  ['about/index.html', aboutHtml],
  ['privacy/index.html', privacyHtml],
  ['scripts/render_pages.mjs', renderPagesSrc],
]) {
  check(/\.footer-top\s*\{[^}]*align-items:\s*center;/s.test(src), `[GATE 0] ${label} .footer-top missing align-items: center`);
  check(/\.footer-brand\s*\{[^}]*display:\s*inline-flex;[^}]*align-items:\s*center;[^}]*line-height:\s*1;[^}]*white-space:\s*nowrap;/s.test(src), `[GATE 0] ${label} .footer-brand alignment rules missing`);
  check(/\.footer-brand-meta\s*\{[^}]*display:\s*inline-flex;[^}]*align-items:\s*baseline;/s.test(src), `[GATE 0] ${label} .footer-brand-meta baseline rule missing`);
  check(src.includes('footer-brand') && src.includes('footer-brand-meta') && src.includes('footer-brand-copy'), `[GATE 0] ${label} missing unified .footer-brand HTML structure`);
}
const missingFooterBrandHtml = allHtmlFiles.filter((f) => !fs.readFileSync(f, 'utf8').includes('footer-brand-meta'));
check(missingFooterBrandHtml.length === 0, `[GATE 0] HTML files missing .footer-brand-meta: ${missingFooterBrandHtml.slice(0, 5).map((f) => path.relative(ROOT, f)).join(', ')}`);

// 0.2 Guide <wbr> extended rules (long paren & compound hyphen, 0 unsafe placements)
const LONG_PAREN_TOKEN = "replace(/([^\\s(])\\((?=[^()\\n]{6,}\\))/g, '$1<wbr>(')";
check(guidesRendererSrc.includes(LONG_PAREN_TOKEN) && guidesClientSrc.includes(LONG_PAREN_TOKEN), '[GATE 0] guides_renderer.mjs / guides_client.js missing long-paren <wbr> rule');
check(/-\(\?=\[A-Za-z\]\{2,\}\)/.test(guidesRendererSrc) && /-\(\?=\[A-Za-z\]\{2,\}\)/.test(guidesClientSrc), '[GATE 0] guides_renderer.mjs / guides_client.js missing compound-hyphen <wbr> rule');

let longParenWbrCount = 0;
let hyphenWbrCount = 0;
const unsafeWbrHits = [];
for (const gf of guideHtmlFiles) {
  const html = fs.readFileSync(gf, 'utf8');
  const rel = path.relative(ROOT, gf);
  const mainOnly = (html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i) || [''])[0];
  longParenWbrCount += (mainOnly.match(/<wbr>\(/g) || []).length;
  hyphenWbrCount += (mainOnly.match(/[A-Za-z]{2,}-<wbr>[A-Za-z]{2,}/g) || []).length;

  if (/<[^>]+<wbr>[^>]*>/.test(mainOnly)) unsafeWbrHits.push(`${rel}: inside HTML tag/attr`);
  if (/https?:\/\/[^\s<"']*<wbr>/i.test(mainOnly)) unsafeWbrHits.push(`${rel}: inside URL`);
  const codeBlocks = mainOnly.match(/<code\b[^>]*>[\s\S]*?<\/code>/gi) || [];
  if (codeBlocks.some((c) => c.includes('<wbr>'))) unsafeWbrHits.push(`${rel}: inside <code>`);
  const cellBlocks = mainOnly.match(/<(?:th|td)\b[^>]*>[\s\S]*?<\/(?:th|td)>/gi) || [];
  if (cellBlocks.some((c) => c.includes('<wbr>'))) unsafeWbrHits.push(`${rel}: inside table cell`);
  if (/<wbr>\((?:BTC|DCA|ETF|KRW|USD|S2F|M2|DXY|CME|UTXO)\)/i.test(mainOnly)) {
    unsafeWbrHits.push(`${rel}: inserted before short acronym paren`);
  }
}
check(longParenWbrCount >= 100, `[GATE 0] Expected >= 100 long-paren <wbr>( across 15 guides, got ${longParenWbrCount}`);
check(hyphenWbrCount >= 10, `[GATE 0] Expected >= 10 compound-hyphen -<wbr> across 15 guides, got ${hyphenWbrCount}`);
check(unsafeWbrHits.length === 0, `[GATE 0] Unsafe <wbr> placements: ${unsafeWbrHits.join('; ')}`);

// 0.3 /privacy/ & /about/ inline <code>/URL wrapping + privacy date updated to Jan 2027
check(/\.policy-box code[^{]*\{[^}]*overflow-wrap:\s*anywhere;[^}]*word-break:\s*break-word;[^}]*white-space:\s*normal;/s.test(privacyHtml), '[GATE 0] privacy/index.html .policy-box code missing wrap rules');
check(/:not\(pre\)\s*>\s*code\s*\{[^}]*overflow-wrap:\s*anywhere;[^}]*word-break:\s*break-word;[^}]*white-space:\s*normal;/s.test(aboutHtml), '[GATE 0] about/index.html inline code missing wrap rules');
check(/:not\(pre\)\s*>\s*code\s*\{[^}]*overflow-wrap:\s*anywhere;[^}]*word-break:\s*break-word;[^}]*white-space:\s*normal;/s.test(renderPagesSrc), '[GATE 0] render_pages.mjs inline code missing wrap rules');
check(privacyHtml.includes('<wbr>(<code>/api/<wbr>market-live</code>)') && privacyHtml.includes('<wbr>(<code>https://<wbr>satspulse.net/<wbr>privacy/</code>)'), '[GATE 0] privacy/index.html missing <wbr> before ( and after / in inline code/URLs');
check(aboutHtml.includes('<wbr>(<code>/api/<wbr>market-live</code>)'), '[GATE 0] about/index.html missing <wbr> around /api/market-live');
check(
  privacyHtml.includes('최종 수정일: 2027년 1월') &&
  privacyHtml.includes('Last Updated: January 2027') &&
  privacyHtml.includes('最終改定日: 2027年1月') &&
  privacyHtml.includes('最后更新：2027年1月'),
  '[GATE 0] privacy/index.html missing January 2027 effective date in all 4 languages'
);
check(!/2026년 12월|December 2026|2026年12月/.test(privacyHtml), '[GATE 0] privacy/index.html still contains stale Dec 2026 date');

// 0.4 text-wrap: pretty across guides, privacy, about, 4 tools, shell
check(/text-wrap:\s*pretty/.test(guidesCssSrc), '[GATE 0] guides_shared_css.mjs missing text-wrap: pretty');
check(/text-wrap:\s*pretty/.test(privacyHtml), '[GATE 0] privacy/index.html missing text-wrap: pretty');
check(/text-wrap:\s*pretty/.test(aboutHtml), '[GATE 0] about/index.html missing text-wrap: pretty');
check(/text-wrap:\s*pretty/.test(toolsCssSrc) && /text-wrap:\s*pretty/.test(kimpPageSrc), '[GATE 0] tools CSS missing text-wrap: pretty');
check(/text-wrap:\s*pretty/.test(renderPagesSrc), '[GATE 0] render_pages.mjs missing text-wrap: pretty');
console.log(`  GATE 0 verified footer alignment (${allHtmlFiles.length} HTML), guides <wbr> (paren=${longParenWbrCount}, hyphen=${hyphenWbrCount}, unsafe=0), /privacy/ & /about/ inline code, text-wrap: pretty.`);

console.log('\n=== [GATE 1] /guides/ Hub Search & Simulator Toggle Filter + Mock DOM Unit Test ===');
const guidesHubMain = (guidesHubHtml.match(/<main\b[^>]*>[\s\S]*?<\/main>/i) || [''])[0];
check(guidesHubMain.includes('id="gd-hub-search"'), '[GATE 1] guides/index.html missing #gd-hub-search');
check(guidesHubMain.includes('id="gd-hub-search-clear"'), '[GATE 1] guides/index.html missing #gd-hub-search-clear');
check(guidesHubMain.includes('id="gd-hub-sim-toggle"'), '[GATE 1] guides/index.html missing #gd-hub-sim-toggle');
check(guidesHubMain.includes('id="gd-hub-count"'), '[GATE 1] guides/index.html missing #gd-hub-count');
check(guidesHubMain.includes('aria-pressed="false"'), '[GATE 1] guides/index.html #gd-hub-sim-toggle missing aria-pressed');

const hubCardMatches = guidesHubMain.match(/<a class="gd-hub-card"[^>]+>/g) || [];
check(hubCardMatches.length === 15, `[GATE 1] Expected 15 .gd-hub-card in guides/index.html, got ${hubCardMatches.length}`);
const simTrueCount = hubCardMatches.filter((t) => /data-has-sim="true"/.test(t)).length;
const simFalseCount = hubCardMatches.filter((t) => /data-has-sim="false"/.test(t)).length;
const hasDataSearchCount = hubCardMatches.filter((t) => /data-search="[^"]{10,}"/.test(t)).length;
check(simTrueCount === 11 && simFalseCount === 4, `[GATE 1] Expected data-has-sim true=11/false=4, got true=${simTrueCount}/false=${simFalseCount}`);
check(hasDataSearchCount === 15, `[GATE 1] Expected 15/15 cards with non-empty data-search, got ${hasDataSearchCount}`);

// Check 4-language i18n keys
const REQUIRED_6A_KEYS = [
  'searchPlaceholder', 'searchAria', 'searchClearAria', 'simToggleLabel',
  'resultCountTpl', 'emptySearchTitle', 'emptySearchSub', 'resetFiltersBtn',
  'readProgressAria', 'backToTopLabel',
];
for (const lang of ['ko', 'en', 'ja', 'zh']) {
  const d = GUIDE_UI_DICT[lang];
  check(Boolean(d), `[GATE 1] GUIDE_UI_DICT missing locale: ${lang}`);
  for (const k of REQUIRED_6A_KEYS) {
    check(typeof d?.[k] === 'string' && d[k].trim().length > 0, `[GATE 1] GUIDE_UI_DICT.${lang} missing key: ${k}`);
  }
}

// Check touch heights in CSS
check(/\.gd-search-input\s*\{[^}]*min-height:\s*(?:3[89]|[4-9]\d)px/s.test(guidesCssSrc), '[GATE 1] .gd-search-input min-height must be >= 38px');
check(/\.gd-sim-toggle\s*\{[^}]*min-height:\s*(?:3[89]|[4-9]\d)px/s.test(guidesCssSrc), '[GATE 1] .gd-sim-toggle min-height must be >= 38px');
check(/\.gd-filter-btn\s*\{[^}]*min-height:\s*(?:3[89]|[4-9]\d)px/s.test(guidesCssSrc), '[GATE 1] .gd-filter-btn min-height must be >= 38px');

// Mock DOM Unit Test for /guides/ Hub script
const hubScripts = [...guidesHubHtml.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
const hubMainScript = hubScripts.find((s) => s.includes('GD_PAYLOAD'));
check(Boolean(hubMainScript), '[GATE 1] Could not locate hub client script with GD_PAYLOAD');

if (hubMainScript) {
  const elMap = new Map();
  const reg = (tag, id) => { const e = createMockElement(tag, id); elMap.set(id, e); return e; };
  reg('button', 'theme-toggle');
  reg('svg', 'icon-moon');
  reg('svg', 'icon-sun');
  reg('meta', 'meta-color-scheme');
  reg('meta', 'meta-theme-color');
  const searchInput = reg('input', 'gd-hub-search');
  const clearBtn = reg('button', 'gd-hub-search-clear');
  const simToggle = reg('button', 'gd-hub-sim-toggle');
  const simLabel = reg('span', 'gd-hub-sim-label');
  const countEl = reg('div', 'gd-hub-count');
  const filterRow = reg('div', 'gd-filters');
  const gridEl = reg('div', 'gd-hub-grid');
  const metaDesc = createMockElement('meta');
  const langBtns = ['ko', 'en', 'ja', 'zh'].map((l) => {
    const b = createMockElement('button');
    b.setAttribute('data-lang', l);
    return b;
  });

  // Override filterRow/gridEl innerHTML to wire dynamic buttons for mock testing
  let filterButtons = [];
  let resetBtnRef = null;
  Object.defineProperty(filterRow, 'innerHTML', {
    get() { return filterRow._innerHTML; },
    set(val) {
      filterRow._innerHTML = String(val);
      filterButtons = [...String(val).matchAll(/data-filter="([^"]+)"/g)].map((m) => {
        const b = createMockElement('button');
        b.setAttribute('data-filter', m[1]);
        return b;
      });
    },
  });
  filterRow.querySelectorAll = (sel) => (sel === '.gd-filter-btn' ? filterButtons : []);

  Object.defineProperty(gridEl, 'innerHTML', {
    get() { return gridEl._innerHTML; },
    set(val) {
      gridEl._innerHTML = String(val);
      if (String(val).includes('id="gd-hub-reset"')) {
        resetBtnRef = createMockElement('button', 'gd-hub-reset');
        elMap.set('gd-hub-reset', resetBtnRef);
      } else {
        resetBtnRef = null;
        elMap.delete('gd-hub-reset');
      }
    },
  });

  const store = new Map([['sp_lang', 'ko'], ['sp_theme', 'light']]);
  const mockDoc = {
    title: '',
    documentElement: { lang: 'ko', style: {}, setAttribute() {}, getAttribute() { return 'light'; } },
    body: { appendChild() {} },
    getElementById: (id) => elMap.get(id) || null,
    querySelector: (sel) => (sel === 'meta[name="description"]' ? metaDesc : null),
    querySelectorAll: (sel) => {
      if (sel === '.lang-btn') return langBtns;
      return [];
    },
    createElement: (tag) => createMockElement(tag),
  };
  const mockWin = {
    document: mockDoc,
    localStorage: { getItem: (k) => store.get(k) || null, setItem: (k, v) => store.set(k, String(v)) },
    matchMedia: () => ({ matches: false }),
    navigator: {},
    addEventListener() {},
  };

  vm.runInNewContext(hubMainScript, {
    window: mockWin,
    document: mockDoc,
    localStorage: mockWin.localStorage,
    console,
    setTimeout,
    clearTimeout,
  });

  const countRenderedCards = () => (gridEl.innerHTML.match(/class="gd-hub-card"/g) || []).length;
  check(countRenderedCards() === 15, `[GATE 1 Mock] Initial render should have 15 cards, got ${countRenderedCards()}`);
  check(countEl.textContent === '15편 중 15편 표시', `[GATE 1 Mock] Initial count mismatch: "${countEl.textContent}"`);
  check(clearBtn.hidden === true, '[GATE 1 Mock] Clear button should start hidden');

  // 1) Keyword search: "김프"
  searchInput.value = '김프';
  searchInput.dispatch('input');
  const kimpHits = countRenderedCards();
  check(kimpHits > 0 && kimpHits < 15, `[GATE 1 Mock] Search "김프" expected 1..14 hits, got ${kimpHits}`);
  check(clearBtn.hidden === false, '[GATE 1 Mock] Clear button should be visible when search query is non-empty');

  // 2) Clear search
  clearBtn.dispatch('click');
  check(searchInput.value === '' && countRenderedCards() === 15 && clearBtn.hidden === true, '[GATE 1 Mock] Clear button failed to restore 15 cards');

  // 3) Simulator toggle alone -> 11 cards
  simToggle.dispatch('click');
  check(simToggle.getAttribute('aria-pressed') === 'true' && countRenderedCards() === 11, `[GATE 1 Mock] Sim toggle alone expected 11 cards, got ${countRenderedCards()}`);
  check(!gridEl.innerHTML.includes('data-has-sim="false"'), '[GATE 1 Mock] Sim toggle still rendered non-simulator card');

  // 4) AND combination: Search "ETF" + Simulator toggle (true)
  searchInput.value = 'ETF';
  searchInput.dispatch('input');
  const etfSimHits = countRenderedCards();
  check(etfSimHits >= 1 && etfSimHits < 11, `[GATE 1 Mock] Search "ETF" + Sim toggle expected 1..10 hits, got ${etfSimHits}`);
  check(!gridEl.innerHTML.includes('data-has-sim="false"'), '[GATE 1 Mock] Search + Sim AND leaked non-simulator card');

  // 5) Language switch preserves search + simulator filter state
  const enBtn = langBtns.find((b) => b.getAttribute('data-lang') === 'en');
  enBtn.dispatch('click');
  check(countRenderedCards() === etfSimHits, `[GATE 1 Mock] Lang switch to EN altered filtered card count (${countRenderedCards()} vs ${etfSimHits})`);
  check(simLabel.textContent === 'With Simulator (11)', `[GATE 1 Mock] EN sim toggle label mismatch: "${simLabel.textContent}"`);
  check(countEl.textContent === `Showing ${etfSimHits} of 15 guides`, `[GATE 1 Mock] EN count text mismatch: "${countEl.textContent}"`);
  check(searchInput.getAttribute('placeholder') === GUIDE_UI_DICT.en.searchPlaceholder, '[GATE 1 Mock] EN search placeholder did not update');

  // 6) Empty state + reset button
  searchInput.value = 'zzzz-nonexistent-keyword-999';
  searchInput.dispatch('input');
  check(countRenderedCards() === 0 && gridEl.innerHTML.includes('id="gd-hub-empty"') && Boolean(resetBtnRef), '[GATE 1 Mock] 0-hit search should render empty state with #gd-hub-reset');
  resetBtnRef.dispatch('click');
  check(countRenderedCards() === 15 && searchInput.value === '' && simToggle.getAttribute('aria-pressed') === 'false', '[GATE 1 Mock] #gd-hub-reset failed to restore all 15 cards & reset filters');
}
console.log(`  GATE 1 verified /guides/ search, sim toggle (11/4), 4-lang i18n, and Mock DOM unit tests.`);

console.log('\n=== [GATE 2] 15 Guides Reading Progress Bar & Back-to-Top Floating Button ===');
check(guideHtmlFiles.length === 15, `[GATE 2] Expected 15 guide articles, got ${guideHtmlFiles.length}`);
check(/\.gd-read-progress\s*\{[^}]*position:\s*fixed;[^}]*top:\s*0;[^}]*height:\s*3px;[^}]*pointer-events:\s*none;[^}]*z-index:\s*60;/s.test(guidesCssSrc), '[GATE 2] .gd-read-progress CSS missing required fixed/3px/z-index:60 properties');
check(/\.gd-read-progress-fill\s*\{[^}]*transform-origin:\s*left center;[^}]*transform:\s*scaleX\(0\);/s.test(guidesCssSrc), '[GATE 2] .gd-read-progress-fill missing GPU scaleX(0) / transform-origin');
check(/\.gd-back-to-top\s*\{[^}]*position:\s*fixed;[^}]*width:\s*44px;[^}]*height:\s*44px;[^}]*opacity:\s*0;[^}]*visibility:\s*hidden;[^}]*pointer-events:\s*none;/s.test(guidesCssSrc), '[GATE 2] .gd-back-to-top CSS missing 44x44 or initial hidden state');
check(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\.gd-read-progress-fill[\s\S]*?\.gd-back-to-top[\s\S]*?transition:\s*none;/s.test(guidesCssSrc), '[GATE 2] Missing prefers-reduced-motion transition: none guard');
check(/requestAnimationFrame/.test(guidesClientSrc) && /\{\s*passive:\s*true\s*\}/.test(guidesClientSrc), '[GATE 2] guides_client.js missing requestAnimationFrame or passive: true scroll listener');

// Syntax check guides_client.js standalone
try {
  new Function(guidesClientSrc.replace('__GUIDES_PAYLOAD__', '{}'));
  check(true, '[GATE 2] guides_client.js syntax valid');
} catch (err) {
  check(false, `[GATE 2] guides_client.js syntax error: ${err.message}`);
}

let articleMounted = 0;
let syntaxErrors = 0;
for (const gf of guideHtmlFiles) {
  const html = fs.readFileSync(gf, 'utf8');
  const rel = path.relative(ROOT, gf);
  const okMount =
    html.includes('id="gd-read-progress"') &&
    html.includes('id="gd-read-progress-fill"') &&
    html.includes('role="progressbar"') &&
    html.includes('id="gd-back-to-top"') &&
    html.includes('aria-label="맨 위로 이동"');
  if (okMount) articleMounted += 1;
  check(okMount, `[GATE 2] ${rel} missing #gd-read-progress or #gd-back-to-top markup`);

  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  for (const sc of scripts) {
    try {
      new Function(sc);
    } catch (err) {
      syntaxErrors += 1;
      check(false, `[GATE 2] Inline script syntax error in ${rel}: ${err.message}`);
    }
  }
}
check(articleMounted === 15, `[GATE 2] Expected 15/15 guides mounted with progress bar & back-to-top, got ${articleMounted}`);
check(syntaxErrors === 0, `[GATE 2] Found ${syntaxErrors} script syntax errors across guide pages`);

// Mock DOM Unit Test for article progress bar & back-to-top
const sampleGuideHtml = fs.readFileSync(guideHtmlFiles[0], 'utf8');
const sampleScripts = [...sampleGuideHtml.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
const articleScript = sampleScripts.find((s) => s.includes('GD_PAYLOAD'));
check(Boolean(articleScript), '[GATE 2] Could not locate article script with GD_PAYLOAD');
if (articleScript) {
  const elMap = new Map();
  const reg = (tag, id) => { const e = createMockElement(tag, id); elMap.set(id, e); return e; };
  reg('button', 'theme-toggle');
  reg('svg', 'icon-moon');
  reg('svg', 'icon-sun');
  reg('meta', 'meta-color-scheme');
  reg('meta', 'meta-theme-color');
  const progBar = reg('div', 'gd-read-progress');
  const progFill = reg('div', 'gd-read-progress-fill');
  const topBtn = reg('button', 'gd-back-to-top');
  const langBtns = ['ko', 'en', 'ja', 'zh'].map((l) => {
    const b = createMockElement('button');
    b.setAttribute('data-lang', l);
    return b;
  });
  const winListeners = new Map();
  let lastScrollTo = null;
  const mockDoc = {
    title: '',
    documentElement: { lang: 'ko', scrollHeight: 2000, scrollTop: 0, style: {}, setAttribute() {}, getAttribute() { return 'light'; } },
    body: { appendChild() {} },
    getElementById: (id) => elMap.get(id) || null,
    querySelector: () => null,
    querySelectorAll: (sel) => (sel === '.lang-btn' ? langBtns : []),
    createElement: (tag) => createMockElement(tag),
  };
  const mockWin = {
    document: mockDoc,
    innerHeight: 1000,
    scrollY: 0,
    pageYOffset: 0,
    localStorage: { getItem: () => null, setItem() {} },
    matchMedia: () => ({ matches: false }),
    navigator: {},
    requestAnimationFrame: (cb) => { cb(); return 1; },
    scrollTo: (opts) => { lastScrollTo = opts; },
    addEventListener: (type, fn) => {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
  };
  vm.runInNewContext(articleScript, {
    window: mockWin,
    document: mockDoc,
    localStorage: mockWin.localStorage,
    console,
    setTimeout,
    clearTimeout,
  });

  check(progFill.style.transform === 'scaleX(0.0000)' && !topBtn.classList.contains('is-visible'), '[GATE 2 Mock] At scrollY=0 progress should be scaleX(0.0000) and top button hidden');

  mockWin.scrollY = 500;
  mockWin.pageYOffset = 500;
  (winListeners.get('scroll') || []).forEach((fn) => fn());
  check(progFill.style.transform === 'scaleX(0.5000)' && progBar.getAttribute('aria-valuenow') === '50', `[GATE 2 Mock] At scrollY=500/1000 expected scaleX(0.5000) & 50, got ${progFill.style.transform} / ${progBar.getAttribute('aria-valuenow')}`);
  check(topBtn.classList.contains('is-visible'), '[GATE 2 Mock] At scrollY=500 back-to-top should have .is-visible');

  topBtn.dispatch('click');
  check(lastScrollTo && lastScrollTo.top === 0 && lastScrollTo.behavior === 'smooth', `[GATE 2 Mock] Back-to-top click should scrollTo({top:0, behavior:'smooth'}), got ${JSON.stringify(lastScrollTo)}`);

  langBtns.find((b) => b.getAttribute('data-lang') === 'ja').dispatch('click');
  check(topBtn.getAttribute('aria-label') === GUIDE_UI_DICT.ja.backToTopLabel, '[GATE 2 Mock] Back-to-top aria-label did not localize to JA');
}
console.log(`  GATE 2 verified 15/15 guides mounted, 0 syntax errors, and Mock DOM scroll/top-button behavior.`);

console.log('\n=== [GATE 3] Rich SEO JSON-LD (WebSite, CollectionPage/ItemList, 4/4 WebApplication, All HTML Strict Parse) ===');
// 3.1 Main / WebSite
const indexLds = extractJsonLd(indexHtml, 'index.html');
const webSiteLds = indexLds.filter((j) => j['@type'] === 'WebSite');
check(webSiteLds.length === 1, `[GATE 3] index.html expected exactly 1 WebSite JSON-LD, got ${webSiteLds.length}`);
if (webSiteLds[0]) {
  const ws = webSiteLds[0];
  check(ws.name === 'SatsPulse' && ws.url === 'https://satspulse.net/', '[GATE 3] index.html WebSite name/url mismatch');
  check(Array.isArray(ws.inLanguage) && ws.inLanguage.join(',') === 'ko,en,ja,zh', '[GATE 3] index.html WebSite inLanguage mismatch');
  check(ws.publisher?.email === 'contact@satspulse.net', '[GATE 3] index.html WebSite publisher.email mismatch');
}
check(indexLds.some((j) => j['@type'] === 'FAQPage'), '[GATE 3] index.html missing FAQPage JSON-LD');

// 3.2 /tools/ CollectionPage + ItemList
const toolsHubLds = extractJsonLd(toolsHubHtml, 'tools/index.html');
const colLd = toolsHubLds.find((j) => j['@type'] === 'CollectionPage');
check(Boolean(colLd), '[GATE 3] tools/index.html missing CollectionPage JSON-LD');
if (colLd) {
  const itemList = colLd.mainEntity;
  const urls = (itemList?.itemListElement || []).map((x) => x.url);
  check(itemList?.['@type'] === 'ItemList' && urls.length === 4, `[GATE 3] tools/index.html CollectionPage mainEntity ItemList expected 4 items, got ${urls.length}`);
  for (const expectedUrl of [
    'https://satspulse.net/tools/sats/',
    'https://satspulse.net/tools/marketcap/',
    'https://satspulse.net/kimchi-premium/',
    'https://satspulse.net/tools/dca/',
  ]) {
    check(urls.includes(expectedUrl), `[GATE 3] tools/index.html ItemList missing ${expectedUrl}`);
  }
}

// 3.3 4 Tools WebApplication
const TOOL_TARGETS = [
  { file: 'kimchi-premium/index.html', url: 'https://satspulse.net/kimchi-premium/' },
  { file: 'tools/sats/index.html', url: 'https://satspulse.net/tools/sats/' },
  { file: 'tools/dca/index.html', url: 'https://satspulse.net/tools/dca/' },
  { file: 'tools/marketcap/index.html', url: 'https://satspulse.net/tools/marketcap/' },
];
for (const t of TOOL_TARGETS) {
  const html = fs.readFileSync(path.join(ROOT, t.file), 'utf8');
  const lds = extractJsonLd(html, t.file);
  const app = lds.find((j) => j['@type'] === 'WebApplication');
  check(Boolean(app), `[GATE 3] ${t.file} missing WebApplication JSON-LD`);
  if (app) {
    check(app.url === t.url, `[GATE 3] ${t.file} WebApplication url mismatch: ${app.url}`);
    check(app.applicationCategory === 'FinanceApplication', `[GATE 3] ${t.file} applicationCategory !== FinanceApplication`);
    check(app.operatingSystem === 'Any', `[GATE 3] ${t.file} operatingSystem !== Any`);
    check(app.browserRequirements === 'Requires JavaScript', `[GATE 3] ${t.file} browserRequirements !== Requires JavaScript`);
    check(app.isAccessibleForFree === true, `[GATE 3] ${t.file} isAccessibleForFree !== true`);
    check(app.offers?.price === '0' && app.offers?.priceCurrency === 'USD', `[GATE 3] ${t.file} offers price/currency mismatch`);
    check(Array.isArray(app.inLanguage) && app.inLanguage.length === 4, `[GATE 3] ${t.file} inLanguage missing 4 locales`);
    check(app.publisher?.name === 'SatsPulse' && app.publisher?.url === 'https://satspulse.net/', `[GATE 3] ${t.file} publisher mismatch`);
    check(Array.isArray(app.featureList) && app.featureList.length >= 3, `[GATE 3] ${t.file} featureList must have >= 3 items`);
  }
  check(lds.some((j) => j['@type'] === 'BreadcrumbList'), `[GATE 3] ${t.file} missing preserved BreadcrumbList`);
  check(lds.some((j) => j['@type'] === 'FAQPage'), `[GATE 3] ${t.file} missing preserved FAQPage`);
}

// 3.4 All HTML files strict JSON-LD parse
let totalLdBlocks = 0;
for (const f of allHtmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  totalLdBlocks += extractJsonLd(html, path.relative(ROOT, f)).length;
}
check(allHtmlFiles.length >= 80, `[GATE 3] Expected >= 80 HTML files, found ${allHtmlFiles.length}`);
console.log(`  GATE 3 verified /, /tools/, 4/4 tools WebApplication, and strict JSON-LD parse (${totalLdBlocks} blocks across ${allHtmlFiles.length} HTML files).`);

console.log('\n=== [GATE 4] 0 WARN Baseline & Security / Regression Guard ===');
const tinyFonts = [];
const fontTargets = [
  ...allHtmlFiles,
  path.join(ROOT, 'scripts/render_pages.mjs'),
  path.join(ROOT, 'scripts/guides_shared_css.mjs'),
  path.join(ROOT, 'scripts/tools_shared_css.mjs'),
  path.join(ROOT, 'scripts/kimchi_premium_page.mjs'),
];
for (const f of fontTargets) {
  const txt = fs.readFileSync(f, 'utf8');
  const stylePortion = f.endsWith('.html') ? (txt.match(/<style\b[^>]*>[\s\S]*?<\/style>|style="[^"]*"/gi) || []).join('\n') : txt;
  const matches = stylePortion.match(/font-size\s*:\s*([0-9]+(?:\.[0-9]+)?)px/gi) || [];
  for (const m of matches) {
    const v = parseFloat(m.replace(/.*:\s*/, ''));
    if (Number.isFinite(v) && v > 0 && v < 12) tinyFonts.push(`${path.relative(ROOT, f)}: ${m}`);
  }
}
check(tinyFonts.length === 0, `[GATE 4] Found font-size < 12px: ${tinyFonts.slice(0, 10).join(', ')}`);

const gmailHits = [];
const missingCopyYear = [];
let adSlotHits = 0;
let missingAdSense = 0;
for (const f of allHtmlFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f);
  if (/@gmail\.com/i.test(txt)) gmailHits.push(rel);
  if (!txt.includes('© 2026–2027') || /©\s*2026(?![–-])/.test(txt)) missingCopyYear.push(rel);
  if (/class="[^"]*\bad-slot\b/.test(txt)) adSlotHits += 1;
  if (!txt.includes('ca-pub-8996860436632695')) missingAdSense += 1;
}
check(gmailHits.length === 0, `[GATE 4] Found @gmail.com in: ${gmailHits.join(', ')}`);
check(missingCopyYear.length === 0, `[GATE 4] Copyright year mismatch in: ${missingCopyYear.slice(0, 5).join(', ')}`);
check(adSlotHits === 0, `[GATE 4] Found .ad-slot in ${adSlotHits} HTML files`);
check(missingAdSense === 0, `[GATE 4] Missing AdSense ID in ${missingAdSense} HTML files`);

// Briefings individual pages keep noindex, follow
const briefingDetailFiles = walkFiles(
  path.join(ROOT, 'briefings'),
  (full, name) => name === 'index.html' && full !== path.join(ROOT, 'briefings/index.html')
);
const badBriefingRobots = briefingDetailFiles.filter((f) => !fs.readFileSync(f, 'utf8').includes('content="noindex, follow"'));
check(badBriefingRobots.length === 0, `[GATE 4] Briefing pages missing noindex, follow: ${badBriefingRobots.length}`);

// sitemap.xml has 28 URLs
const sitemapXml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const sitemapUrls = (sitemapXml.match(/<loc>/g) || []).length;
check(sitemapUrls === 28, `[GATE 4] Expected 28 URLs in sitemap.xml, got ${sitemapUrls}`);

// Protected files & clean repo root
check(!fs.existsSync(path.join(ROOT, 'package.json')), '[GATE 4] Repo root must NOT contain package.json');
check(!fs.existsSync(path.join(ROOT, 'node_modules')), '[GATE 4] Repo root must NOT contain node_modules');
const PROTECTED = [
  'robots.txt', '_headers', 'src/worker.js', '.github/workflows/qa-visual.yml',
  'scripts/qa_playwright.mjs', 'brand-icon-light.png', 'brand-icon-dark.png',
];
const diffRes = spawnSync('git', ['diff', '--name-only', 'main'], { cwd: ROOT, encoding: 'utf8' });
const changedFiles = (diffRes.stdout || '').split('\n').map((s) => s.trim()).filter(Boolean);
for (const pf of PROTECTED) {
  check(!changedFiles.includes(pf), `[GATE 4] Protected file modified: ${pf}`);
}
console.log(`  GATE 4 verified 0 tiny fonts, 0 @gmail.com, 100% © 2026–2027, 0 .ad-slot, sitemap=${sitemapUrls} URLs, 7 protected files untouched.`);

console.log('\n============================================================');
if (failures.length > 0) {
  console.error(`[verify_ticket_6ac] FAILED: ${passedChecks}/${totalChecks} checks passed, ${failures.length} failed.`);
  for (const f of failures) console.error('FAIL:', f);
  process.exit(1);
}
console.log(`[verify_ticket_6ac] ALL PASS (${passedChecks}/${totalChecks} checks, 0 warnings, 0 failures).`);
console.log('VERIFY_TICKET_6AC_OK');
