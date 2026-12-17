#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rootDir, writeOut, rel } from '../_shared/paths.js';

const repeats = Number(process.env.FLAKE_REPEATS || process.argv[2] || 3);
const target =
  process.env.FLAKE_TARGET ||
  process.argv[3] ||
  'tests/LoginPage/login.spec.js';

const args = [
  'playwright',
  'test',
  target,
  `--repeat-each=${repeats}`,
  '--workers=1',
  '--reporter=list',
];

console.log(`Running: npx ${args.join(' ')}`);

const result = spawnSync('npx', args, {
  cwd: rootDir,
  encoding: 'utf8',
  shell: true,
  env: process.env,
});

const stdout = result.stdout || '';
const stderr = result.stderr || '';
const combined = `${stdout}\n${stderr}`;

const passed = [...combined.matchAll(/(\d+)\s+passed/gi)].map((m) => Number(m[1]));
const failed = [...combined.matchAll(/(\d+)\s+failed/gi)].map((m) => Number(m[1]));
const lastPassed = passed.at(-1) ?? 0;
const lastFailed = failed.at(-1) ?? 0;
const total = lastPassed + lastFailed;
const passRate = total ? Math.round((lastPassed / total) * 100) : 0;

const report = [
  '# Flakiness report',
  '',
  `Generated: ${new Date().toISOString()}`,
  `Target: \`${target}\``,
  `Repeat-each: ${repeats}`,
  `Workers: 1`,
  '',
  '## Summary',
  '',
  `- Passed (last tally): ${lastPassed}`,
  `- Failed (last tally): ${lastFailed}`,
  `- Approx pass rate: ${passRate}%`,
  `- Process exit code: ${result.status}`,
  '',
  '## Verdict hint',
  '',
  passRate === 100
    ? '- Looks stable in this run window.'
    : passRate === 0
      ? '- Looks solidly failing (not flake) in this window.'
      : '- Mixed results → likely flaky; open Agents/Flakiness handler/prompt.md in Cursor.',
  '',
  '## Raw output (tail)',
  '',
  '```',
  combined.trim().slice(-6000),
  '```',
  '',
].join('\n');

const outPath = writeOut('flakiness-report.md', `${report}\n`);
console.log(`Wrote ${rel(outPath)}`);
console.log(`Pass rate ~${passRate}% (exit ${result.status})`);
process.exit(result.status === 0 ? 0 : 1);