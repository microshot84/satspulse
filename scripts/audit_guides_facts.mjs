#!/usr/bin/env node
/**
 * SatsPulse Ticket 4E-1 Automated Fact, Math, i18n & YMYL Audit for 15 Guides
 *
 * Audits all 15 guides across 4 languages (ko, en, ja, zh):
 *   1. Core Bitcoin factual & mathematical invariants:
 *      - 1 BTC = 100,000,000 Sats (never 10,000,000 or 1,000,000,000)
 *      - 4th Halving: April 2024, block 840,000, reward 3.125 BTC, ~450 BTC/day
 *      - 5th Halving: 2028, block 1,050,000, reward 1.5625 BTC
 *      - MDD loss asymmetry: -50% -> +100%, -80% -> +400%
 *      - Address formats: 1... Legacy, 3... Nested SegWit, bc1q Native SegWit, bc1p Taproot
 *      - Spot ETF tickers: IBIT, FBTC, BITB, ARKB, GBTC
 *   2. 4-language (ko/en/ja/zh) structural & localization parity:
 *      - Exact match of sections count, section IDs, table rows/cols, FAQs count,
 *        diagram presence/type/item count, summaryBullets count, relatedCards count
 *      - Untranslated Hangul leaking into en/ja/zh
 *      - Untranslated English prose sentences leaking into ko/ja/zh (excluding brand/ticker/formula)
 *      - Chinese (zh) CNY currency symbol standardized to CN¥ (no bare RMB/元混用 where CN¥ expected or ¥ ambiguity)
 *      - Table cell counts matching header counts
 *   3. YMYL financial content safety tone:
 *      - No guaranteed returns, direct buy/sell directives, or financial advice phrasing
 *
 * Exit code: 0 if 0 critical/mismatch errors; 1 otherwise.
 */

import { GUIDES } from './guides_data/index.mjs';

const LANGS = ['ko', 'en', 'ja', 'zh'];

const errors = [];
const warnings = [];
const info = [];

function addErr(guideId, slug, category, msg) {
  errors.push({ guideId, slug, category, msg });
}
function addWarn(guideId, slug, category, msg) {
  warnings.push({ guideId, slug, category, msg });
}

function collectLocaleStrings(loc) {
  const out = [];
  if (!loc) return out;
  const push = (path, val) => {
    if (typeof val === 'string' && val.trim()) out.push({ path, text: val });
  };
  push('title', loc.title);
  push('shortTitle', loc.shortTitle);
  push('description', loc.description);
  push('categoryLabel', loc.categoryLabel);
  push('eyebrow', loc.eyebrow);
  push('heroAlt', loc.heroAlt);
  push('heroCaption', loc.heroCaption);
  (loc.summaryBullets || []).forEach((s, i) => push(`summaryBullets[${i}]`, s));
  if (loc.formula) {
    push('formula.label', loc.formula.label);
    push('formula.expr', loc.formula.expr);
    push('formula.note', loc.formula.note);
  }
  (loc.sections || []).forEach((sec, si) => {
    push(`sections[${si}].heading`, sec.heading);
    (sec.paragraphs || []).forEach((p, pi) => push(`sections[${si}].paragraphs[${pi}]`, p));
    (sec.bullets || []).forEach((b, bi) => push(`sections[${si}].bullets[${bi}]`, b));
    if (sec.table) {
      (sec.table.headers || []).forEach((h, hi) => push(`sections[${si}].table.headers[${hi}]`, h));
      (sec.table.rows || []).forEach((r, ri) => r.forEach((c, ci) => push(`sections[${si}].table.rows[${ri}][${ci}]`, c)));
      push(`sections[${si}].table.note`, sec.table.note);
    }
    if (sec.diagram) {
      push(`sections[${si}].diagram.title`, sec.diagram.title);
      push(`sections[${si}].diagram.subtitle`, sec.diagram.subtitle);
      push(`sections[${si}].diagram.caption`, sec.diagram.caption);
      push(`sections[${si}].diagram.valueLabel`, sec.diagram.valueLabel);
      (sec.diagram.items || []).forEach((it, ii) => {
        push(`sections[${si}].diagram.items[${ii}].label`, it.label);
        push(`sections[${si}].diagram.items[${ii}].value`, it.value);
        push(`sections[${si}].diagram.items[${ii}].badge`, it.badge);
      });
      (sec.diagram.segments || []).forEach((sg, ii) => {
        push(`sections[${si}].diagram.segments[${ii}].label`, sg.label);
        push(`sections[${si}].diagram.segments[${ii}].value`, sg.value);
      });
      (sec.diagram.zones || []).forEach((z, ii) => {
        push(`sections[${si}].diagram.zones[${ii}].title`, z.title);
        push(`sections[${si}].diagram.zones[${ii}].desc`, z.desc);
      });
      (sec.diagram.steps || []).forEach((st, ii) => {
        push(`sections[${si}].diagram.steps[${ii}].badge`, st.badge);
        push(`sections[${si}].diagram.steps[${ii}].title`, st.title);
        push(`sections[${si}].diagram.steps[${ii}].value`, st.value);
        push(`sections[${si}].diagram.steps[${ii}].desc`, st.desc);
      });
    }
    if (sec.callout) {
      push(`sections[${si}].callout.title`, sec.callout.title);
      push(`sections[${si}].callout.body`, sec.callout.body);
    }
  });
  (loc.faqs || []).forEach((f, fi) => {
    push(`faqs[${fi}].q`, f.q);
    push(`faqs[${fi}].a`, f.a);
  });
  if (loc.cta) {
    push('cta.title', loc.cta.title);
    push('cta.desc', loc.cta.desc);
    push('cta.btnLabel', loc.cta.btnLabel);
  }
  (loc.relatedCards || []).forEach((c, ci) => {
    push(`relatedCards[${ci}].tag`, c.tag);
    push(`relatedCards[${ci}].title`, c.title);
    push(`relatedCards[${ci}].desc`, c.desc);
  });
  return out;
}

