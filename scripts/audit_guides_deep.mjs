#!/usr/bin/env node
/**
 * SatsPulse Ticket 4E-2 Deep Content, Arithmetic, Logic & Visual Integrity Audit
 *
 * Audits all 15 guides across 4 languages (ko, en, ja, zh):
 *   - Guide-by-guide arithmetic & domain invariant verification (Guides 01–15)
 *   - Stacked-bar 100% sum check & zero duplicate chart colors check
 *   - Guide 04 5-stage gauge-zones <-> table 1:1 parity & 5-stage spectrum tones
 *   - Editorial hygiene: ko length >= 2,500 chars, 0 literal backticks in prose, 0 duplicate paragraphs
 *   - 4-language structural, colorClass, pct, and tone parity
 *
 * Exit code: 0 if Errors === 0 and Mismatches === 0; 1 otherwise.
 */

import { GUIDES } from './guides_data/index.mjs';

const LANGS = ['ko', 'en', 'ja', 'zh'];
const errors = [];
const mismatches = [];
const summaryRows = [];

function fail(id, slug, cat, msg) {
  errors.push(`[ERR][#${id} ${slug}][${cat}] ${msg}`);
}
function mismatch(id, slug, cat, msg) {
  mismatches.push(`[MISMATCH][#${id} ${slug}][${cat}] ${msg}`);
}

function collectStrings(obj, prefix = '', out = []) {
  if (typeof obj === 'string') {
    out.push({ path: prefix, text: obj });
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => collectStrings(v, `${prefix}[${i}]`, out));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (['id', 'href', 'tone', 'type', 'colorClass', 'pct', 'cols'].includes(k)) continue;
      collectStrings(v, prefix ? `${prefix}.${k}` : k, out);
    }
  }
  return out;
}

function countKoChars(loc) {
  return collectStrings(loc)
    .filter((s) => !s.path.endsWith('heroAlt'))
    .reduce((sum, s) => sum + s.text.length, 0);
}

// Canonical visual color bucket (treats equivalent aliases as the same hue)
const COLOR_BUCKET = {
  'sem-btc': 'orange',
  'sem-orange': 'orange',
  'sem-copper': 'copper',
  'sem-red': 'red',
  'sem-rose': 'rose',
  'sem-amber': 'amber',
  'sem-gold': 'gold',
  'sem-green': 'green',
  'sem-emerald': 'emerald',
  'sem-stock': 'emerald',
  'sem-cyan': 'cyan',
  'sem-blue': 'blue',
  'sem-equities': 'blue',
  'sem-purple': 'purple',
  'sem-bonds': 'purple',
  'sem-slate': 'slate',
  'sem-silver': 'silver',
};

function parseNum(str) {
  const m = String(str).replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : NaN;
}

