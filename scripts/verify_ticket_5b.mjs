#!/usr/bin/env node
/**
 * SatsPulse Ticket 5B Verification Suite (4 Mandatory FAIL Gates — No Playwright)
 *
 * [GATE 1] Index Hub Compactness, Anchor/15-Guide Sync & ATH Drawdown Verification:
 *   - All dashboard `?` data-tip targets & `#guide-*` anchors exist (0 broken anchors).
 *   - All 8 indicator cards have `/guides/...` deep-guide links (incl. #guide-dxy -> /guides/macro-liquidity-m2-dxy-bitcoin/).
 *   - 15-guide archive links & updated `대시보드 핵심 지표 (8)` 4-lang labels exist; zero `.guide-tip` / `details.guide-deep`.
 *   - Home FAQ refined to 5 items across 4 langs, 100% synced with `FAQPage` JSON-LD.
 *   - ATH drawdown context bar mounted, 4-lang keys complete, logic unit-tested (drawdown, ATH breakout -> 0.0%, null guard),
 *     and halving countdown not duplicated (targetBlock 1050000, 3.125 -> 1.5625 BTC).
 *
 * [GATE 2] 3 Tools URL Sharing & Pure Canvas 2D PNG Card Verification:
 *   - `/tools/dca/`, `/tools/marketcap/`, `/tools/sats/` mount share link + PNG buttons, zero missing 4-lang data-i18n keys.
 *   - Inline `<script>` syntax OK, zero external CDN/libraries (html2canvas etc.).
 *   - Live VM unit smoke tests of URL query parsers (valid restore + malicious/out-of-range fallback, 0 NaN)
 *     and pure Canvas 2D PNG generator in dark/light themes.
 *
 * [GATE 3] Zero `< 12px` Font-Size & Touch-Target Baseline (`0 WARN` Guard):
 *   - 0 `font-size < 12px` across `index.html`, 3 tool pages, `TOOLS_SHARED_CSS`, and all repo HTML files.
 *   - All new/updated buttons/links/tabs satisfy `min-height >= 32px` (share buttons >= 36px).
 *
 * [GATE 4] Full Regression Integrity:
 *   - All HTML inline scripts & JSON-LD OK, sitemap 28 URLs, 0 broken internal links/anchors,
 *     ca-pub-8996860436632695 100%, briefings noindex,follow 100%, .ad-slot 0, 7 GNB,
 *     4 tools 3-level breadcrumbs, 15+15 WebPs, protected files untouched, no root package.json/node_modules.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { TOOLS_SHARED_CSS } from './tools_shared_css.mjs';
import { DCA_DICT } from './tool_dca_content.mjs';
import { MCAP_DICT } from './tool_marketcap_content.mjs';
import { SATS_DICT } from './tool_sats_content.mjs';

const ROOT = process.cwd();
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

function readWebpInfo(filePath) {
  const buf = fs.readFileSync(filePath);
  const riff = buf.slice(0, 4).toString('ascii');
  const webp = buf.slice(8, 12).toString('ascii');
  const chunk = buf.slice(12, 16).toString('ascii');
  let width = 0;
  let height = 0;
  if (chunk === 'VP8X') {
    width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
  } else if (chunk === 'VP8 ') {
    width = buf.readUInt16LE(26) & 0x3fff;
    height = buf.readUInt16LE(28) & 0x3fff;
  } else if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    width = (bits & 0x3fff) + 1;
    height = ((bits >> 14) & 0x3fff) + 1;
  }
  return { riff, webp, width, height, bytes: buf.length };
}

console.log('=== SatsPulse Ticket 5B Verification Suite (4 Mandatory FAIL Gates) ===');

// ============================================================================
// [GATE 1] Index Hub Compactness, Anchor/15-Guide Sync & ATH Drawdown
// ============================================================================
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const indexNoScript = indexHtml.replace(/<script[\s\S]*?<\/script>/gi, '');

// Extract main inline script from index.html
const indexScripts = [...indexHtml.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
const mainIndexScript = indexScripts.sort((a, b) => b.length - a.length)[0] || '';
check(mainIndexScript.length > 50000, '[GATE 1] Could not locate main inline script in index.html');

// Evaluate data constants from mainIndexScript in isolated sandbox
const evergreenMatch = mainIndexScript.match(/const EVERGREEN_DATA\s*=\s*(\{[\s\S]*?\n    \});/);
const deepMapMatch = mainIndexScript.match(/const DEEP_GUIDE_MAP\s*=\s*(\{[\s\S]*?\n    \});/);
const i18nMatch = mainIndexScript.match(/const I18N\s*=\s*(\{[\s\S]*?\n    \});/);
check(Boolean(evergreenMatch), '[GATE 1] Could not extract EVERGREEN_DATA from index.html');
check(Boolean(deepMapMatch), '[GATE 1] Could not extract DEEP_GUIDE_MAP from index.html');
check(Boolean(i18nMatch), '[GATE 1] Could not extract I18N from index.html');

const idxCtx = vm.createContext({});
const EVERGREEN_DATA = evergreenMatch ? vm.runInContext(`(${evergreenMatch[1]})`, idxCtx) : null;
const DEEP_GUIDE_MAP = deepMapMatch ? vm.runInContext(`(${deepMapMatch[1]})`, idxCtx) : null;
const I18N = i18nMatch ? vm.runInContext(`(${i18nMatch[1]})`, idxCtx) : null;

// 1a. Every data-tip '?' button resolves to an existing #guide-* anchor
const tipKeys = [...indexNoScript.matchAll(/data-tip="([^"]+)"/g)].map((m) => m[1]);
check(tipKeys.length >= 6, `[GATE 1] Expected >= 6 dashboard ? info-tip buttons, found ${tipKeys.length}`);
const expectedGuideIds = ['guide-fng', 'guide-kimp', 'guide-dxy', 'guide-mcap', 'guide-sats', 'guide-halving', 'guide-dca', 'guide-dom'];
for (const tk of tipKeys) {
  const tipObj = EVERGREEN_DATA?.ko?.tips?.[tk];
  check(Boolean(tipObj && tipObj.guideId), `[GATE 1] Missing tip definition for data-tip="${tk}"`);
  if (tipObj?.guideId) {
    check(indexNoScript.includes(`id="${tipObj.guideId}"`), `[GATE 1] Broken ? anchor target #${tipObj.guideId} for data-tip="${tk}"`);
  }
}

// 1b. All 8 guide cards exist in static HTML and link 8/8 to /guides/...
const guideSectionMatch = indexNoScript.match(/<section id="guide"[\s\S]*?<\/section>/);
check(Boolean(guideSectionMatch), '[GATE 1] Missing <section id="guide">');
const guideSectionHtml = guideSectionMatch ? guideSectionMatch[0] : '';

const expectedDeepLinks = {
  'guide-kimp': '/guides/kimchi-premium-guide/',
  'guide-fng': '/guides/fear-greed-index-guide/',
  'guide-dxy': '/guides/macro-liquidity-m2-dxy-bitcoin/',
  'guide-mcap': '/guides/bitcoin-marketcap-valuation/',
  'guide-sats': '/guides/satoshi-unit-guide/',
  'guide-halving': '/guides/bitcoin-halving-cycle/',
  'guide-dca': '/guides/dca-backtest-strategy/',
  'guide-dom': '/guides/btc-dominance-rotation/',
};

for (const gid of expectedGuideIds) {
  const cardRe = new RegExp(`<article[^>]*id="${gid}"[\\s\\S]*?<\\/article>`);
  const cm = guideSectionHtml.match(cardRe);
  check(Boolean(cm), `[GATE 1] Missing static guide card #${gid}`);
  const expectedUrl = expectedDeepLinks[gid];
  if (cm) {
    check(cm[0].includes(`href="${expectedUrl}"`), `[GATE 1] Static card #${gid} missing link to ${expectedUrl}`);
  }
  check(DEEP_GUIDE_MAP && DEEP_GUIDE_MAP[gid] === expectedUrl, `[GATE 1] DEEP_GUIDE_MAP[${gid}] expected ${expectedUrl}, got ${DEEP_GUIDE_MAP?.[gid]}`);
  const diskGuide = path.join(ROOT, expectedUrl.slice(1), 'index.html');
  check(fs.existsSync(diskGuide), `[GATE 1] Target guide file missing on disk: ${expectedUrl}`);
}

// 1c. Compactness checks: no .guide-tip, no details.guide-deep, no GUIDE_EXTRAS, no guideDeepMore
check(!guideSectionHtml.includes('guide-tip'), '[GATE 1] Static guide section still contains .guide-tip');
check(!guideSectionHtml.includes('guide-deep'), '[GATE 1] Static guide section still contains details.guide-deep');
check(!indexHtml.includes('GUIDE_EXTRAS'), '[GATE 1] Orphan GUIDE_EXTRAS still present in index.html');
check(!indexHtml.includes('guideDeepMore'), '[GATE 1] Orphan guideDeepMore still present in index.html');
for (const lang of LANGS) {
  const guides = EVERGREEN_DATA?.[lang]?.guides || [];
  check(guides.length === 8, `[GATE 1] EVERGREEN_DATA.${lang}.guides expected 8, got ${guides.length}`);
  check(guides.every((g) => !('tip' in g)), `[GATE 1] EVERGREEN_DATA.${lang}.guides still has deprecated tip property`);
}

// 1d. 15-guide archive clarity & updated 4-lang filter label
const expectedCatAll = {
  ko: '대시보드 핵심 지표 (8)',
  en: 'Core Dashboard Indicators (8)',
  ja: 'ダッシュボード主要指標 (8)',
  zh: '仪表盘核心指标 (8)',
};
for (const lang of LANGS) {
  check(I18N?.[lang]?.gCatAll === expectedCatAll[lang], `[GATE 1] I18N.${lang}.gCatAll mismatch: ${I18N?.[lang]?.gCatAll}`);
  check(typeof I18N?.[lang]?.guideHubBtn === 'string' && I18N[lang].guideHubBtn.includes('15'), `[GATE 1] I18N.${lang}.guideHubBtn should reference 15 guides`);
  check(typeof I18N?.[lang]?.guideArchiveHint === 'string' && I18N[lang].guideArchiveHint.includes('15'), `[GATE 1] I18N.${lang}.guideArchiveHint should reference 15 guides`);
  check(typeof I18N?.[lang]?.faqMoreLink === 'string' && I18N[lang].faqMoreLink.includes('15'), `[GATE 1] I18N.${lang}.faqMoreLink should reference 15 guides`);
}
const guidesHubLinksInSec = (guideSectionHtml.match(/href="\/guides\/"/g) || []).length;
check(guidesHubLinksInSec >= 3, `[GATE 1] Expected >= 3 links to /guides/ in #guide section (header CTA + bottom banner + FAQ more), found ${guidesHubLinksInSec}`);

// 1e. FAQ refined to 5 items & 100% synced with FAQPage JSON-LD
const faqMatches = [...guideSectionHtml.matchAll(/<div class="faq-item[^"]*"[^>]*>\s*<button[^>]*class="faq-q"[^>]*>\s*<span class="faq-q-text">([\s\S]*?)<\/span>[\s\S]*?<\/button>\s*<div class="faq-a"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/g)];
check(faqMatches.length === 5, `[GATE 1] Expected 5 static FAQs in index.html, found ${faqMatches.length}`);

const jsonLdBlocks = [...indexHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => JSON.parse(m[1]));
const faqLd = jsonLdBlocks.find((b) => b['@type'] === 'FAQPage');
check(Boolean(faqLd && Array.isArray(faqLd.mainEntity)), '[GATE 1] Missing FAQPage JSON-LD in index.html');
if (faqLd && Array.isArray(faqLd.mainEntity)) {
  check(faqLd.mainEntity.length === 5, `[GATE 1] FAQPage JSON-LD expected 5 items, found ${faqLd.mainEntity.length}`);
  for (let i = 0; i < Math.min(5, faqMatches.length, faqLd.mainEntity.length); i++) {
    const htmlQ = faqMatches[i][1].trim();
    const htmlA = faqMatches[i][2].trim();
    const ldQ = faqLd.mainEntity[i].name.trim();
    const ldA = faqLd.mainEntity[i].acceptedAnswer.text.trim();
    check(htmlQ === ldQ, `[GATE 1] FAQ #${i + 1} question mismatch between HTML and FAQPage JSON-LD`);
    check(htmlA === ldA, `[GATE 1] FAQ #${i + 1} answer mismatch between HTML and FAQPage JSON-LD`);
    check(EVERGREEN_DATA?.ko?.faqs?.[i]?.q === ldQ, `[GATE 1] FAQ #${i + 1} question mismatch between EVERGREEN_DATA.ko and JSON-LD`);
    check(EVERGREEN_DATA?.ko?.faqs?.[i]?.a === ldA, `[GATE 1] FAQ #${i + 1} answer mismatch between EVERGREEN_DATA.ko and JSON-LD`);
  }
}
for (const lang of LANGS) {
  const faqs = EVERGREEN_DATA?.[lang]?.faqs || [];
  check(faqs.length === 5, `[GATE 1] EVERGREEN_DATA.${lang}.faqs expected 5, got ${faqs.length}`);
}

// 1f. ATH Drawdown mounted, 4-lang keys complete, logic unit-tested, and halving countdown not duplicated
for (const id of ['btc-ath-context', 'btc-ath-state', 'btc-ath-bar', 'btc-ath-ref', 'btc-ath-pct', 'btc-ath-dd']) {
  check(indexNoScript.includes(`id="${id}"`), `[GATE 1] Missing ATH drawdown element #${id} in index.html`);
}
const athI18nKeys = ['athLabel', 'athGuideLink', 'athRefFmt', 'athPctFmt', 'athStateAth', 'athStateNear', 'athStatePullback', 'athStateMid', 'athStateDeep'];
for (const lang of LANGS) {
  for (const k of athI18nKeys) {
    check(I18N?.[lang]?.[k] != null, `[GATE 1] Missing I18N.${lang}.${k} for ATH drawdown`);
  }
}

// Unit-test getUsdAthMetrics() extracted from index.html
const athFnMatch = mainIndexScript.match(/function getUsdAthMetrics\(\)\s*\{[\s\S]*?\n    \}/);
check(Boolean(athFnMatch), '[GATE 1] Could not extract getUsdAthMetrics() from index.html');
if (athFnMatch) {
  const runAthCase = (liveState) => {
    const ctx = vm.createContext({ FALLBACK_BTC_ATH_USD: 126198, state: { live: liveState } });
    vm.runInContext(athFnMatch[0], ctx);
    return vm.runInContext('getUsdAthMetrics()', ctx);
  };
  const rNull = runAthCase({ priceUsd: null, usdAth: null });
  check(rNull.curUsd === null && rNull.drawdownPct === null && rNull.athUsd === 126198, '[GATE 1] ATH null price case failed');
  const rPullback = runAthCase({ priceUsd: 91500, usdAth: null });
  check(Number.isFinite(rPullback.drawdownPct) && rPullback.drawdownPct < -25 && rPullback.drawdownPct > -30 && !rPullback.isNewHigh, '[GATE 1] ATH pullback case failed');
  const rBreakout = runAthCase({ priceUsd: 140000, usdAth: 126198 });
  check(rBreakout.isNewHigh === true && rBreakout.athUsd === 140000 && rBreakout.drawdownPct === 0, '[GATE 1] ATH breakout auto-promotion failed');
}

// Halving countdown non-duplication + latest epoch constants check
const halvingIdHits = (indexHtml.match(/id="ev-cd-halv-d"/g) || []).length;
check(halvingIdHits === 1, `[GATE 1] Expected exactly 1 halving countdown (#ev-cd-halv-d), found ${halvingIdHits}`);
check(indexHtml.includes('"targetBlock": 1050000') && indexHtml.includes('"rewardBefore": 3.125') && indexHtml.includes('"rewardAfter": 1.5625'), '[GATE 1] Halving schedule constants out of sync');

console.log(
  `[GATE 1] Index hub & ATH: anchors=8/8, deepLinks=8/8 (incl. DXY->14), compact=OK, FAQ=5/5 synced with JSON-LD, ATH=4-lang+logic OK, halving=1x (1,050,000)`
);

// ============================================================================
// [GATE 2] 3 Tools URL Sharing & Pure Canvas 2D PNG Card Verification
// ============================================================================
const toolSpecs = [
  { key: 'dca', htmlRel: 'tools/dca/index.html', clientRel: 'scripts/tool_dca_client.js', dict: DCA_DICT },
  { key: 'marketcap', htmlRel: 'tools/marketcap/index.html', clientRel: 'scripts/tool_marketcap_client.js', dict: MCAP_DICT },
  { key: 'sats', htmlRel: 'tools/sats/index.html', clientRel: 'scripts/tool_sats_client.js', dict: SATS_DICT },
];
const forbiddenLibs = ['html2canvas', 'dom-to-image', 'modern-screenshot', 'html-to-image', 'jspdf', 'cdnjs.cloudflare.com', 'unpkg.com'];

for (const ts of toolSpecs) {
  const html = fs.readFileSync(path.join(ROOT, ts.htmlRel), 'utf8');
  const htmlNoScript = html.replace(/<script[\s\S]*?<\/script>/gi, '');

  // Share buttons & toast mounted
  check(htmlNoScript.includes('id="btn-share-link"'), `[GATE 2] ${ts.htmlRel} missing #btn-share-link`);
  check(htmlNoScript.includes('id="btn-share-png"'), `[GATE 2] ${ts.htmlRel} missing #btn-share-png`);
  check(htmlNoScript.includes('id="share-toast"'), `[GATE 2] ${ts.htmlRel} missing #share-toast`);
  check(html.includes('function spRenderShareCardPng('), `[GATE 2] ${ts.htmlRel} missing inlined Canvas PNG generator`);
  check(html.includes('function spCopyText('), `[GATE 2] ${ts.htmlRel} missing inlined URL clipboard helper`);

  // No external image-capture libraries
  for (const lib of forbiddenLibs) {
    check(!html.toLowerCase().includes(lib), `[GATE 2] ${ts.htmlRel} contains forbidden external lib reference: ${lib}`);
  }

  // All data-i18n attributes exist in all 4 languages
  const i18nKeys = [...new Set([...htmlNoScript.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]))];
  for (const lang of LANGS) {
    for (const k of i18nKeys) {
      check(ts.dict?.[lang]?.[k] != null && String(ts.dict[lang][k]).length > 0, `[GATE 2] ${ts.key} missing ${lang}.${k}`);
    }
    for (const sk of ['shareLinkBtn', 'sharePngBtn', 'shareCopied', 'shareCopyFail', 'sharePngSaved', 'sharePngFail', 'shareDisclaimer']) {
      check(typeof ts.dict?.[lang]?.[sk] === 'string' && ts.dict[lang][sk].length > 0, `[GATE 2] ${ts.key} missing share key ${lang}.${sk}`);
    }
  }
}

// Unit smoke tests of the 3 URL query parsers directly from client source
function runParserTest(clientFile, extraPrefix, fnName, callExpr) {
  const src = fs.readFileSync(path.join(ROOT, clientFile), 'utf8');
  const fnRe = new RegExp(`function ${fnName}\\([^)]*\\)\\s*\\{[\\s\\S]*?\\n\\}`);
  const fm = src.match(fnRe);
  check(Boolean(fm), `[GATE 2] Could not extract ${fnName} from ${clientFile}`);
  if (!fm) return null;
  const ctx = vm.createContext({ URLSearchParams });
  vm.runInContext(extraPrefix + '\n' + fm[0], ctx);
  return vm.runInContext(callExpr, ctx);
}

// DCA parser tests
const dcaPrefix = `
  const DEFAULT_AMT = { KRW: 100000, USD: 100, JPY: 10000 };
  const DCA_AMT_LIMITS = { KRW: { min: 1000, max: 10000000000 }, USD: { min: 1, max: 10000000 }, JPY: { min: 100, max: 1000000000 } };
  const DCA_VALID_FREQS = ['weekly', 'biweekly', 'monthly'];
  const DCA_VALID_PERIODS = ['6M', '1Y', '3Y', '5Y'];
`;
const dcaOk = runParserTest('scripts/tool_dca_client.js', dcaPrefix, 'parseDcaQuery', `parseDcaQuery('?amt=250&freq=monthly&period=5Y&cur=USD', 'KRW')`);
check(dcaOk && dcaOk.hasQuery && dcaOk.cur === 'USD' && dcaOk.amount === 250 && dcaOk.freq === 'monthly' && dcaOk.horizon === '5Y', `[GATE 2] DCA valid query failed: ${JSON.stringify(dcaOk)}`);

const dcaBad = runParserTest('scripts/tool_dca_client.js', dcaPrefix, 'parseDcaQuery', `parseDcaQuery('?amt=abc&period=-999&freq=<script>alert(1)</script>&cur=INVALID', 'KRW')`);
check(
  dcaBad && dcaBad.cur === 'KRW' && Number.isFinite(dcaBad.amount) && dcaBad.amount === 100000 && dcaBad.freq === 'weekly' && dcaBad.horizon === '3Y',
  `[GATE 2] DCA malicious query fallback failed: ${JSON.stringify(dcaBad)}`
);

const dcaClamp = runParserTest('scripts/tool_dca_client.js', dcaPrefix, 'parseDcaQuery', `parseDcaQuery('?amt=9999999999999&cur=USD&period=1Y', 'KRW')`);
check(dcaClamp && dcaClamp.cur === 'USD' && dcaClamp.amount === 10000000 && dcaClamp.horizon === '1Y', `[GATE 2] DCA upper clamp failed: ${JSON.stringify(dcaClamp)}`);

// MarketCap parser tests
const mcapSrc = fs.readFileSync(path.join(ROOT, 'scripts/tool_marketcap_client.js'), 'utf8');
const benchMatch = mcapSrc.match(/const BENCHMARKS = \[[\s\S]*?\];/);
const aliasMatch = mcapSrc.match(/const ASSET_QUERY_ALIAS = \{[\s\S]*?\};/);
const mcapPrefix = `${benchMatch?.[0] || ''}\n${aliasMatch?.[0] || ''}`;

const mcapOk = runParserTest('scripts/tool_marketcap_client.js', mcapPrefix, 'parseMcapQuery', `parseMcapQuery('?target=apple&ratio=25')`);
check(mcapOk && mcapOk.symbol === 'AAPL' && mcapOk.ratio === 25 && mcapOk.customCapT === null, `[GATE 2] MarketCap valid query failed: ${JSON.stringify(mcapOk)}`);

const mcapCustom = runParserTest('scripts/tool_marketcap_client.js', mcapPrefix, 'parseMcapQuery', `parseMcapQuery('?target=gold&custom=12.5')`);
check(mcapCustom && mcapCustom.symbol === 'GOLD' && mcapCustom.customCapT === 12.5, `[GATE 2] MarketCap custom query failed: ${JSON.stringify(mcapCustom)}`);

const mcapLegacy = runParserTest('scripts/tool_marketcap_client.js', mcapPrefix, 'parseMcapQuery', `parseMcapQuery('?asset=nvidia')`);
check(mcapLegacy && mcapLegacy.symbol === 'NVDA' && mcapLegacy.ratio === 100, `[GATE 2] MarketCap legacy ?asset= compat failed: ${JSON.stringify(mcapLegacy)}`);

const mcapBad = runParserTest('scripts/tool_marketcap_client.js', mcapPrefix, 'parseMcapQuery', `parseMcapQuery('?target=<svg/onload=1>&ratio=-999&custom=NaN')`);
check(mcapBad && mcapBad.symbol === 'GOLD' && mcapBad.ratio === 50 && mcapBad.customCapT === null, `[GATE 2] MarketCap malicious query fallback failed: ${JSON.stringify(mcapBad)}`);

// Sats parser tests
const satsPrefix = `
  const PRESETS = { KRW: [], USD: [], JPY: [] };
  const DEFAULT_AMT = { KRW: 100000, USD: 100, JPY: 10000 };
  const EVERYDAY = [{ id: 'coffee' }, { id: 'lunch' }, { id: 'subsc' }, { id: 'dca' }, { id: 'phone' }, { id: 'laptop' }];
  const SATS_VALID_MODES = ['fiat', 'sats', 'btc'];
`;
const satsOk = runParserTest('scripts/tool_sats_client.js', satsPrefix, 'parseSatsQuery', `parseSatsQuery('?mode=sats&val=1000000&cur=USD', 'KRW')`);
check(satsOk && satsOk.cur === 'USD' && satsOk.mode === 'sats' && satsOk.val === 1000000, `[GATE 2] Sats valid query failed: ${JSON.stringify(satsOk)}`);

const satsBtc = runParserTest('scripts/tool_sats_client.js', satsPrefix, 'parseSatsQuery', `parseSatsQuery('?mode=btc&val=0.25&cur=JPY', 'KRW')`);
check(satsBtc && satsBtc.cur === 'JPY' && satsBtc.mode === 'btc' && satsBtc.val === 0.25, `[GATE 2] Sats BTC query failed: ${JSON.stringify(satsBtc)}`);

const satsBad = runParserTest('scripts/tool_sats_client.js', satsPrefix, 'parseSatsQuery', `parseSatsQuery('?mode=<script>&val=-999&cur=HACK&item=bad', 'KRW')`);
check(satsBad && satsBad.cur === 'KRW' && satsBad.mode === 'fiat' && satsBad.val === 100000 && satsBad.item === null, `[GATE 2] Sats malicious query fallback failed: ${JSON.stringify(satsBad)}`);

// Pure Canvas 2D PNG generator smoke test (dark & light)
const shareSrc = fs.readFileSync(path.join(ROOT, 'scripts/tools_share_client.js'), 'utf8');
check(
  shareSrc.includes("'/brand-icon-dark.png'") && shareSrc.includes("'/brand-icon-light.png'") && !/https?:\/\/[^\s'"]+\.(png|jpg|jpeg|webp|svg)/i.test(shareSrc),
  '[GATE 2] tools_share_client.js must load only same-origin official brand-icon PNGs (zero cross-origin tainted canvas risk)'
);

for (const theme of ['dark', 'light']) {
  const downloads = [];
  let canvasSize = null;
  const mockCtx = {
    scale() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    fillRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    arcTo() {},
    arc() {},
    closePath() {},
    fill() {},
    stroke() {},
    save() {},
    restore() {},
    clip() {},
    drawImage() {},
    fillText() {},
    measureText(s) { return { width: String(s || '').length * 10 }; },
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
            cb({ size: 1024, type: 'image/png' });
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
  const sandbox = vm.createContext({
    document: mockDoc,
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL() {} },
    setTimeout: () => 1,
    clearTimeout() {},
  });
  vm.runInContext(shareSrc, sandbox);
  const ok = await sandbox.spRenderShareCardPng({
    toolKey: 'dca',
    toolTitle: 'DCA Backtest',
    chips: [{ label: '$100 / Weekly', accent: true }, { label: '3Y' }],
    heroLabel: 'Portfolio Value',
    heroValue: '$24,500',
    heroBadge: '+57.0% (1.57x)',
    heroTone: 'green',
    heroSub: '+$8,900 · CAGR +16.2%',
    cards: [
      { label: 'Invested', value: '$15,600', sub: '156 buys' },
      { label: 'Avg Cost', value: '$58,200', sub: '+57.2% vs spot' },
      { label: 'Sats', value: '26,775,956 Sats', progress: 80, sub: 'vs Lump Sum' },
    ],
    watermarkUrl: 'satspulse.net/tools/dca/',
    disclaimer: 'Informational only · Not financial advice',
  });
  check(ok === true, `[GATE 2] spRenderShareCardPng (${theme}) failed`);
  check(canvasSize && canvasSize[0] === 2400 && canvasSize[1] === 1350, `[GATE 2] Canvas size expected 2400x1350 (1200x675 @2x), got ${JSON.stringify(canvasSize)}`);
  check(downloads.length === 1 && /^satspulse-dca-\d{8}\.png$/.test(downloads[0]), `[GATE 2] PNG download filename invalid: ${downloads[0]}`);
}

console.log('[GATE 2] 3 Tools URL share & Canvas PNG: mounted=3/3, 4-lang i18n=OK, queryParsers=10/10 (valid+malicious), canvasPng(dark+light)=2400x1350 OK, externalLibs=0');

// ============================================================================
// [GATE 3] Zero `< 12px` Font-Size & Touch-Target Baseline (`0 WARN` Guard)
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
      if (px < 12) hits.push(`${label}:${idx + 1} (${m[0]})`);
    }
  });
  return hits;
}

const htmlFiles = walkHtml(ROOT).sort();
const tinyHits = [];
tinyHits.push(...scanTinyFonts('scripts/tools_shared_css.mjs', TOOLS_SHARED_CSS));
for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file);
  tinyHits.push(...scanTinyFonts(rel, fs.readFileSync(file, 'utf8')));
}
check(tinyHits.length === 0, `[GATE 3] Found ${tinyHits.length} font-size < 12px declaration(s): ${tinyHits.slice(0, 8).join(', ')}`);

// Touch-target CSS rules (>= 32px for new interactive links/buttons, >= 36px for share buttons)
check(/\.tl-share-btn\s*\{[^}]*min-height:\s*(3[6-9]|[4-9]\d)px/s.test(TOOLS_SHARED_CSS), '[GATE 3] .tl-share-btn missing min-height >= 36px');
check(/\.guide-jump\s*\{[^}]*min-height:\s*(3[2-9]|[4-9]\d)px/s.test(indexHtml), '[GATE 3] .guide-jump missing min-height >= 32px');
check(/\.guide-archive-cta\s*\{[^}]*min-height:\s*(3[2-9]|[4-9]\d)px/s.test(indexHtml), '[GATE 3] .guide-archive-cta missing min-height >= 32px');
check(/\.faq-more-link\s*\{[^}]*min-height:\s*(3[2-9]|[4-9]\d)px/s.test(indexHtml), '[GATE 3] .faq-more-link missing min-height >= 32px');
check(/\.ath-ctx-link\s*\{[^}]*min-height:\s*(3[2-9]|[4-9]\d)px/s.test(indexHtml), '[GATE 3] .ath-ctx-link missing min-height >= 32px');
check(/\.filter-pill\s*\{[^}]*min-height:\s*3[0-9]px/s.test(indexHtml), '[GATE 3] .filter-pill missing min-height >= 30px');
check(/\.btn-outline\s*\{[^}]*min-height:\s*3[0-9]px/s.test(indexHtml), '[GATE 3] .btn-outline missing min-height >= 30px');

console.log(`[GATE 3] 0 WARN Guard: HTML=${htmlFiles.length} + TOOLS_SHARED_CSS, tinyFont(<12px)=${tinyHits.length}, touchTargets(>=32px / share>=36px)=OK`);

// ============================================================================
// [GATE 4] Full Regression Integrity
// ============================================================================
check(htmlFiles.length >= 67, `[GATE 4] Expected >= 67 HTML files, found ${htmlFiles.length}`);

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
    else failures.push(`[GATE 4] Briefing missing noindex, follow: ${rel}`);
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
        failures.push(`[GATE 4] JSON-LD error in ${rel}: ${e.message}`);
      }
    } else if (!/\bsrc=/.test(attrs)) {
      try {
        new Function(body);
      } catch (e) {
        scriptErr++;
        failures.push(`[GATE 4] Script syntax error in ${rel}: ${e.message}`);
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

check(scriptErr === 0, `[GATE 4] Inline script errors: ${scriptErr}`);
check(jsonLdErr === 0, `[GATE 4] JSON-LD errors: ${jsonLdErr}`);
check(caPubCount === htmlFiles.length, `[GATE 4] ca-pub count ${caPubCount}/${htmlFiles.length}`);
check(adSlotCount === 0, `[GATE 4] .ad-slot count ${adSlotCount}`);
check(briefingTotal >= 39 && briefingNoindex === briefingTotal, `[GATE 4] Briefing noindex ${briefingNoindex}/${briefingTotal}`);
check(brokenLinks.length === 0, `[GATE 4] Broken internal links (${brokenLinks.length}): ${brokenLinks.slice(0, 5).join('; ')}`);

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const sitemapUrls = (sitemap.match(/<loc>/g) || []).length;
check(sitemapUrls === 28, `[GATE 4] Expected 28 sitemap URLs, found ${sitemapUrls}`);

const sampleHtml = fs.readFileSync(path.join(ROOT, 'tools/dca/index.html'), 'utf8');
const navMatch = sampleHtml.match(/<nav class="nav-links"[\s\S]*?<\/nav>/);
const navLinks = navMatch ? (navMatch[0].match(/<a\s/g) || []).length : 0;
check(navLinks === 7, `[GATE 4] Expected 7 GNB nav links, found ${navLinks}`);

for (const toolPath of ['kimchi-premium/index.html', 'tools/sats/index.html', 'tools/marketcap/index.html', 'tools/dca/index.html']) {
  const tHtml = fs.readFileSync(path.join(ROOT, toolPath), 'utf8');
  check(tHtml.includes('분석 도구 허브'), `[GATE 4] Tool ${toolPath} missing 3-level breadcrumb`);
}

// 15 dark + 15 thumb WebPs
const guideAssets = fs.readdirSync(path.join(ROOT, 'assets/guides')).filter((f) => fs.statSync(path.join(ROOT, 'assets/guides', f)).isFile());
const thumbDir = path.join(ROOT, 'assets/guides/thumbs');
const fullWebps = guideAssets.filter((f) => /^guide-\d{2}-.*\.webp$/.test(f)).sort();
const thumbWebps = fs.existsSync(thumbDir) ? fs.readdirSync(thumbDir).filter((f) => /^guide-\d{2}-.*\.webp$/.test(f)).sort() : [];
check(fullWebps.length === 15 && thumbWebps.length === 15, `[GATE 4] WebP counts full=${fullWebps.length} thumb=${thumbWebps.length}`);
for (const f of fullWebps) {
  const fi = readWebpInfo(path.join(ROOT, 'assets/guides', f));
  check(fi.riff === 'RIFF' && fi.webp === 'WEBP' && fi.width === 1600 && fi.height === 900, `[GATE 4] Invalid full WebP ${f}`);
  const ti = readWebpInfo(path.join(thumbDir, f));
  check(ti.riff === 'RIFF' && ti.webp === 'WEBP' && ti.width === 800 && ti.height === 450 && ti.bytes <= 90 * 1024, `[GATE 4] Invalid thumb WebP ${f}`);
}

// Protected files untouched
const protectedFiles = [
  'robots.txt', '_headers', 'src/worker.js',
  '.github/workflows/qa-visual.yml', 'scripts/qa_playwright.mjs',
  'brand-icon-light.png', 'brand-icon-dark.png',
];
const changedFiles = execSync('git diff --name-only main', { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
for (const pf of protectedFiles) {
  check(!changedFiles.includes(pf), `[GATE 4] Protected file modified: ${pf}`);
}

// No root package.json / node_modules
check(!fs.existsSync(path.join(ROOT, 'package.json')), '[GATE 4] Root package.json must not exist');
check(!fs.existsSync(path.join(ROOT, 'node_modules')), '[GATE 4] Root node_modules must not exist');

console.log(
  `[GATE 4] Regression: HTML=${htmlFiles.length}, scriptErr=${scriptErr}, jsonLdErr=${jsonLdErr}, sitemap=${sitemapUrls}/28, brokenLinks=${brokenLinks.length}, caPub=${caPubCount}/${htmlFiles.length}, briefingNoindex=${briefingNoindex}/${briefingTotal}, adSlot=${adSlotCount}, GNB=${navLinks}/7, webp=15+15, protected=untouched, rootClean=OK`
);

console.log('');
console.log(`Passed checks: ${passed}, Failures: ${failures.length}`);
if (failures.length > 0) {
  for (const f of failures) console.error('  [FAIL]', f);
  process.exit(1);
}
console.log('VERIFY_TICKET_5B_OK');