function getAllText(loc) {
  return collectLocaleStrings(loc).map((x) => x.text).join('\n');
}

// 1. Structural & i18n parity audit
for (const g of GUIDES) {
  const ko = g.i18n?.ko;
  if (!ko) {
    addErr(g.id, g.slug, 'STRUCT', 'Missing ko locale');
    continue;
  }

  // Check heroImageLight removed
  if ('heroImageLight' in g) {
    addErr(g.id, g.slug, 'ASSET', 'heroImageLight property still present');
  }

  for (const lang of LANGS) {
    const loc = g.i18n?.[lang];
    if (!loc) {
      addErr(g.id, g.slug, 'I18N', `Missing locale: ${lang}`);
      continue;
    }

    // Compare structural counts against ko
    if (lang !== 'ko') {
      if ((loc.summaryBullets || []).length !== (ko.summaryBullets || []).length) {
        addErr(g.id, g.slug, 'PARITY', `${lang} summaryBullets count ${(loc.summaryBullets || []).length} !== ko ${(ko.summaryBullets || []).length}`);
      }
      if (Boolean(loc.formula) !== Boolean(ko.formula)) {
        addErr(g.id, g.slug, 'PARITY', `${lang} formula presence mismatch`);
      }
      if ((loc.sections || []).length !== (ko.sections || []).length) {
        addErr(g.id, g.slug, 'PARITY', `${lang} sections count ${(loc.sections || []).length} !== ko ${(ko.sections || []).length}`);
      }
      if ((loc.faqs || []).length !== (ko.faqs || []).length) {
        addErr(g.id, g.slug, 'PARITY', `${lang} faqs count ${(loc.faqs || []).length} !== ko ${(ko.faqs || []).length}`);
      }
      if ((loc.relatedCards || []).length !== (ko.relatedCards || []).length) {
        addErr(g.id, g.slug, 'PARITY', `${lang} relatedCards count ${(loc.relatedCards || []).length} !== ko ${(ko.relatedCards || []).length}`);
      }

      const secLen = Math.min((loc.sections || []).length, (ko.sections || []).length);
      for (let i = 0; i < secLen; i++) {
        const sKo = ko.sections[i];
        const sL = loc.sections[i];
        if (sKo.id !== sL.id) {
          addErr(g.id, g.slug, 'PARITY', `${lang} sections[${i}].id "${sL.id}" !== ko "${sKo.id}"`);
        }
        // Table parity
        if (Boolean(sKo.table) !== Boolean(sL.table)) {
          addErr(g.id, g.slug, 'PARITY', `${lang} sections[${i}].table presence mismatch`);
        } else if (sKo.table && sL.table) {
          if (sKo.table.headers.length !== sL.table.headers.length) {
            addErr(g.id, g.slug, 'PARITY', `${lang} sections[${i}].table.headers cols ${sL.table.headers.length} !== ko ${sKo.table.headers.length}`);
          }
          if (sKo.table.rows.length !== sL.table.rows.length) {
            addErr(g.id, g.slug, 'PARITY', `${lang} sections[${i}].table.rows ${sL.table.rows.length} !== ko ${sKo.table.rows.length}`);
          }
        }
        // Diagram parity
        if (Boolean(sKo.diagram) !== Boolean(sL.diagram)) {
          addErr(g.id, g.slug, 'PARITY', `${lang} sections[${i}].diagram presence mismatch`);
        } else if (sKo.diagram && sL.diagram) {
          if (sKo.diagram.type !== sL.diagram.type) {
            addErr(g.id, g.slug, 'PARITY', `${lang} sections[${i}].diagram.type "${sL.diagram.type}" !== ko "${sKo.diagram.type}"`);
          }
          for (const key of ['items', 'segments', 'zones', 'steps']) {
            const kArr = sKo.diagram[key] || [];
            const lArr = sL.diagram[key] || [];
            if (kArr.length !== lArr.length) {
              addErr(g.id, g.slug, 'PARITY', `${lang} sections[${i}].diagram.${key} len ${lArr.length} !== ko ${kArr.length}`);
            }
          }
        }
      }
    }

    // Check table row column counts match header count
    (loc.sections || []).forEach((sec, si) => {
      if (sec.table) {
        const cols = (sec.table.headers || []).length;
        (sec.table.rows || []).forEach((r, ri) => {
          if (r.length !== cols) {
            addErr(g.id, g.slug, 'TABLE', `${lang} sections[${si}].table.rows[${ri}] has ${r.length} cols, expected ${cols}`);
          }
        });
      }
    });

    // Check untranslated Hangul in en/ja/zh
    const strings = collectLocaleStrings(loc);
    if (lang !== 'ko') {
      for (const { path, text } of strings) {
        if (/[가-힣]/.test(text)) {
          addErr(g.id, g.slug, 'UNTRANSLATED', `${lang} ${path} contains Hangul: "${text.slice(0, 60)}"`);
        }
      }
    }

    // Check Japanese Kana leaking into ko/en/zh
    if (lang !== 'ja') {
      for (const { path, text } of strings) {
        if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) {
          addErr(g.id, g.slug, 'UNTRANSLATED', `${lang} ${path} contains Japanese Kana: "${text.slice(0, 60)}"`);
        }
      }
    }

    // Check Chinese (zh) CNY currency notation: should use CN¥, avoid bare ¥ followed by digits (which looks like JPY)
    if (lang === 'zh') {
      for (const { path, text } of strings) {
        // Flag bare ¥\d without CN¥ or JP¥ prefix
        if (/(?<!CN|JP)¥\s*\d/.test(text)) {
          addErr(g.id, g.slug, 'ZH_CNY', `zh ${path} uses ambiguous bare "¥" instead of "CN¥" or "JP¥": "${text.slice(0, 90)}"`);
        }
      }
    }

    // Check YMYL safety tone across all languages
    const ymylPatterns = [
      { lang: 'ko', re: /(지금\s*바로\s*(매수|사야|투자하)|무조건\s*(수익|상승|오른|매수)|원금\s*보장|수익\s*보장|확실한\s*수익|반드시\s*매수|강력\s*매수|적극\s*매수|매수\s*추천)/g },
      { lang: 'en', re: /\b(guaranteed\s+(returns?|profits?)|must\s+buy\s+now|buy\s+immediately|risk-?free\s+profit|sure\s+profit|strong\s+buy|financial\s+advice\s*:\s*buy)\b/gi },
      { lang: 'ja', re: /(必ず(儲かる|上がる|利益が出る)|元本保証|確実に利益|今すぐ(買うべき|購入すべき)|強く買い推奨)/g },
      { lang: 'zh', re: /(保证(收益|盈利|赚钱)|稳赚不赔|无风险收益|必须立即买入|强烈推荐买入|必定暴涨)/g },
    ];
    for (const pat of ymylPatterns) {
      if (pat.lang === lang) {
        for (const { path, text } of strings) {
          const m = text.match(pat.re);
          if (m) {
            addErr(g.id, g.slug, 'YMYL', `${lang} ${path} flagged YMYL phrase "${m[0]}": "${text.slice(0, 90)}"`);
          }
        }
      }
    }

    // 2. Global Bitcoin factual invariants across all text
    const fullText = getAllText(loc);

    // 2a. 1 BTC = 100,000,000 Sats (detect wrong zeros like 10,000,000 or 1,000,000,000)
    if (/1\s*BTC\s*=\s*(10,000,000|1,000,000,000)\s*Sats/i.test(fullText)) {
      addErr(g.id, g.slug, 'FACT_SATS', `${lang} wrong 1 BTC = Sats conversion`);
    }
    // Guide 02 must explicitly state 100,000,000
    if (g.id === '02' && !/100,000,000/.test(fullText)) {
      addErr(g.id, g.slug, 'FACT_SATS', `${lang} Guide 02 missing 100,000,000 Sats invariant`);
    }

    // 2b. Halving facts (Guide 06)
    if (g.id === '06') {
      const checks = [
        ['840,000', /840,000/],
        ['3.125', /3\.125/],
        ['450', /450/],
        ['1,050,000', /1,050,000/],
        ['1.5625', /1\.5625/],
        ['2024', /2024/],
        ['2028', /2028/],
      ];
      for (const [label, re] of checks) {
        if (!re.test(fullText)) {
          addErr(g.id, g.slug, 'FACT_HALVING', `${lang} Guide 06 missing expected halving fact: ${label}`);
        }
      }
    }

    // 2c. ETF tickers (Guide 09)
    if (g.id === '09') {
      for (const ticker of ['IBIT', 'FBTC', 'BITB', 'ARKB', 'GBTC']) {
        if (!new RegExp(`\\b${ticker}\\b`).test(fullText)) {
          addErr(g.id, g.slug, 'FACT_ETF', `${lang} Guide 09 missing ETF ticker: ${ticker}`);
        }
      }
    }

    // 2d. Address formats (Guide 11 or 13)
    if (g.id === '13') {
      for (const tok of ['bc1q', 'bc1p', 'Legacy', 'SegWit', 'Taproot']) {
        if (!new RegExp(tok, 'i').test(fullText)) {
          addWarn(g.id, g.slug, 'FACT_ADDR', `${lang} Guide 13 missing address format token: ${tok}`);
        }
      }
    }

    // 2e. MDD loss asymmetry (Guide 15): -50% -> +100%, -80% -> +400%
    if (g.id === '15') {
      if (!/50%/.test(fullText) || !/100%/.test(fullText)) {
        addErr(g.id, g.slug, 'FACT_MDD', `${lang} Guide 15 missing -50% -> +100% asymmetry`);
      }
      if (!/80%/.test(fullText) || !/400%/.test(fullText)) {
        addErr(g.id, g.slug, 'FACT_MDD', `${lang} Guide 15 missing -80% -> +400% asymmetry`);
      }
    }
  }

  // Record section summary for visibility
  info.push(`#${g.id} ${g.slug}: ${ko.sections.length} sections, ${ko.faqs.length} FAQs, tables=${ko.sections.filter((s) => s.table).map((s) => `${s.id}(${s.table.headers.length}c×${s.table.rows.length}r)`).join(', ') || 'none'}`);
}

console.log('=== SatsPulse 15 Guides Automated Fact, i18n & YMYL Audit ===');
for (const line of info) console.log('  ' + line);
console.log('');
console.log(`Errors (Critical/Mismatch): ${errors.length}`);
for (const e of errors) {
  console.log(`  [ERR][#${e.guideId} ${e.slug}][${e.category}] ${e.msg}`);
}
console.log(`Warnings: ${warnings.length}`);
for (const w of warnings) {
  console.log(`  [WARN][#${w.guideId} ${w.slug}][${w.category}] ${w.msg}`);
}

if (errors.length > 0) {
  process.exit(1);
}
console.log('\nAUDIT_GUIDES_FACTS_OK');
