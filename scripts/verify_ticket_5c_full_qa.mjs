#!/usr/bin/env node
/**
 * SatsPulse Ticket 5C — Full 28-URL + All-HTML QA Verification Suite (Checklist #24, No Playwright)
 *
 * [GATE 1] Task 0 Hotfix Gate (Official BI PNG + Sans-serif Stack + 1-Column FAQ Accordion + Automation Health):
 *   - scripts/tools_share_client.js loads same-origin /brand-icon-dark.png & /brand-icon-light.png,
 *     0 monospace font declarations, unified sans-serif stack, fallback circular gold-orange ₿ emblem,
 *     and passes Mock Canvas unit tests (both image-loaded & fallback paths, dark & light).
 *   - index.html .faq-grid is 1-column (1fr) vertical accordion with align-items: start,
 *     5 items synced with FAQPage JSON-LD & 4-lang EVERGREEN_DATA,
 *     and Mock DOM unit test verifies click + Enter/Space toggling .open/aria-expanded/hidden/+/- & 4-lang persistence.
 *   - Automation pipeline health checks (update-weekly.yml v7/Node24/concurrency/timeout, render_pages noindex+ca-pub+guides cross-links).
 *
 * [GATE 2] SEO · Open Graph · KakaoTalk/X Share Card Integrity (All 28 Sitemap URLs + All HTML JSON-LD):
 *   - Unique non-empty <title>, unique non-empty <meta name="description">, exact <link rel="canonical">.
 *   - og:title, og:description, og:url, og:image, twitter:card, twitter:image present;
 *     every og:image / twitter:image local file exists with valid PNG/WEBP/JPEG magic header.
 *   - Every <script type="application/ld+json"> across all repo HTML parses cleanly with @context and @type.
 *
 * [GATE 3] iOS PWA & Mobile/Theme Meta Integrity:
 *   - manifest.webmanifest exists, parses cleanly, all referenced icons exist with valid image headers.
 *   - All 28 core URLs have apple-touch-icon (file exists), apple-mobile-web-app-capable, theme-color,
 *     and viewport without user-scalable=no.
 *
 * [GATE 4] Accessibility (A11y) & 4-Language i18n Polish:
 *   - Every <img> has valid alt attribute (non-empty for non-decorative images).
 *   - Every icon-only <button> and <input type="range"|"number"> has an accessible name (aria-label / aria-labelledby / <label for>).
 *   - :focus-visible styling present across all 28 core URLs.
 *   - 0 untranslated placeholders (TODO, TBD, undefined, NaN, [object Object]) in visible HTML / 4-lang dictionaries,
 *     and 0 ambiguous standalone ¥ currency marks in Chinese (zh) strings.
 *
 * [GATE 5] AdSense Compliance & CSP Safety Final Audit:
 *   - Zero disallowed external script/style/img/font domains vs _headers CSP policy.
 *   - 100% ca-pub-8996860436632695 across all HTML, 0 .ad-slot, 100% noindex,follow on individual briefings,
 *     exact 28 URLs in sitemap.xml (0 individual briefings), ads.txt pub-8996860436632695 match,
 *     0 broken internal links / #anchors / local image paths, 0 inline <script> syntax errors,
 *     0 CSS font-size < 12px declarations, protected files untouched, no root package.json/node_modules.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { DCA_DICT } from './tool_dca_content.mjs';
import { MCAP_DICT } from './tool_marketcap_content.mjs';
import { SATS_DICT } from './tool_sats_content.mjs';
import { TOOLS_HUB_DICT } from './tools_hub_content.mjs';
import { KP } from './kimchi_premium_content.mjs';
import { GUIDES } from './guides_data/index.mjs';

const ROOT = process.cwd();
const SITE_URL = 'https://satspulse.net';
const ADSENSE_PUB = 'pub-8996860436632695';
const ADSENSE_CA = 'ca-pub-8996860436632695';
const LANGS = ['ko', 'en', 'ja', 'zh'];

let passed = 0;
const failures = [];

function check(cond, msg) {
  if (cond) passed++;
  else failures.push(msg);
}

function walkHtml(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === 'qa-artifacts') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(full, out);
    else if (ent.isFile() && ent.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function isValidImageHeader(filePath) {
  if (!fs.existsSync(filePath)) return { ok: false, fmt: 'missing' };
  const buf = fs.readFileSync(filePath);
  if (buf.length < 12) return { ok: false, fmt: 'too-small' };
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { ok: true, fmt: 'PNG' };
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ok: true, fmt: 'JPEG' };
  // WEBP: RIFF....WEBP
  if (buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') return { ok: true, fmt: 'WEBP' };
  return { ok: false, fmt: 'unknown' };
}

function getMetaContent(html, attrName, attrVal) {
  const re = new RegExp(`<meta\\b[^>]*\\b${attrName}=["']${attrVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`, 'i');
  const m = html.match(re);
  if (!m) return null;
  const cm = m[0].match(/\bcontent=["']([^"']*)["']/i);
  return cm ? cm[1].trim() : '';
}

function getLinkHref(html, relVal) {
  const tags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const rm = tag.match(/\brel=["']([^"']*)["']/i);
    if (!rm) continue;
    const rels = rm[1].toLowerCase().split(/\s+/);
    if (rels.includes(relVal.toLowerCase())) {
      const hm = tag.match(/\bhref=["']([^"']*)["']/i);
      return hm ? hm[1].trim() : '';
    }
  }
  return null;
}

function urlToLocalHtml(loc) {
  const u = new URL(loc);
  const p = u.pathname;
  if (p === '/') return path.join(ROOT, 'index.html');
  const clean = p.replace(/^\/+/, '').replace(/\/+$/, '');
  const asDir = path.join(ROOT, clean, 'index.html');
  if (fs.existsSync(asDir)) return asDir;
  return path.join(ROOT, clean);
}

console.log('=== SatsPulse Ticket 5C Full QA Verification Suite (5 Mandatory FAIL Gates) ===');

// ============================================================================
// [GATE 1] Task 0 Hotfix Gate & Automation Pipeline Health
// ============================================================================
const shareSrc = fs.readFileSync(path.join(ROOT, 'scripts/tools_share_client.js'), 'utf8');
check(shareSrc.includes("'/brand-icon-dark.png'"), '[GATE 1] tools_share_client.js missing /brand-icon-dark.png loader');
check(shareSrc.includes("'/brand-icon-light.png'"), '[GATE 1] tools_share_client.js missing /brand-icon-light.png loader');
check(isValidImageHeader(path.join(ROOT, 'brand-icon-dark.png')).ok, '[GATE 1] /brand-icon-dark.png missing or invalid PNG');
check(isValidImageHeader(path.join(ROOT, 'brand-icon-light.png')).ok, '[GATE 1] /brand-icon-light.png missing or invalid PNG');
check(!/monospace|SFMono-Regular|JetBrains Mono|Menlo/i.test(shareSrc), '[GATE 1] tools_share_client.js still contains monospace font reference');
check(shareSrc.includes('Pretendard') && shareSrc.includes('Apple SD Gothic Neo') && shareSrc.includes('Malgun Gothic') && shareSrc.includes('Noto Sans KR'), '[GATE 1] tools_share_client.js missing unified CJK/Latin sans-serif stack');
check(!shareSrc.includes('spDrawBrandSymbol'), '[GATE 1] tools_share_client.js still has legacy arbitrary pulse spDrawBrandSymbol');
check(shareSrc.includes('spDrawFallbackBtcEmblem') && shareSrc.includes('₿'), '[GATE 1] tools_share_client.js missing circular gold-orange ₿ fallback emblem');
check(/async\s+function\s+spRenderShareCardPng\s*\(/.test(shareSrc), '[GATE 1] spRenderShareCardPng must be async');

// Check all 3 tool pages & clients invoke async spRenderShareCardPng
for (const key of ['dca', 'marketcap', 'sats']) {
  const clientSrc = fs.readFileSync(path.join(ROOT, `scripts/tool_${key}_client.js`), 'utf8');
  const toolHtml = fs.readFileSync(path.join(ROOT, `tools/${key}/index.html`), 'utf8');
  check(/await\s+spRenderShareCardPng\s*\(/.test(clientSrc), `[GATE 1] tool_${key}_client.js missing await spRenderShareCardPng(...)`);
  check(toolHtml.includes("'/brand-icon-dark.png'") && toolHtml.includes("'/brand-icon-light.png'"), `[GATE 1] tools/${key}/index.html missing updated same-origin BI loader (re-render needed)`);
  check(toolHtml.includes('async function spRenderShareCardPng('), `[GATE 1] tools/${key}/index.html missing updated async spRenderShareCardPng`);
}

// Mock Canvas unit tests: (a) official Image loaded & composited in dark/light, (b) fallback circular ₿ when Image fails
async function runMockCanvasTest(theme, simulateImageSuccess) {
  const downloads = [];
  const fontsUsed = [];
  const loadedSrcs = [];
  let drawImageCalls = 0;
  let arcCalls = 0;
  let clipCalls = 0;
  let drewFallbackBtc = false;
  let canvasSize = null;

  const mockCtx = {
    _font: '',
    get font() { return this._font; },
    set font(v) { this._font = String(v); fontsUsed.push(this._font); },
    scale() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    fillRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    arcTo() {},
    arc() { arcCalls++; },
    closePath() {},
    fill() {},
    stroke() {},
    save() {},
    restore() {},
    clip() { clipCalls++; },
    drawImage() { drawImageCalls++; },
    fillText(txt) { if (String(txt).includes('₿')) drewFallbackBtc = true; },
    measureText(s) { return { width: String(s || '').length * 9 }; },
  };

  const mockDoc = {
    documentElement: { getAttribute: (a) => (a === 'data-theme' ? theme : 'ko') },
    getElementById: () => null,
    createElement(tag) {
      if (tag === 'canvas') {
        const c = {
          width: 0,
          height: 0,
          getContext: (k) => (k === '2d' ? mockCtx : null),
          toBlob(cb) {
            canvasSize = [c.width, c.height];
            cb({ size: 2048, type: 'image/png' });
          },
          toDataURL: () => 'data:image/png;base64,AAAA',
        };
        return c;
      }
      return {
        href: '',
        download: '',
        click() { downloads.push(this.download); },
      };
    },
    body: { appendChild() {}, removeChild() {} },
  };

  class MockImage {
    constructor() {
      this.naturalWidth = 128;
      this.naturalHeight = 128;
      this.width = 128;
      this.height = 128;
    }
    set src(val) {
      this._src = val;
      loadedSrcs.push(val);
      Promise.resolve().then(() => {
        if (simulateImageSuccess && typeof this.onload === 'function') this.onload();
        else if (!simulateImageSuccess && typeof this.onerror === 'function') this.onerror(new Error('mock fail'));
      });
    }
    get src() { return this._src; }
  }

  const sandbox = vm.createContext({
    document: mockDoc,
    Image: MockImage,
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL() {} },
    setTimeout: (fn) => { return 1; },
    clearTimeout() {},
  });
  vm.runInContext(shareSrc, sandbox);

  const ok = await sandbox.spRenderShareCardPng({
    toolKey: 'sats',
    toolTitle: 'Sats 환산 계산기',
    chips: [{ label: '₩100,000', accent: true }, { label: 'KRW' }],
    heroLabel: '환산 사토시',
    heroValue: '156,250 Sats',
    heroBadge: '0.00156250 BTC',
    heroTone: 'orange',
    heroSub: '1 Sat당 현재 가격: ₩0.640',
    cards: [
      { label: 'BTC 시세', value: '₩128,450,000', sub: '$91,500', sub2: '1 Sat당 현재 가격: ₩0.640' },
      { label: '커피 한 잔', value: '7,031 Sats', sub: '₩4,500 기준' },
      { label: '비율', value: '0.16%', progress: 16, sub: '1억 Sats 대비' },
    ],
    watermarkUrl: 'satspulse.net/tools/sats/',
    disclaimer: '정보 제공 목적 · 투자 권유 아님',
  });

  return { ok, downloads, fontsUsed, loadedSrcs, drawImageCalls, arcCalls, clipCalls, drewFallbackBtc, canvasSize };
}

for (const theme of ['dark', 'light']) {
  const expectedIcon = theme === 'dark' ? '/brand-icon-dark.png' : '/brand-icon-light.png';
  const rImg = await runMockCanvasTest(theme, true);
  check(rImg.ok === true, `[GATE 1] Mock Canvas (${theme}, BI image) returned false`);
  check(rImg.loadedSrcs.includes(expectedIcon), `[GATE 1] Mock Canvas (${theme}) did not request ${expectedIcon}`);
  check(rImg.drawImageCalls === 1 && rImg.clipCalls >= 2 && rImg.arcCalls >= 2, `[GATE 1] Mock Canvas (${theme}) did not composite BI into circular clip slot`);
  check(rImg.fontsUsed.length > 5 && rImg.fontsUsed.every((f) => !/monospace/i.test(f)), `[GATE 1] Mock Canvas (${theme}) used monospace font in ctx.font`);
  check(rImg.canvasSize && rImg.canvasSize[0] === 2400 && rImg.canvasSize[1] === 1350, `[GATE 1] Mock Canvas (${theme}) size invalid`);
  check(rImg.downloads.length === 1 && /^satspulse-sats-\d{8}\.png$/.test(rImg.downloads[0]), `[GATE 1] Mock Canvas (${theme}) filename invalid`);

  const rFb = await runMockCanvasTest(theme, false);
  check(rFb.ok === true && rFb.drawImageCalls === 0 && rFb.drewFallbackBtc === true, `[GATE 1] Mock Canvas (${theme}, fallback) did not render circular ₿ fallback`);
  check(rFb.fontsUsed.every((f) => !/monospace/i.test(f)), `[GATE 1] Mock Canvas (${theme}, fallback) used monospace font`);
}

// FAQ 1-column & Mock DOM toggle verification on index.html
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const faqGridCssMatch = indexHtml.match(/\.faq-grid\s*\{([^}]*)\}/);
check(Boolean(faqGridCssMatch), '[GATE 1] index.html missing .faq-grid CSS block');
if (faqGridCssMatch) {
  const cssBody = faqGridCssMatch[1];
  check(/grid-template-columns\s*:\s*1fr\s*;/.test(cssBody), '[GATE 1] index.html .faq-grid must be 1-column (grid-template-columns: 1fr)');
  check(!/repeat\s*\(\s*2/.test(cssBody), '[GATE 1] index.html .faq-grid still contains 2-column repeat(2, ...)');
  check(/align-items\s*:\s*start\s*;/.test(cssBody), '[GATE 1] index.html .faq-grid missing align-items: start');
}

const indexScripts = [...indexHtml.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
const mainIndexScript = indexScripts.sort((a, b) => b.length - a.length)[0] || '';
const toggleFnMatch = mainIndexScript.match(/function toggleFaqItem\([\s\S]*?\n    \}/);
const bindFnMatch = mainIndexScript.match(/function bindFaqGridEvents\([\s\S]*?\n    \}/);
check(Boolean(toggleFnMatch && bindFnMatch), '[GATE 1] index.html missing toggleFaqItem() or bindFaqGridEvents()');

if (toggleFnMatch && bindFnMatch) {
  // Build lightweight Mock DOM for #faq-grid with 5 FAQ items and test click + Enter + Space + re-render persistence
  const createClassList = (initial = []) => {
    const set = new Set(initial);
    return {
      contains: (c) => set.has(c),
      add: (c) => set.add(c),
      remove: (c) => set.delete(c),
      toggle: (c, force) => {
        if (force === undefined) {
          if (set.has(c)) { set.delete(c); return false; }
          set.add(c); return true;
        }
        if (force) set.add(c); else set.delete(c);
        return Boolean(force);
      },
    };
  };

  const listeners = {};
  const makeItems = (openSet) => Array.from({ length: 5 }, (_, idx) => {
    const isOpen = openSet.has(idx);
    const attrs = { 'data-faq-idx': String(idx) };
    const btnAttrs = { 'aria-expanded': isOpen ? 'true' : 'false' };
    const icon = { textContent: isOpen ? '−' : '+' };
    const body = { hidden: !isOpen };
    const item = {
      classList: createClassList(isOpen ? ['faq-item', 'open'] : ['faq-item']),
      getAttribute: (k) => attrs[k] ?? null,
      querySelector: (sel) => {
        if (sel === '.faq-q') return btn;
        if (sel === '.faq-icon') return icon;
        if (sel === '.faq-a') return body;
        return null;
      },
    };
    const btn = {
      getAttribute: (k) => btnAttrs[k] ?? null,
      setAttribute: (k, v) => { btnAttrs[k] = String(v); },
      closest: (sel) => (sel === '.faq-q' ? btn : (sel === '.faq-item' ? item : null)),
    };
    const spanInsideBtn = {
      closest: (sel) => (sel === '.faq-q' ? btn : (sel === '.faq-item' ? item : null)),
    };
    return { item, btn, spanInsideBtn, icon, body };
  });

  const faqCtx = vm.createContext({ state: { openFaqs: new Set([0]) } });
  vm.runInContext(toggleFnMatch[0] + '\n' + bindFnMatch[0], faqCtx);

  let mockItems = makeItems(faqCtx.state.openFaqs);
  const fGrid = {
    addEventListener(ev, fn) { (listeners[ev] ||= []).push(fn); },
    contains(el) { return mockItems.some((m) => m.btn === el || m.spanInsideBtn === el || m.item === el); },
  };
  faqCtx.bindFaqGridEvents(fGrid);

  // Test clicking inner span of all 5 items (0 closes, 1..4 open)
  for (let i = 0; i < 5; i++) {
    const wasOpen = mockItems[i].item.classList.contains('open');
    listeners.click.forEach((fn) => fn({ target: mockItems[i].spanInsideBtn }));
    const nowOpen = mockItems[i].item.classList.contains('open');
    check(nowOpen === !wasOpen, `[GATE 1] Mock DOM FAQ #${i} click did not toggle .open`);
    check(mockItems[i].btn.getAttribute('aria-expanded') === String(nowOpen), `[GATE 1] Mock DOM FAQ #${i} aria-expanded out of sync`);
    check(mockItems[i].icon.textContent === (nowOpen ? '−' : '+'), `[GATE 1] Mock DOM FAQ #${i} icon out of sync`);
    check(mockItems[i].body.hidden === !nowOpen, `[GATE 1] Mock DOM FAQ #${i} body.hidden out of sync`);
  }

  // Test keyboard Enter & Space on FAQ #2
  let prevented = 0;
  listeners.keydown.forEach((fn) => fn({ key: 'Enter', repeat: false, target: mockItems[2].btn, preventDefault() { prevented++; } }));
  check(prevented === 1 && !mockItems[2].item.classList.contains('open') && mockItems[2].btn.getAttribute('aria-expanded') === 'false', '[GATE 1] Mock DOM FAQ Enter key toggle failed');
  listeners.keydown.forEach((fn) => fn({ key: ' ', repeat: false, target: mockItems[2].btn, preventDefault() { prevented++; } }));
  check(prevented === 2 && mockItems[2].item.classList.contains('open') && mockItems[2].btn.getAttribute('aria-expanded') === 'true', '[GATE 1] Mock DOM FAQ Space key toggle failed');

  // Simulate language switch DOM rebuild (same fGrid, fresh children, calling bindFaqGridEvents again must NOT duplicate listeners)
  mockItems = makeItems(faqCtx.state.openFaqs);
  faqCtx.bindFaqGridEvents(fGrid);
  check(listeners.click.length === 1 && listeners.keydown.length === 1, '[GATE 1] bindFaqGridEvents duplicated listeners after language switch');
  const before = mockItems[3].item.classList.contains('open');
  listeners.click.forEach((fn) => fn({ target: mockItems[3].spanInsideBtn }));
  check(mockItems[3].item.classList.contains('open') === !before, '[GATE 1] FAQ click broken after simulated language switch');
}

// Automation pipeline health verification
const weeklyWf = fs.readFileSync(path.join(ROOT, '.github/workflows/update-weekly.yml'), 'utf8');
const briefingWf = fs.readFileSync(path.join(ROOT, '.github/workflows/update-briefing.yml'), 'utf8');
const renderPagesSrc = fs.readFileSync(path.join(ROOT, 'scripts/render_pages.mjs'), 'utf8');
const sitemapScriptSrc = fs.readFileSync(path.join(ROOT, 'scripts/build_sitemap.mjs'), 'utf8');
check(weeklyWf.includes('actions/checkout@v7') && weeklyWf.includes('actions/setup-node@v7') && !weeklyWf.includes('@v4'), '[GATE 1] update-weekly.yml still uses deprecated v4 actions');
check(weeklyWf.includes('concurrency:') && weeklyWf.includes('timeout-minutes:'), '[GATE 1] update-weekly.yml missing concurrency or timeout-minutes');
check(briefingWf.includes('actions/checkout@v7') && briefingWf.includes('actions/setup-node@v7'), '[GATE 1] update-briefing.yml action version drift');
check(renderPagesSrc.includes("robots: 'noindex, follow'") && renderPagesSrc.includes(`'${ADSENSE_CA}'`), '[GATE 1] render_pages.mjs missing briefing noindex or ca-pub constant');
check(renderPagesSrc.includes('/guides/macro-liquidity-m2-dxy-bitcoin/'), '[GATE 1] render_pages.mjs weekly template missing /guides/ cross-links');
check(sitemapScriptSrc.includes('/^\\/briefings\\/.+/'), '[GATE 1] build_sitemap.mjs missing individual briefing exclusion guard');

console.log('[GATE 1] Task 0 & Pipeline Health: BI=same-origin PNG (dark+light)+₿ fallback, monospace=0, FAQ=1-col+MockDOM(click/Enter/Space/i18n) OK, workflows=v7/Node24 OK');

// ============================================================================
// [GATE 2] SEO · Open Graph · KakaoTalk/X Share Card Integrity (28 URLs)
// ============================================================================
const sitemapXml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const sitemapLocs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
check(sitemapLocs.length === 28, `[GATE 2] sitemap.xml expected 28 URLs, found ${sitemapLocs.length}`);
check(sitemapLocs.every((u) => !/^https:\/\/satspulse\.net\/briefings\/.+/.test(u)), '[GATE 2] Individual briefing URL leaked into sitemap.xml');

const titlesMap = new Map();
const descsMap = new Map();
const checkedOgImages = new Set();

for (const loc of sitemapLocs) {
  const filePath = urlToLocalHtml(loc);
  const rel = path.relative(ROOT, filePath);
  check(fs.existsSync(filePath), `[GATE 2] Sitemap URL file missing on disk: ${loc} (${rel})`);
  if (!fs.existsSync(filePath)) continue;

  const html = fs.readFileSync(filePath, 'utf8');
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  const desc = getMetaContent(html, 'name', 'description') || '';
  const canonical = getLinkHref(html, 'canonical') || '';

  check(title.length >= 10, `[GATE 2] Empty or too-short <title> in ${rel}: "${title}"`);
  check(desc.length >= 20, `[GATE 2] Empty or too-short meta description in ${rel}: "${desc}"`);
  check(canonical === loc, `[GATE 2] Canonical mismatch in ${rel}: expected ${loc}, got ${canonical}`);

  if (titlesMap.has(title)) check(false, `[GATE 2] Duplicate <title> between ${titlesMap.get(title)} and ${rel}: "${title}"`);
  else titlesMap.set(title, rel);

  if (descsMap.has(desc)) check(false, `[GATE 2] Duplicate meta description between ${descsMap.get(desc)} and ${rel}`);
  else descsMap.set(desc, rel);

  const ogTitle = getMetaContent(html, 'property', 'og:title');
  const ogDesc = getMetaContent(html, 'property', 'og:description');
  const ogUrl = getMetaContent(html, 'property', 'og:url');
  const ogImg = getMetaContent(html, 'property', 'og:image');
  const twCard = getMetaContent(html, 'name', 'twitter:card');
  const twImg = getMetaContent(html, 'name', 'twitter:image');

  check(Boolean(ogTitle), `[GATE 2] Missing og:title in ${rel}`);
  check(Boolean(ogDesc), `[GATE 2] Missing og:description in ${rel}`);
  check(ogUrl === loc, `[GATE 2] og:url mismatch in ${rel}: expected ${loc}, got ${ogUrl}`);
  check(Boolean(ogImg && ogImg.startsWith(`${SITE_URL}/`)), `[GATE 2] Missing or non-satspulse og:image in ${rel}: ${ogImg}`);
  check(Boolean(twCard), `[GATE 2] Missing twitter:card in ${rel}`);
  check(Boolean(twImg && twImg.startsWith(`${SITE_URL}/`)), `[GATE 2] Missing or non-satspulse twitter:image in ${rel}: ${twImg}`);

  for (const imgUrl of [ogImg, twImg].filter(Boolean)) {
    const cleanRel = new URL(imgUrl).pathname.replace(/^\/+/, '');
    const imgDisk = path.join(ROOT, cleanRel);
    const info = isValidImageHeader(imgDisk);
    check(info.ok, `[GATE 2] Invalid or missing OG/Twitter image for ${rel}: ${cleanRel} (${info.fmt})`);
    if (info.ok) checkedOgImages.add(`${cleanRel}(${info.fmt})`);
  }
}

// Validate JSON-LD across ALL repo HTML files
const allHtmlFiles = walkHtml(ROOT).sort();
let jsonLdTotal = 0;
let jsonLdBad = 0;
for (const file of allHtmlFiles) {
  const rel = path.relative(ROOT, file);
  const html = fs.readFileSync(file, 'utf8');
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    jsonLdTotal++;
    try {
      const obj = JSON.parse(m[1]);
      const items = Array.isArray(obj) ? obj : [obj];
      for (const it of items) {
        if (!it || typeof it !== 'object' || !String(it['@context'] || '').includes('schema.org') || !it['@type']) {
          jsonLdBad++;
          failures.push(`[GATE 2] JSON-LD missing @context/@type in ${rel}`);
        }
      }
    } catch (e) {
      jsonLdBad++;
      failures.push(`[GATE 2] JSON-LD parse error in ${rel}: ${e.message}`);
    }
  }
}
check(jsonLdTotal >= allHtmlFiles.length && jsonLdBad === 0, `[GATE 2] JSON-LD audit failed: total=${jsonLdTotal}, bad=${jsonLdBad}`);

console.log(`[GATE 2] SEO & OG (28 URLs): titles=${titlesMap.size}/28 unique, descs=${descsMap.size}/28 unique, canonical+OG+Twitter=28/28, ogImages=${checkedOgImages.size} verified, JSON-LD=${jsonLdTotal}/${jsonLdTotal} OK`);

// ============================================================================
// [GATE 3] iOS PWA & Mobile/Theme Meta Integrity
// ============================================================================
const manifestPath = fs.existsSync(path.join(ROOT, 'manifest.webmanifest'))
  ? path.join(ROOT, 'manifest.webmanifest')
  : path.join(ROOT, 'manifest.json');
check(fs.existsSync(manifestPath), '[GATE 3] Neither manifest.webmanifest nor manifest.json exists');
let manifestIconsOk = 0;
if (fs.existsSync(manifestPath)) {
  try {
    const mf = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    check(Boolean(mf.name && mf.short_name && mf.start_url && mf.display), '[GATE 3] Manifest missing required PWA fields');
    check(Array.isArray(mf.icons) && mf.icons.length >= 2, '[GATE 3] Manifest icons array too small');
    for (const ic of mf.icons || []) {
      const icRel = String(ic.src || '').replace(/^\/+/, '').split('?')[0];
      const info = isValidImageHeader(path.join(ROOT, icRel));
      check(info.ok, `[GATE 3] Manifest icon missing or invalid: ${ic.src} (${info.fmt})`);
      if (info.ok) manifestIconsOk++;
    }
  } catch (e) {
    check(false, `[GATE 3] Manifest JSON parse error: ${e.message}`);
  }
}

for (const loc of sitemapLocs) {
  const filePath = urlToLocalHtml(loc);
  const rel = path.relative(ROOT, filePath);
  if (!fs.existsSync(filePath)) continue;
  const html = fs.readFileSync(filePath, 'utf8');

  const atiHref = getLinkHref(html, 'apple-touch-icon');
  check(Boolean(atiHref), `[GATE 3] Missing apple-touch-icon in ${rel}`);
  if (atiHref) {
    const atiRel = atiHref.replace(/^\/+/, '').split('?')[0];
    check(isValidImageHeader(path.join(ROOT, atiRel)).ok, `[GATE 3] apple-touch-icon file missing/invalid in ${rel}: ${atiHref}`);
  }
  const mfHref = getLinkHref(html, 'manifest');
  check(Boolean(mfHref), `[GATE 3] Missing <link rel="manifest"> in ${rel}`);
  const capable = getMetaContent(html, 'name', 'apple-mobile-web-app-capable');
  check(capable === 'yes', `[GATE 3] Missing apple-mobile-web-app-capable="yes" in ${rel}`);
  const themeColor = getMetaContent(html, 'name', 'theme-color');
  check(Boolean(themeColor), `[GATE 3] Missing theme-color meta in ${rel}`);
  const viewport = getMetaContent(html, 'name', 'viewport') || '';
  check(viewport.includes('width=device-width'), `[GATE 3] Missing width=device-width viewport in ${rel}`);
  check(!/user-scalable\s*=\s*(?:no|0)/i.test(viewport) && !/maximum-scale\s*=\s*1(?:\.0+)?(?:\s|,|$)/i.test(viewport), `[GATE 3] Viewport blocks zoom in ${rel}: "${viewport}"`);
}

console.log(`[GATE 3] iOS PWA & Mobile Meta: manifest=OK (${manifestIconsOk} icons verified), 28/28 manifest+apple-touch-icon+capable+theme-color+zoomable viewport`);

// ============================================================================
// [GATE 4] Accessibility (A11y) & 4-Language i18n Polish
// ============================================================================
let a11yImgChecked = 0;
let a11yBtnChecked = 0;
let a11yInputChecked = 0;
const a11yIssues = [];
const i18nIssues = [];

// Verify dynamic range/number inputs in guides_simulators.js have aria-label or id
const simClientSrc = fs.readFileSync(path.join(ROOT, 'scripts/guides_simulators.js'), 'utf8');
for (const m of simClientSrc.matchAll(/<input[^>]*type=['"](?:range|number)['"][^>]*>/gi)) {
  a11yInputChecked++;
  if (!/aria-label/i.test(m[0]) && !/\bid=/i.test(m[0])) {
    a11yIssues.push(`scripts/guides_simulators.js: unlabeled dynamic range/number input ${m[0].slice(0, 70)}`);
  }
}

// Verify index.html & tool client zh strings have no ambiguous bare ¥
check(indexHtml.includes("CNY: 'CN¥'") && indexHtml.includes("return 'CN¥'") && indexHtml.includes("zh: ['CN¥', 'CNY'"), '[GATE 4] index.html CNY/zh formatters must use explicit CN¥');
check(!/zh:\s*'¥/.test(fs.readFileSync(path.join(ROOT, 'scripts/tool_dca_client.js'), 'utf8')), '[GATE 4] tool_dca_client.js zh presets use bare ¥ instead of JP¥');
check(!/zh:\s*'¥/.test(fs.readFileSync(path.join(ROOT, 'scripts/tool_sats_client.js'), 'utf8')), '[GATE 4] tool_sats_client.js zh presets use bare ¥ instead of JP¥');

for (const loc of sitemapLocs) {
  const filePath = urlToLocalHtml(loc);
  const rel = path.relative(ROOT, filePath);
  if (!fs.existsSync(filePath)) continue;
  const html = fs.readFileSync(filePath, 'utf8');
  const htmlNoScript = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  const htmlVisible = htmlNoScript.replace(/<style[\s\S]*?<\/style>/gi, '');

  // :focus-visible check
  check(html.includes(':focus-visible'), `[GATE 4] Missing :focus-visible rule in ${rel}`);

  // All <img> must have alt attribute; non-brand images must have non-empty alt
  for (const m of htmlNoScript.matchAll(/<img\b([^>]*)>/gi)) {
    a11yImgChecked++;
    const attrs = m[1];
    const hasAlt = /\balt\s*=\s*["'][^"']*["']/i.test(attrs);
    if (!hasAlt) {
      a11yIssues.push(`${rel}: <img> missing alt (${attrs.slice(0, 80)})`);
      continue;
    }
    const altVal = (attrs.match(/\balt\s*=\s*["']([^"']*)["']/i)?.[1] || '').trim();
    const isDecorativeBrand = /brand-icon-|brand-mini-icon|aria-hidden=["']true["']/i.test(attrs);
    if (!isDecorativeBrand && altVal.length === 0) {
      a11yIssues.push(`${rel}: non-decorative <img> has empty alt (${attrs.slice(0, 80)})`);
    }
  }

  // All icon-only <button> must have accessible name
  for (const m of htmlNoScript.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    a11yBtnChecked++;
    const attrs = m[1];
    const inner = m[2];
    const visibleText = inner
      .replace(/<svg[\s\S]*?<\/svg>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!visibleText) {
      const hasName = /\b(?:aria-label|aria-labelledby|title)\s*=\s*["'][^"']+["']/i.test(attrs);
      if (!hasName) {
        a11yIssues.push(`${rel}: icon-only <button> missing aria-label (${attrs.slice(0, 80)})`);
      }
    }
  }

  // Collect all <label for="..."> IDs on page
  const labelForIds = new Set([...htmlNoScript.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/gi)].map((m) => m[1]));
  // Every <input type="range"|"number"> must have aria-label / aria-labelledby / matching <label for> / wrapping <label>
  for (const m of htmlNoScript.matchAll(/<input\b([^>]*)>/gi)) {
    const attrs = m[1];
    const typeMatch = attrs.match(/\btype=["']([^"']+)["']/i);
    const inpType = (typeMatch?.[1] || 'text').toLowerCase();
    if (inpType !== 'range' && inpType !== 'number') continue;
    a11yInputChecked++;
    const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
    const id = idMatch?.[1] || '';
    const hasAria = /\b(?:aria-label|aria-labelledby)\s*=\s*["'][^"']+["']/i.test(attrs);
    const hasLabel = id && labelForIds.has(id);
    if (!hasAria && !hasLabel) {
      a11yIssues.push(`${rel}: <input type="${inpType}"> (id="${id}") missing aria-label or <label for>`);
    }
  }

  // Visible text placeholder check (outside script/style/HTML tags)
  const plainText = htmlVisible.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ');
  for (const badRe of [/\bTODO\b/, /\bTBD\b/, /\[object Object\]/, /\bundefined\b/, /\bNaN\b/]) {
    if (badRe.test(plainText)) {
      i18nIssues.push(`${rel}: visible placeholder matched ${badRe}`);
    }
  }
}

// Check 4-language dictionaries for placeholders & Chinese (zh) ambiguous standalone ¥
function scanDictObj(label, obj, lang) {
  if (typeof obj === 'string') {
    for (const badRe of [/\bTODO\b/, /\bTBD\b/, /\[object Object\]/, /\bundefined\b/, /\bNaN\b/]) {
      if (badRe.test(obj)) i18nIssues.push(`${label} (${lang}): matched ${badRe} in "${obj.slice(0, 60)}"`);
    }
    if (lang === 'zh' && obj.includes('¥')) {
      // Flag standalone ¥ not prefixed by JP / CN / RMB / 日元 / 人民币
      const matches = [...obj.matchAll(/(.{0,4})¥/g)];
      for (const m of matches) {
        if (!/(?:JP|CN|RMB|日元|円)$/i.test(m[1])) {
          i18nIssues.push(`${label} (zh): ambiguous standalone ¥ in "${obj.slice(0, 70)}"`);
        }
      }
    }
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => scanDictObj(`${label}[${i}]`, v, lang));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) scanDictObj(`${label}.${k}`, v, lang);
  }
}

for (const [name, dict] of [
  ['DCA_DICT', DCA_DICT],
  ['MCAP_DICT', MCAP_DICT],
  ['SATS_DICT', SATS_DICT],
  ['TOOLS_HUB_DICT', TOOLS_HUB_DICT],
  ['KP', KP],
]) {
  for (const lang of LANGS) scanDictObj(name, dict?.[lang], lang);
}
for (const g of GUIDES) {
  for (const lang of LANGS) scanDictObj(`GUIDE:${g.slug}`, g?.[lang], lang);
}
// Scan index.html I18N & EVERGREEN_DATA
const evergreenMatch = mainIndexScript.match(/const EVERGREEN_DATA\s*=\s*(\{[\s\S]*?\n    \});/);
const i18nMatch = mainIndexScript.match(/const I18N\s*=\s*(\{[\s\S]*?\n    \});/);
if (evergreenMatch && i18nMatch) {
  const ctx = vm.createContext({});
  const EVERGREEN_DATA = vm.runInContext(`(${evergreenMatch[1]})`, ctx);
  const I18N = vm.runInContext(`(${i18nMatch[1]})`, ctx);
  for (const lang of LANGS) {
    scanDictObj('index.EVERGREEN_DATA', EVERGREEN_DATA?.[lang], lang);
    scanDictObj('index.I18N', I18N?.[lang], lang);
  }
}

check(a11yIssues.length === 0, `[GATE 4] A11y issues (${a11yIssues.length}): ${a11yIssues.slice(0, 8).join('; ')}`);
check(i18nIssues.length === 0, `[GATE 4] i18n/zh issues (${i18nIssues.length}): ${i18nIssues.slice(0, 8).join('; ')}`);

console.log(`[GATE 4] A11y & 4-Lang i18n: imgs=${a11yImgChecked}, btns=${a11yBtnChecked}, range/num inputs=${a11yInputChecked}, a11yIssues=${a11yIssues.length}, i18nIssues=${i18nIssues.length}`);

// ============================================================================
// [GATE 5] AdSense Compliance & CSP Safety Final Audit (All HTML)
// ============================================================================
const headersRaw = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
const cspLine = (headersRaw.match(/Content-Security-Policy:\s*(.+)/) || [])[1] || '';
check(cspLine.length > 50, '[GATE 5] Could not parse Content-Security-Policy from _headers');

function parseCspDirectives(csp) {
  const map = new Map();
  for (const part of csp.split(';')) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) continue;
    map.set(tokens[0].toLowerCase(), tokens.slice(1));
  }
  return map;
}

function isHostAllowedByCsp(urlStr, sources) {
  let u;
  try { u = new URL(urlStr); } catch { return true; }
  for (const src of sources || []) {
    if (src === 'https:' && u.protocol === 'https:') return true;
    if (src === "'self'" && u.origin === SITE_URL) return true;
    if (src.startsWith('https://*.')) {
      const suffix = src.slice('https://*.'.length);
      if (u.protocol === 'https:' && (u.hostname === suffix || u.hostname.endsWith('.' + suffix))) return true;
    } else if (src.startsWith('https://')) {
      try {
        const su = new URL(src);
        if (u.protocol === su.protocol && u.hostname === su.hostname) return true;
      } catch {}
    }
  }
  return false;
}

const cspMap = parseCspDirectives(cspLine);
const adsTxt = fs.readFileSync(path.join(ROOT, 'ads.txt'), 'utf8');
check(adsTxt.includes(ADSENSE_PUB), `[GATE 5] ads.txt missing ${ADSENSE_PUB}`);

let caPubCount = 0;
let adSlotCount = 0;
let briefingTotal = 0;
let briefingNoindex = 0;
let scriptErr = 0;
const cspViolations = [];
const brokenLinks = [];
const brokenLocalAssets = [];
const tinyFontHits = [];

for (const file of allHtmlFiles) {
  const rel = path.relative(ROOT, file);
  const html = fs.readFileSync(file, 'utf8');

  if (html.includes(ADSENSE_CA)) caPubCount++;
  if (/class="[^"]*\bad-slot\b/.test(html)) adSlotCount++;

  if (/^briefings\/[^/]+\/index\.html$/.test(rel)) {
    briefingTotal++;
    if (/<meta name="robots" content="noindex,\s*follow"\s*\/?>/i.test(html)) briefingNoindex++;
    else failures.push(`[GATE 5] Briefing missing noindex, follow: ${rel}`);
  }

  // Inline script syntax & external <script src> CSP
  for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] || '';
    const body = (m[2] || '').trim();
    const srcM = attrs.match(/\bsrc=["']([^"']+)["']/i);
    if (srcM) {
      const sUrl = srcM[1].trim();
      if (/^https?:\/\//i.test(sUrl) && !isHostAllowedByCsp(sUrl, cspMap.get('script-src'))) {
        cspViolations.push(`${rel}: script-src disallowed ${sUrl}`);
      } else if (sUrl.startsWith('/')) {
        const clean = sUrl.split('?')[0].slice(1);
        if (!fs.existsSync(path.join(ROOT, clean))) brokenLocalAssets.push(`${rel} -> ${sUrl}`);
      }
      continue;
    }
    if (!body || /type=["']application\/ld\+json["']/i.test(attrs)) continue;
    try {
      new Function(body);
    } catch (e) {
      scriptErr++;
      failures.push(`[GATE 5] Inline script syntax error in ${rel}: ${e.message}`);
    }
  }

  const htmlNoScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '');

  // External stylesheet CSP
  for (const m of htmlNoScripts.matchAll(/<link\b([^>]*)>/gi)) {
    const attrs = m[1];
    if (!/\brel=["'][^"']*stylesheet[^"']*["']/i.test(attrs)) continue;
    const hm = attrs.match(/\bhref=["']([^"']+)["']/i);
    if (!hm) continue;
    const href = hm[1].trim();
    if (/^https?:\/\//i.test(href) && !isHostAllowedByCsp(href, cspMap.get('style-src'))) {
      cspViolations.push(`${rel}: style-src disallowed ${href}`);
    }
  }

  // Images (src, data-src-dark, data-src-light) CSP + local existence
  for (const m of htmlNoScripts.matchAll(/\b(?:src|data-src-dark|data-src-light)=["']([^"']+)["']/gi)) {
    const s = m[1].trim();
    if (!s || s.startsWith('data:')) continue;
    if (/^https?:\/\//i.test(s)) {
      // Only check img-src for non-script tags (script-src already verified above)
      if (!isHostAllowedByCsp(s, cspMap.get('img-src'))) {
        cspViolations.push(`${rel}: img-src disallowed ${s}`);
      }
    } else if (s.startsWith('/')) {
      const clean = s.split('?')[0].split('#')[0].slice(1);
      if (clean && !fs.existsSync(path.join(ROOT, clean))) {
        brokenLocalAssets.push(`${rel} -> ${s}`);
      }
    }
  }

  // Internal href & #anchor checks
  for (const m of htmlNoScripts.matchAll(/href=["']([^"']+)["']/gi)) {
    const href = m[1].trim();
    if (!href || /^(https?:|mailto:|tel:|javascript:)/i.test(href)) continue;
    if (href.startsWith('#')) {
      const targetId = href.slice(1);
      if (targetId && !new RegExp(`id=["']${targetId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(html)) {
        brokenLinks.push(`${rel} -> ${href}`);
      }
      continue;
    }
    if (href.startsWith('/')) {
      const [pathPart, hashPart] = href.split('#');
      const cleanPath = pathPart.split('?')[0];
      if (cleanPath === '/' || cleanPath === '') {
        if (hashPart && !new RegExp(`id=["']${hashPart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(indexHtml)) {
          brokenLinks.push(`${rel} -> ${href}`);
        }
        continue;
      }
      const diskPath = path.join(ROOT, cleanPath.slice(1));
      const targetHtmlFile = fs.existsSync(diskPath) && fs.statSync(diskPath).isFile()
        ? diskPath
        : (fs.existsSync(path.join(diskPath, 'index.html')) ? path.join(diskPath, 'index.html') : null);
      if (!targetHtmlFile) {
        brokenLinks.push(`${rel} -> ${href}`);
      } else if (hashPart && targetHtmlFile.endsWith('.html')) {
        const targetHtml = fs.readFileSync(targetHtmlFile, 'utf8');
        if (!new RegExp(`id=["']${hashPart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(targetHtml)) {
          brokenLinks.push(`${rel} -> ${href}`);
        }
      }
    }
  }

  // Tiny font (< 12px) check across CSS in every HTML file
  const lines = html.split('\n');
  lines.forEach((line, idx) => {
    for (const fm of line.matchAll(/font-size\s*:\s*([0-9.]+)(px|rem|em)/gi)) {
      const val = parseFloat(fm[1]);
      const unit = fm[2].toLowerCase();
      const px = unit === 'px' ? val : val * 16;
      if (px < 12) tinyFontHits.push(`${rel}:${idx + 1} (${fm[0]})`);
    }
  });
}

check(cspViolations.length === 0, `[GATE 5] CSP violations (${cspViolations.length}): ${cspViolations.slice(0, 8).join('; ')}`);
check(caPubCount === allHtmlFiles.length, `[GATE 5] ca-pub-8996860436632695 coverage ${caPubCount}/${allHtmlFiles.length}`);
check(adSlotCount === 0, `[GATE 5] .ad-slot occurrences: ${adSlotCount}`);
check(briefingTotal >= 39 && briefingNoindex === briefingTotal, `[GATE 5] Briefing noindex ${briefingNoindex}/${briefingTotal}`);
check(brokenLinks.length === 0, `[GATE 5] Broken internal links/anchors (${brokenLinks.length}): ${brokenLinks.slice(0, 8).join('; ')}`);
check(brokenLocalAssets.length === 0, `[GATE 5] Broken local assets (${brokenLocalAssets.length}): ${brokenLocalAssets.slice(0, 8).join('; ')}`);
check(scriptErr === 0, `[GATE 5] Inline script syntax errors: ${scriptErr}`);
check(tinyFontHits.length === 0, `[GATE 5] font-size < 12px hits (${tinyFontHits.length}): ${tinyFontHits.slice(0, 8).join('; ')}`);

// Protected files & root cleanliness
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

console.log(
  `[GATE 5] AdSense & CSP: HTML=${allHtmlFiles.length}, CSP_violations=${cspViolations.length}, caPub=${caPubCount}/${allHtmlFiles.length}, adSlot=${adSlotCount}, briefingNoindex=${briefingNoindex}/${briefingTotal}, sitemap=28/28, ads.txt=OK, brokenLinks=${brokenLinks.length}, brokenAssets=${brokenLocalAssets.length}, scriptErr=${scriptErr}, tinyFont=${tinyFontHits.length}, protected=untouched`
);

console.log('');
console.log(`Passed checks: ${passed}, Failures: ${failures.length}`);
if (failures.length > 0) {
  for (const f of failures) console.error('  [FAIL]', f);
  process.exit(1);
}
console.log('VERIFY_TICKET_5C_FULL_QA_OK');