for (const g of GUIDES) {
  const ko = g.i18n.ko;
  const koChars = countKoChars(ko);
  if (koChars < 2500) {
    fail(g.id, g.slug, 'DEPTH', `Korean content too short: ${koChars} chars (< 2500)`);
  }

  // Global checks across all 4 languages
  for (const lang of LANGS) {
    const loc = g.i18n[lang];
    const allStrings = collectStrings(loc);

    // 0 literal markdown backticks in rendered plain-text strings
    for (const s of allStrings) {
      if (s.text.includes('`')) {
        fail(g.id, g.slug, 'PROSE_BACKTICK', `${lang}.${s.path} contains literal backtick: ${s.text.slice(0, 80)}`);
      }
    }

    // 0 duplicate paragraphs within a guide
    const seenParas = new Set();
    for (const sec of loc.sections || []) {
      for (const p of sec.paragraphs || []) {
        const norm = p.trim();
        if (seenParas.has(norm)) {
          fail(g.id, g.slug, 'DUP_PARA', `${lang} duplicate paragraph in section ${sec.id}`);
        }
        seenParas.add(norm);
      }
    }

    // Chart checks: stacked-bar 100% sum + 0 duplicate colors in stacked-bar & semantic-bars
    (loc.sections || []).forEach((sec, si) => {
      const d = sec.diagram;
      if (!d) return;
      if (d.type === 'stacked-bar') {
        const segs = d.segments || [];
        const sum = segs.reduce((acc, s) => acc + Number(s.pct || 0), 0);
        if (Math.abs(sum - 100) > 0.5) {
          fail(g.id, g.slug, 'STACK_SUM', `${lang} sec[${si}] stacked-bar sum=${sum}% (expected 100%)`);
        }
        const used = new Set();
        for (const s of segs) {
          const bucket = COLOR_BUCKET[s.colorClass] || s.colorClass;
          if (used.has(bucket)) {
            fail(g.id, g.slug, 'COLOR_DUP', `${lang} sec[${si}] stacked-bar duplicate color "${s.colorClass}" (${bucket})`);
          }
          used.add(bucket);
        }
      }
      if (d.type === 'semantic-bars') {
        const used = new Set();
        for (const it of d.items || []) {
          const bucket = COLOR_BUCKET[it.colorClass] || it.colorClass;
          if (used.has(bucket)) {
            fail(g.id, g.slug, 'COLOR_DUP', `${lang} sec[${si}] semantic-bars duplicate color "${it.colorClass}" (${bucket})`);
          }
          used.add(bucket);
        }
      }
    });

    // Cross-language diagram parity against ko
    if (lang !== 'ko') {
      (ko.sections || []).forEach((sKo, si) => {
        const sL = loc.sections[si];
        if (!sKo.diagram || !sL?.diagram) return;
        for (const key of ['items', 'segments']) {
          const a = sKo.diagram[key] || [];
          const b = sL.diagram[key] || [];
          if (a.length !== b.length) {
            mismatch(g.id, g.slug, 'DIAG_LEN', `${lang} sec[${si}].${key} len ${b.length} !== ko ${a.length}`);
          }
          a.forEach((it, ii) => {
            if (it.colorClass !== b[ii]?.colorClass) {
              mismatch(g.id, g.slug, 'DIAG_COLOR', `${lang} sec[${si}].${key}[${ii}] color ${b[ii]?.colorClass} !== ko ${it.colorClass}`);
            }
            if (it.pct !== b[ii]?.pct) {
              mismatch(g.id, g.slug, 'DIAG_PCT', `${lang} sec[${si}].${key}[${ii}] pct ${b[ii]?.pct} !== ko ${it.pct}`);
            }
          });
        }
        if (sKo.diagram.zones) {
          const zb = sL.diagram.zones || [];
          if (sKo.diagram.zones.length !== zb.length) {
            mismatch(g.id, g.slug, 'ZONES_LEN', `${lang} sec[${si}].zones len ${zb.length} !== ko ${sKo.diagram.zones.length}`);
          }
          sKo.diagram.zones.forEach((z, zi) => {
            if (z.tone !== zb[zi]?.tone) {
              mismatch(g.id, g.slug, 'ZONES_TONE', `${lang} sec[${si}].zones[${zi}] tone ${zb[zi]?.tone} !== ko ${z.tone}`);
            }
          });
        }
      });
    }
  }

  // Guide-specific deep mathematical & factual invariants
  if (g.id === '01') {
    const expected = ((135000000 / (92000 * 1420) - 1) * 100).toFixed(2); // 3.34
    for (const lang of LANGS) {
      const note = g.i18n[lang].formula?.note || '';
      if (!note.includes(`+${expected}%`) || !note.includes('130,640,000')) {
        fail('01', g.slug, 'MATH', `${lang} formula example mismatch (expected 130,640,000 & +${expected}%)`);
      }
    }
  }

  if (g.id === '02') {
    for (const lang of LANGS) {
      const tbl = g.i18n[lang].sections[0].table;
      const expectedBtc = ['1.00000000', '0.10000000', '0.01000000', '0.00100000', '0.00010000', '0.00000001'];
      const expectedSats = ['100,000,000', '10,000,000', '1,000,000', '100,000', '10,000', '1 Sat'];
      tbl.rows.forEach((r, ri) => {
        if (!r[1].includes(expectedBtc[ri]) || !r[2].includes(expectedSats[ri])) {
          fail('02', g.slug, 'MATH', `${lang} table row ${ri} Sats/BTC conversion mismatch`);
        }
      });
    }
  }

  if (g.id === '03') {
    // Harmonic mean: 3 / (1/100 + 1/50 + 1/100) = 75, gain = (100-75)/75 = +33.3%
    const hm = 3 / (1 / 100 + 1 / 50 + 1 / 100);
    const gain = (((100 - hm) / hm) * 100).toFixed(1); // 33.3
    for (const lang of LANGS) {
      const lastStep = g.i18n[lang].sections[0].diagram.steps[3];
      if (!lastStep.value.includes(`+${gain}%`)) {
        fail('03', g.slug, 'MATH', `${lang} harmonic mean step value missing +${gain}%`);
      }
    }
  }

  if (g.id === '04') {
    const expectedTones = ['red', 'orange', 'amber', 'green', 'emerald'];
    for (const lang of LANGS) {
      const segs = g.i18n[lang].sections[0].diagram.segments;
      const sum = segs.reduce((a, b) => a + b.pct, 0);
      if (segs.length !== 6 || sum !== 100) {
        fail('04', g.slug, 'MATH', `${lang} 6-component weights invalid: len=${segs.length}, sum=${sum}`);
      }
      const zones = g.i18n[lang].sections[1].diagram.zones;
      const rows = g.i18n[lang].sections[1].table.rows;
      if (zones.length !== 5 || rows.length !== 5) {
        fail('04', g.slug, 'PARITY', `${lang} gauge-zones(${zones.length}) vs table(${rows.length}) must both be 5`);
      }
      const tones = zones.map((z) => z.tone);
      if (tones.join(',') !== expectedTones.join(',')) {
        fail('04', g.slug, 'TONES', `${lang} gauge-zones tones ${tones.join(',')} !== ${expectedTones.join(',')}`);
      }
      // Verify contiguous 0..24, 25..44, 45..54, 55..74, 75..100
      const expectedBounds = [[0, 24], [25, 44], [45, 54], [55, 74], [75, 100]];
      rows.forEach((r, ri) => {
        const nums = (r[0].match(/\d+/g) || []).map(Number);
        const zNums = (zones[ri]?.range.match(/\d+/g) || []).map(Number);
        if (nums[0] !== expectedBounds[ri][0] || nums[1] !== expectedBounds[ri][1]) {
          fail('04', g.slug, 'RANGE', `${lang} table row ${ri} bounds ${nums} !== ${expectedBounds[ri]}`);
        }
        if (zNums[0] !== expectedBounds[ri][0] || zNums[1] !== expectedBounds[ri][1]) {
          fail('04', g.slug, 'RANGE', `${lang} zone ${ri} bounds ${zNums} !== ${expectedBounds[ri]}`);
        }
      });
    }
  }

  if (g.id === '05') {
    const circ = 19850000;
    const targetsT = [1.8, 3.5, 5.0, 10.0, 20.0];
    for (const lang of LANGS) {
      const tbl = g.i18n[lang].sections[0].table;
      targetsT.forEach((t, ri) => {
        const expectedPrice = (t * 1e12) / circ;
        const cellPrice = parseNum(tbl.rows[ri][2]);
        if (!Number.isFinite(cellPrice) || Math.abs(cellPrice - expectedPrice) / expectedPrice > 0.005) {
          fail('05', g.slug, 'MATH', `${lang} marketcap row ${ri}: got ${cellPrice}, expected ~${Math.round(expectedPrice)}`);
        }
      });
      const segs = g.i18n[lang].sections[1].diagram.segments;
      const sum = segs.reduce((a, b) => a + b.pct, 0);
      if (Math.abs(sum - 100) > 0.1) {
        fail('05', g.slug, 'MATH', `${lang} 21M supply stacked-bar sum=${sum}%`);
      }
    }
  }

  if (g.id === '06') {
    for (const lang of LANGS) {
      const tbl = g.i18n[lang].sections[2].table;
      const expectedDaily = [['7,200', '3,600'], ['3,600', '1,800'], ['1,800', '900'], ['900', '450']];
      expectedDaily.forEach(([a, b], ri) => {
        if (!tbl.rows[ri][2].includes(a) || !tbl.rows[ri][2].includes(b)) {
          fail('06', g.slug, 'MATH', `${lang} halving table row ${ri} daily supply mismatch: ${tbl.rows[ri][2]}`);
        }
      });
    }
  }

  if (g.id === '07') {
    const exact = Math.round(95000 * 1420 * (1 + 0.025 + 0.0005 + 0.001)); // 138,474,850
    const formatted = exact.toLocaleString('en-US');
    for (const lang of LANGS) {
      const note = g.i18n[lang].formula?.note || '';
      if (!note.includes(formatted)) {
        fail('07', g.slug, 'MATH', `${lang} formula example must equal ${formatted}, got: ${note}`);
      }
    }
  }

  if (g.id === '08') {
    const expected = ((1.9 / 3.25) * 100).toFixed(2); // 58.46
    for (const lang of LANGS) {
      if (!(g.i18n[lang].formula?.note || '').includes(`${expected}%`)) {
        fail('08', g.slug, 'MATH', `${lang} BTC.D example mismatch (expected ${expected}%)`);
      }
      const rows = g.i18n[lang].sections[2].table.rows;
      if (rows.length !== 4) {
        fail('08', g.slug, 'LOGIC', `${lang} 4-quadrant matrix row count ${rows.length} !== 4`);
      }
      const dirs = rows.map((r) => `${r[1].includes('↑') ? 'U' : 'D'}_${r[2].includes('↑') ? 'U' : 'D'}`);
      const expectedDirs = ['U_U', 'U_D', 'D_U', 'D_D'];
      if (dirs.join(',') !== expectedDirs.join(',')) {
        fail('08', g.slug, 'LOGIC', `${lang} 4-quadrant directions ${dirs.join(',')} !== ${expectedDirs.join(',')}`);
      }
    }
  }

  if (g.id === '09') {
    const expectedMult = (2700 / 450).toFixed(1); // 6.0
    const expectedFees = ['0.25%', '0.25%', '0.20%', '0.21%', '1.50%'];
    for (const lang of LANGS) {
      if (!(g.i18n[lang].formula?.note || '').includes(expectedMult)) {
        fail('09', g.slug, 'MATH', `${lang} ETF absorption multiple mismatch (expected ${expectedMult})`);
      }
      const rows = g.i18n[lang].sections[2].table.rows;
      expectedFees.forEach((fee, ri) => {
        if (!rows[ri][1].includes(fee)) {
          fail('09', g.slug, 'FACT', `${lang} ETF row ${ri} fee mismatch (expected ${fee}, got ${rows[ri][1]})`);
        }
      });
    }
  }

  if (g.id === '10') {
    for (const lang of LANGS) {
      const note = g.i18n[lang].formula?.note || '';
      if (!note.includes('2.0') || !note.includes('+0.50')) {
        fail('10', g.slug, 'MATH', `${lang} MVRV/NUPL identity example mismatch`);
      }
      const lastZone = g.i18n[lang].sections[0].diagram.zones[3];
      if (!lastZone.range.includes('3.0+')) {
        fail('10', g.slug, 'RANGE', `${lang} MVRV 4th zone range should be 3.0+ (contiguous with 2.0~3.0), got ${lastZone.range}`);
      }
    }
  }

  if (g.id === '11') {
    for (const lang of LANGS) {
      const expr = g.i18n[lang].formula?.expr || '';
      if (!expr.includes("m/84'/0'/0'/0/n")) {
        fail('11', g.slug, 'FACT', `${lang} missing BIP-84 derivation path m/84'/0'/0'/0/n`);
      }
      const zones = g.i18n[lang].sections[1].diagram.zones;
      const expected = [[0, 25], [26, 55], [56, 85], [86, 100]];
      zones.forEach((z, zi) => {
        const nums = (z.range.match(/\d+/g) || []).map(Number);
        if (nums[0] !== expected[zi][0] || nums[1] !== expected[zi][1]) {
          fail('11', g.slug, 'RANGE', `${lang} custody zone ${zi} bounds ${nums} !== ${expected[zi]}`);
        }
      });
    }
  }

  if (g.id === '12') {
    for (const lang of LANGS) {
      const items = g.i18n[lang].sections[1].diagram.items;
      const sum = items.reduce((a, b) => a + b.pct, 0);
      if (sum !== 100) {
        fail('12', g.slug, 'MATH', `${lang} session volume share sum=${sum}% !== 100%`);
      }
    }
  }

  if (g.id === '13') {
    const vbs = [140, 720, 3440];
    const rates = [5, 20, 80, 150];
    const btcFiat = { ko: 136800000, en: 95000, ja: 14725000, zh: 688750 };
    for (const lang of LANGS) {
      const tbl = g.i18n[lang].sections[2].table;
      vbs.forEach((vb, ri) => {
        rates.forEach((rate, ci) => {
          const cell = tbl.rows[ri][ci + 1];
          const [satsLine, fiatLine] = cell.split('\n');
          const expectedSats = vb * rate;
          const gotSats = parseNum(satsLine);
          if (gotSats !== expectedSats) {
            fail('13', g.slug, 'MATH', `${lang} fee cell [${ri},${ci}] sats=${gotSats} !== ${expectedSats}`);
          }
          const expectedFiat = (expectedSats / 1e8) * btcFiat[lang];
          const gotFiat = parseNum(fiatLine);
          if (!Number.isFinite(gotFiat) || Math.abs(gotFiat - expectedFiat) / Math.max(1, expectedFiat) > 0.02) {
            fail('13', g.slug, 'MATH', `${lang} fee cell [${ri},${ci}] fiat=${gotFiat} vs expected ${expectedFiat.toFixed(2)}`);
          }
          if (lang === 'zh' && !fiatLine.includes('CN¥')) {
            fail('13', g.slug, 'ZH_CNY', `zh fee cell [${ri},${ci}] missing CN¥ prefix: ${fiatLine}`);
          }
        });
      });
    }
  }

  if (g.id === '14') {
    for (const lang of LANGS) {
      const expr = g.i18n[lang].formula?.expr || '';
      if (!expr.includes('−') && !expr.includes('-')) {
        fail('14', g.slug, 'MATH', `${lang} Real Yield formula missing subtraction operator`);
      }
      const rows = g.i18n[lang].sections[1].table.rows;
      if (rows.length !== 4) {
        fail('14', g.slug, 'LOGIC', `${lang} macro matrix expected 4 rows, got ${rows.length}`);
      }
    }
  }

  if (g.id === '15') {
    const drawdowns = [0.10, 0.25, 0.50, 0.75, 0.80];
    const weights = [0.05, 0.10, 0.20, 0.50];
    for (const lang of LANGS) {
      const t1 = g.i18n[lang].sections[0].table;
      drawdowns.forEach((d, ri) => {
        const expectedRec = ((d / (1 - d)) * 100).toFixed(1);
        if (!t1.rows[ri][2].includes(`+${expectedRec}%`)) {
          fail('15', g.slug, 'MATH', `${lang} MDD row ${ri} recovery ${t1.rows[ri][2]} !== +${expectedRec}%`);
        }
      });
      const t2 = g.i18n[lang].sections[2].table;
      weights.forEach((w, ri) => {
        const expectedShock = (w * 70).toFixed(1);
        if (!t2.rows[ri][1].includes(`-${expectedShock}%`)) {
          fail('15', g.slug, 'MATH', `${lang} portfolio shock row ${ri} ${t2.rows[ri][1]} !== -${expectedShock}%`);
        }
      });
    }
  }

  summaryRows.push(`#${g.id} ${g.slug}: koChars=${koChars}, sim=${g.simulator?.id || 'none'}, sections=${ko.sections.length}`);
}

console.log('=== SatsPulse 15 Guides Deep Content, Arithmetic & Visual Audit ===');
for (const r of summaryRows) console.log('  ' + r);
console.log('');
console.log(`Errors: ${errors.length}`);
for (const e of errors) console.log('  ' + e);
console.log(`Mismatches: ${mismatches.length}`);
for (const m of mismatches) console.log('  ' + m);

if (errors.length > 0 || mismatches.length > 0) {
  process.exit(1);
}
console.log('\nAUDIT_GUIDES_DEEP_OK');
