#!/usr/bin/env node
/**
 * SatsPulse Ticket 6B Verification Suite (Static QA — Zero Playwright/Chromium)
 *
 * 4 Mandatory FAIL Gates:
 *  [GATE 1] Glossary & Currency Symbol Consistency (en/ja/zh) + 0 Traditional ZH + 0 Hangul leakage
 *  [GATE 2] YMYL Neutral Editorial Tone Scan across all 4 languages (ko/en/ja/zh)
 *  [GATE 3] text-truncation Pre-emption (step-card length/token ceilings), SEO length & 4-lang structural parity
 *  [GATE 4] Regression Pass of all 5 existing verification suites + Protected Files & Repo Hygiene check
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { GUIDES } from './guides_data/index.mjs';
import { GUIDE_UI_DICT } from './guides_renderer.mjs';
import { DCA_TITLES, DCA_DESC, DCA_DICT } from './tool_dca_content.mjs';
import { MCAP_TITLES, MCAP_DESC, MCAP_DICT } from './tool_marketcap_content.mjs';
import { SATS_TITLES, SATS_DESC, SATS_DICT } from './tool_sats_content.mjs';
import { KP, KP_TITLES } from './kimchi_premium_content.mjs';
import { TOOLS_HUB_TITLES, TOOLS_HUB_DESC, TOOLS_HUB_DICT } from './tools_hub_content.mjs';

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

function walkStrings(obj, pathPrefix, cb) {
  if (typeof obj === 'string') {
    cb(pathPrefix, obj);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => walkStrings(v, `${pathPrefix}[${i}]`, cb));
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      walkStrings(v, `${pathPrefix}.${k}`, cb);
    }
  }
}

function extractSimI18n() {
  const src = fs.readFileSync(path.join(ROOT, 'scripts/guides_simulators.js'), 'utf8');
  const start = src.indexOf('const SIM_I18N = {');
  const end = src.indexOf('function getDefaultState(', start);
  if (start < 0 || end < 0) throw new Error('Could not locate SIM_I18N in guides_simulators.js');
  const snippet = src.slice(start, end) + '\nSIM_I18N;';
  return vm.runInNewContext(snippet, {});
}

// Gather all localized corpora by language
const SIM_I18N = extractSimI18n();
const corporaByLang = { ko: [], en: [], ja: [], zh: [] };

for (const g of GUIDES) {
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    walkStrings(g.i18n[lang], `guide_${g.id}.${lang}`, (p, s) => corporaByLang[lang].push({ path: p, text: s }));
  }
}
for (const lang of ['ko', 'en', 'ja', 'zh']) {
  walkStrings(GUIDE_UI_DICT[lang], `guides_hub.${lang}`, (p, s) => corporaByLang[lang].push({ path: p, text: s }));
  walkStrings({ title: DCA_TITLES[lang], desc: DCA_DESC[lang], dict: DCA_DICT[lang] }, `tool_dca.${lang}`, (p, s) => corporaByLang[lang].push({ path: p, text: s }));
  walkStrings({ title: MCAP_TITLES[lang], desc: MCAP_DESC[lang], dict: MCAP_DICT[lang] }, `tool_marketcap.${lang}`, (p, s) => corporaByLang[lang].push({ path: p, text: s }));
  walkStrings({ title: SATS_TITLES[lang], desc: SATS_DESC[lang], dict: SATS_DICT[lang] }, `tool_sats.${lang}`, (p, s) => corporaByLang[lang].push({ path: p, text: s }));
  walkStrings({ title: KP_TITLES[lang], dict: KP[lang] }, `tool_kimp.${lang}`, (p, s) => corporaByLang[lang].push({ path: p, text: s }));
  walkStrings({ title: TOOLS_HUB_TITLES[lang], desc: TOOLS_HUB_DESC[lang], dict: TOOLS_HUB_DICT[lang] }, `tools_hub.${lang}`, (p, s) => corporaByLang[lang].push({ path: p, text: s }));
  for (const [simId, simObj] of Object.entries(SIM_I18N)) {
    if (simObj[lang]) {
      walkStrings(simObj[lang], `sim_${simId}.${lang}`, (p, s) => corporaByLang[lang].push({ path: p, text: s }));
    }
  }
}

console.log('=== [GATE 1] Glossary, Currency Symbols, Traditional ZH & Hangul Leakage ===');

// Strictly Traditional-only Chinese characters (none are valid Simplified Chinese)
const TRAD_ZH_RE = /[幣價託減資產匯漲網換擬圖劃據監測構優點選釋對稱週億萬轉賬鎖鏈錢陰陽虧損儲備礦場獎勵賣買實時費數機構風險開關體與為從進運還這說個們會過後裡現發當經動見頭問義學國應線條號結總額際]/;
const HANGUL_RE = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/;
const BARE_YEN_RE = /(?<!CN|JP)¥/;

const JA_FORBIDDEN_GLOSSARY = [
  { re: /自己保管/, label: 'ja: 自己保管 (use セルフカストディ)' },
  { re: /ビットコイン現物ETF/, label: 'ja: ビットコイン現物ETF (use 現物ビットコインETF)' },
  { re: /ビットコインドミナンス/, label: 'ja: ビットコインドミナンス (use ビットコイン・ドミナンス)' },
  { re: /定額積立/, label: 'ja: 定額積立 (use ドルコスト平均法 (DCA))' },
  { re: /積立投資/, label: 'ja: 積立投資 (use ドルコスト平均法 (DCA))' },
  { re: /積立\(DCA\)/, label: 'ja: 積立(DCA) (use ドルコスト平均法 (DCA))' },
  { re: /DCA積立/, label: 'ja: DCA積立 (use ドルコスト平均法 (DCA))' },
  { re: /最大下落率|最大下落幅/, label: 'ja: 最大下落率/幅 (use 最大ドローダウン (MDD))' },
  { re: /キムプレ/, label: 'ja: キムプレ (use キムチプレミアム)' },
];

const ZH_FORBIDDEN_GLOSSARY = [
  { re: /自主保管/, label: 'zh: 自主保管 (use 自托管)' },
  { re: /定期定额/, label: 'zh: 定期定额 (use 定投 (DCA))' },
  { re: /比特币现货\s+ETF/, label: 'zh: 比特币现货 ETF (use 比特币现货ETF)' },
  { re: /美国现货\s*ETF/, label: 'zh: 美国现货 ETF (use 美国比特币现货ETF)' },
  { re: /(?<!比特币)现货\s+ETF/, label: 'zh: 现货 ETF (use 比特币现货ETF)' },
];

const EN_FORBIDDEN_STYLE = [
  { re: /\bit is possible to\b/i, label: 'en: stiff literalism "it is possible to"' },
  { re: /\bcan be seen as\b/i, label: 'en: stiff literalism "can be seen as"' },
  { re: /\bhas the meaning of\b/i, label: 'en: stiff literalism "has the meaning of"' },
  { re: /\bUS spot ETFs?\b/, label: 'en: US spot ETF (use US Spot Bitcoin ETF)' },
  { re: /\bspot ETF inflows\b/, label: 'en: spot ETF inflows (use Spot Bitcoin ETF inflows)' },
  { re: /\bspot ETF net flows\b/, label: 'en: spot ETF net flows (use Spot Bitcoin ETF net flows)' },
];

let g1Issues = [];
for (const { path: p, text } of corporaByLang.en) {
  if (HANGUL_RE.test(text)) g1Issues.push(`[Hangul in en] ${p}: ${text.slice(0, 80)}`);
  for (const rule of EN_FORBIDDEN_STYLE) {
    if (rule.re.test(text)) g1Issues.push(`[${rule.label}] ${p}: ${text.slice(0, 100)}`);
  }
}
for (const { path: p, text } of corporaByLang.ja) {
  if (HANGUL_RE.test(text)) g1Issues.push(`[Hangul in ja] ${p}: ${text.slice(0, 80)}`);
  for (const rule of JA_FORBIDDEN_GLOSSARY) {
    if (rule.re.test(text)) g1Issues.push(`[${rule.label}] ${p}: ${text.slice(0, 100)}`);
  }
}
for (const { path: p, text } of corporaByLang.zh) {
  if (HANGUL_RE.test(text)) g1Issues.push(`[Hangul in zh] ${p}: ${text.slice(0, 80)}`);
  if (BARE_YEN_RE.test(text)) g1Issues.push(`[Bare ¥ in zh] ${p}: ${text.slice(0, 100)}`);
  const tradMatch = text.match(TRAD_ZH_RE);
  if (tradMatch) g1Issues.push(`[Traditional ZH "${tradMatch[0]}"] ${p}: ${text.slice(0, 100)}`);
  for (const rule of ZH_FORBIDDEN_GLOSSARY) {
    if (rule.re.test(text)) g1Issues.push(`[${rule.label}] ${p}: ${text.slice(0, 100)}`);
  }
}

check(g1Issues.length === 0, `[GATE 1] Glossary/currency/script issues (${g1Issues.length}):\n  - ` + g1Issues.slice(0, 25).join('\n  - '));

// Verify runtime currency formatting in tool_dca_client.js and tool_sats_client.js for zh JPY
{
  const dcaSrc = fs.readFileSync(path.join(ROOT, 'scripts/tool_dca_client.js'), 'utf8');
  const satsSrc = fs.readFileSync(path.join(ROOT, 'scripts/tool_sats_client.js'), 'utf8');
  check(/cur === 'JPY' && curLang === 'zh'\)\s*return 'JP¥'/.test(dcaSrc), '[GATE 1] tool_dca_client.js must return JP¥ for JPY when curLang === zh');
  check(/cur === 'JPY' && curLang === 'zh'\)\s*return 'JP¥'/.test(satsSrc), '[GATE 1] tool_sats_client.js must return JP¥ for JPY when curLang === zh');
  check(/curLang === 'zh'[\s\S]{0,160}'亿'/.test(dcaSrc), '[GATE 1] tool_dca_client.js fCompact must use Simplified 亿/万 in zh mode');
  check(/curLang === 'en'|abs >= 1e9/.test(dcaSrc), '[GATE 1] tool_dca_client.js fCompact must avoid Hangul/CJK suffixes in en mode');
}
console.log(`  GATE 1 checked ${corporaByLang.en.length} en, ${corporaByLang.ja.length} ja, ${corporaByLang.zh.length} zh strings (${g1Issues.length} issues).`);

console.log('\n=== [GATE 2] YMYL Neutral Editorial Tone Scan (4 Languages) ===');
const YMYL_PATTERNS = {
  ko: [
    /무조건\s*수익/, /원금\s*보장/, /확정\s*수익/, /무위험\s*수익/,
    /반드시\s*오른다/, /무조건\s*매수/, /지금\s*당장\s*사야/, /절대\s*잃지/,
  ],
  en: [
    /\bguaranteed\s+(profit|return|returns|gain|gains|upside|income)\b/i,
    /\brisk[- ]free\b/i,
    /\bmust\s+buy\b/i,
    /\bbuy\s+now\b/i,
    /\bcannot\s+lose\b/i,
    /\bwill\s+definitely\s+(rise|pump|rally|moon)\b/i,
    /\b100%\s+(safe|profit|guaranteed)\b/i,
  ],
  ja: [
    /確実に儲かる/, /絶対買い/, /必ず儲かる/, /必ず上がる/,
    /元本保証/, /利益保証/, /ノーリスク/, /無リスク/, /今すぐ買え/, /絶対に勝てる/,
  ],
  zh: [
    /稳赚/, /无风险/, /必涨/, /保本收益/, /包赚/, /稳赢/,
    /一定暴涨/, /闭眼买/, /必须买入/, /绝对盈利/, /躺赚/,
  ],
};

const g2Issues = [];
for (const lang of ['ko', 'en', 'ja', 'zh']) {
  for (const { path: p, text } of corporaByLang[lang]) {
    for (const re of YMYL_PATTERNS[lang]) {
      if (re.test(text)) {
        g2Issues.push(`[YMYL ${lang} ${re}] ${p}: ${text.slice(0, 100)}`);
      }
    }
  }
}
check(g2Issues.length === 0, `[GATE 2] YMYL prohibited tone matches (${g2Issues.length}):\n  - ` + g2Issues.join('\n  - '));
console.log(`  GATE 2 scanned ${Object.values(corporaByLang).reduce((a, b) => a + b.length, 0)} strings across 4 languages (${g2Issues.length} hits).`);

console.log('\n=== [GATE 3] text-truncation Pre-emption, SEO Lengths & 4-Lang Structural Parity ===');
const g3Issues = [];

for (const g of GUIDES) {
  // SEO length ceilings for en
  if (g.i18n.en.title.length > 70) {
    g3Issues.push(`guide_${g.id}.en.title > 70 chars (${g.i18n.en.title.length}): ${g.i18n.en.title}`);
  }
  if (g.i18n.en.description.length > 160) {
    g3Issues.push(`guide_${g.id}.en.description > 160 chars (${g.i18n.en.description.length}): ${g.i18n.en.description}`);
  }

  const base = g.i18n.ko;
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const loc = g.i18n[lang];
    if (loc.sections.length !== base.sections.length) {
      g3Issues.push(`guide_${g.id}.${lang} sections count mismatch (${loc.sections.length} vs ${base.sections.length})`);
    }
    if (loc.faqs.length !== base.faqs.length) {
      g3Issues.push(`guide_${g.id}.${lang} faqs count mismatch (${loc.faqs.length} vs ${base.faqs.length})`);
    }
    if (loc.relatedCards.length !== base.relatedCards.length) {
      g3Issues.push(`guide_${g.id}.${lang} relatedCards count mismatch`);
    } else {
      loc.relatedCards.forEach((rc, idx) => {
        if (rc.href !== base.relatedCards[idx].href) {
          g3Issues.push(`guide_${g.id}.${lang}.relatedCards[${idx}].href mismatch (${rc.href} vs ${base.relatedCards[idx].href})`);
        }
      });
    }

    loc.sections.forEach((sec, si) => {
      const bSec = base.sections[si];
      if (!bSec) return;
      if (sec.id !== bSec.id) {
        g3Issues.push(`guide_${g.id}.${lang}.sections[${si}].id mismatch (${sec.id} vs ${bSec.id})`);
      }
      if (Boolean(sec.table) !== Boolean(bSec.table)) {
        g3Issues.push(`guide_${g.id}.${lang}.sections[${si}].table presence mismatch`);
      } else if (sec.table) {
        if (sec.table.headers.length !== bSec.table.headers.length) {
          g3Issues.push(`guide_${g.id}.${lang}.sections[${si}].table header col mismatch`);
        }
        if (sec.table.rows.length !== bSec.table.rows.length) {
          g3Issues.push(`guide_${g.id}.${lang}.sections[${si}].table row count mismatch`);
        }
        sec.table.rows.forEach((row, ri) => {
          if (row.length !== sec.table.headers.length) {
            g3Issues.push(`guide_${g.id}.${lang}.sections[${si}].table.rows[${ri}] col count mismatch`);
          }
        });
      }

      if (Boolean(sec.diagram) !== Boolean(bSec.diagram)) {
        g3Issues.push(`guide_${g.id}.${lang}.sections[${si}].diagram presence mismatch`);
      } else if (sec.diagram) {
        if (sec.diagram.type !== bSec.diagram.type) {
          g3Issues.push(`guide_${g.id}.${lang}.sections[${si}].diagram type mismatch`);
        }
        if (sec.diagram.type === 'stacked-bar') {
          const sum = (sec.diagram.segments || []).reduce((acc, s) => acc + Number(s.pct || 0), 0);
          if (Math.abs(sum - 100) > 0.01) {
            g3Issues.push(`guide_${g.id}.${lang}.sections[${si}] stacked-bar pct sum=${sum} (!= 100)`);
          }
          if ((sec.diagram.segments || []).length !== (bSec.diagram.segments || []).length) {
            g3Issues.push(`guide_${g.id}.${lang}.sections[${si}] stacked-bar segment count mismatch`);
          }
        }
        if (sec.diagram.type === 'semantic-bars') {
          if ((sec.diagram.items || []).length !== (bSec.diagram.items || []).length) {
            g3Issues.push(`guide_${g.id}.${lang}.sections[${si}] semantic-bars item count mismatch`);
          }
        }
        if (sec.diagram.type === 'gauge-zones') {
          if ((sec.diagram.zones || []).length !== (bSec.diagram.zones || []).length) {
            g3Issues.push(`guide_${g.id}.${lang}.sections[${si}] gauge-zones zone count mismatch`);
          }
        }
        if (sec.diagram.type === 'step-cards') {
          const steps = sec.diagram.steps || [];
          const bSteps = bSec.diagram.steps || [];
          if (steps.length !== bSteps.length) {
            g3Issues.push(`guide_${g.id}.${lang}.sections[${si}] step-cards count mismatch`);
          }
          const cols = sec.diagram.cols || steps.length;
          steps.forEach((st, idx) => {
            const val = String(st.value || '');
            const longTok = val.match(/\S{15,}/);
            if (longTok) {
              g3Issues.push(`[truncation-token] guide_${g.id}.${lang}.sections[${si}].steps[${idx}].value has >=15-char unspaced token "${longTok[0]}"`);
            }
            if (cols >= 4 && val.length > 24) {
              g3Issues.push(`[truncation-4col] guide_${g.id}.${lang}.sections[${si}].steps[${idx}].value too long (${val.length} > 24): "${val}"`);
            }
          });
        }
      }
    });
  }
}

// Check Tool & Hub English SEO titles/descriptions
const toolSeoTargets = [
  { name: 'tool_dca', title: DCA_TITLES.en, desc: DCA_DESC.en },
  { name: 'tool_marketcap', title: MCAP_TITLES.en, desc: MCAP_DESC.en },
  { name: 'tool_sats', title: SATS_TITLES.en, desc: SATS_DESC.en },
  { name: 'tool_kimp', title: KP_TITLES.en, desc: null },
  { name: 'tools_hub', title: TOOLS_HUB_TITLES.en, desc: TOOLS_HUB_DESC.en },
  { name: 'guides_hub', title: GUIDE_UI_DICT.en.pageTitle, desc: GUIDE_UI_DICT.en.pageDesc },
];
for (const t of toolSeoTargets) {
  if (t.title.length > 70) g3Issues.push(`${t.name}.en.title > 70 chars (${t.title.length}): ${t.title}`);
  if (t.desc && t.desc.length > 160) g3Issues.push(`${t.name}.en.desc > 160 chars (${t.desc.length}): ${t.desc}`);
}

check(g3Issues.length === 0, `[GATE 3] Truncation/SEO/Structure issues (${g3Issues.length}):\n  - ` + g3Issues.join('\n  - '));
console.log(`  GATE 3 checked 15 guides × 4 langs + 6 tool/hub pages (${g3Issues.length} issues).`);

console.log('\n=== [GATE 4] Existing 5-Suite Regression & Protected Files Check ===');
check(!fs.existsSync(path.join(ROOT, 'package.json')), '[GATE 4] Repo root must NOT have package.json');
check(!fs.existsSync(path.join(ROOT, 'node_modules')), '[GATE 4] Repo root must NOT have node_modules');

const PROTECTED = [
  'robots.txt', '_headers', 'src/worker.js', '.github/workflows/qa-visual.yml',
  'scripts/qa_playwright.mjs', 'brand-icon-light.png', 'brand-icon-dark.png', 'index.html',
];
const diffRes = spawnSync('git', ['diff', '--name-only', 'main'], { cwd: ROOT, encoding: 'utf8' });
const changedFiles = (diffRes.stdout || '').split('\n').map((s) => s.trim()).filter(Boolean);
for (const pf of PROTECTED) {
  check(!changedFiles.includes(pf), `[GATE 4] Protected file was modified: ${pf}`);
}

const SUITES = [
  'scripts/audit_guides_facts.mjs',
  'scripts/audit_guides_deep.mjs',
  'scripts/verify_ticket_5a.mjs',
  'scripts/verify_ticket_5b.mjs',
  'scripts/verify_ticket_5c_full_qa.mjs',
];
for (const s of SUITES) {
  const res = spawnSync(process.execPath, [path.join(ROOT, s)], { cwd: ROOT, encoding: 'utf8' });
  const ok = res.status === 0;
  const lastLine = (res.stdout || res.stderr || '').trim().split('\n').slice(-1)[0] || '';
  console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${s} -> ${lastLine}`);
  check(ok, `[GATE 4] Regression suite failed: ${s}\n${res.stdout}\n${res.stderr}`);
}

console.log('\n============================================================');
if (failures.length > 0) {
  console.error(`[verify_ticket_6b] FAILED: ${passedChecks}/${totalChecks} checks passed, ${failures.length} failed.`);
  for (const f of failures) {
    console.error('FAIL:', f);
  }
  process.exit(1);
}
console.log(`[verify_ticket_6b] ALL PASS (${passedChecks}/${totalChecks} checks, 0 warnings, 0 failures).`);
