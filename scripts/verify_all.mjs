#!/usr/bin/env node
/**
 * SatsPulse Master Verification Runner (`scripts/verify_all.mjs`)
 *
 * Runs all 8 static audit & ticket verification suites sequentially,
 * prints a structured PASS/FAIL + elapsed duration summary table,
 * exits 1 if any suite fails, and prints `VERIFY_ALL_OK` on 8/8 ALL PASS.
 */

import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

const SUITES = [
  { id: '1', name: 'audit_guides_facts.mjs', file: 'scripts/audit_guides_facts.mjs' },
  { id: '2', name: 'audit_guides_deep.mjs', file: 'scripts/audit_guides_deep.mjs' },
  { id: '3', name: 'verify_ticket_5a.mjs', file: 'scripts/verify_ticket_5a.mjs' },
  { id: '4', name: 'verify_ticket_5b.mjs', file: 'scripts/verify_ticket_5b.mjs' },
  { id: '5', name: 'verify_ticket_5c_full_qa.mjs', file: 'scripts/verify_ticket_5c_full_qa.mjs' },
  { id: '6', name: 'verify_ticket_6b.mjs', file: 'scripts/verify_ticket_6b.mjs' },
  { id: '7', name: 'verify_ticket_7a.mjs', file: 'scripts/verify_ticket_7a.mjs' },
  { id: '8', name: 'verify_ticket_6ac.mjs', file: 'scripts/verify_ticket_6ac.mjs' },
];

const results = [];
const totalStart = Date.now();

console.log('========================================================================');
console.log(` SatsPulse Master Verification Runner (${SUITES.length} Suites)`);
console.log('========================================================================');

for (const suite of SUITES) {
  const t0 = Date.now();
  const res = spawnSync(process.execPath, [path.join(ROOT, suite.file)], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const elapsedMs = Date.now() - t0;
  const ok = res.status === 0;
  const combined = `${res.stdout || ''}\n${res.stderr || ''}`.trim();
  const lines = combined.split('\n').map((l) => l.trim()).filter(Boolean);
  const tail = lines[lines.length - 1] || (ok ? 'OK' : `exit ${res.status}`);

  results.push({
    ...suite,
    ok,
    elapsedMs,
    tail,
    output: combined,
  });

  const statusTag = ok ? 'PASS' : 'FAIL';
  console.log(`[${suite.id}/${SUITES.length}] [${statusTag}] ${suite.name.padEnd(30)} ${String(elapsedMs).padStart(5)} ms  | ${tail}`);
  if (!ok) {
    console.error(`\n--- Failure output for ${suite.file} ---`);
    console.error(combined);
    console.error('----------------------------------------\n');
  }
}

const totalMs = Date.now() - totalStart;
const passed = results.filter((r) => r.ok).length;
const failed = results.length - passed;

console.log('\n========================================================================');
console.log(' Summary Table');
console.log('========================================================================');
console.log(' # | Status | Script                         | Time     | Result');
console.log('---+--------+--------------------------------+----------+-----------------------------');
for (const r of results) {
  const st = r.ok ? 'PASS  ' : 'FAIL  ';
  const dur = `${(r.elapsedMs / 1000).toFixed(2)}s`.padStart(8);
  const note = r.tail.length > 48 ? `${r.tail.slice(0, 45)}...` : r.tail;
  console.log(` ${r.id} | ${st} | ${r.name.padEnd(30)} | ${dur} | ${note}`);
}
console.log('========================================================================');
console.log(` Total: ${passed}/${results.length} PASS, ${failed} FAIL (${(totalMs / 1000).toFixed(2)}s)`);

if (failed > 0) {
  console.error('[verify_all] FAILED — One or more verification suites failed.');
  process.exit(1);
}

console.log('VERIFY_ALL_OK');
