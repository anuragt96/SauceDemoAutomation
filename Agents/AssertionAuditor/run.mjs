#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { testsDir, writeOut, rel } from '../_shared/paths.js';

const walk = (dir, files = []) => {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (full.endsWith('.spec.js')) files.push(full);
  }
  return files;
};

const findings = [];

const rules = [
  {
    id: 'empty-test-body',
    severity: 'high',
    test: (src, file) => {
      const empty = [...src.matchAll(/test\((['"`])(.*?)\1\s*,\s*async\s*\([^)]*\)\s*=>\s*\{\s*\}\s*\)/gs)];
      return empty.map((m) => ({
        message: `Empty test body: ${m[2]}`,
        file,
      }));
    },
  },
  {
    id: 'no-expect-helpers',
    severity: 'medium',
    test: (src, file) => {
      const hasTest = /test\(/.test(src);
      const hasAssert =
        /expect[A-Z]|assert\.hard|assert\.soft|\.toHave|\.toCheck|\.isVisible|\.toBe|\.toEqual|expect\(/.test(
          src,
        );
      if (hasTest && !hasAssert) {
        return [{ message: 'Spec has tests but no obvious assertions', file }];
      }
      return [];
    },
  },
  {
    id: 'raw-expect-in-spec',
    severity: 'low',
    test: (src, file) => {
      if (!/\bexpect\(/.test(src)) return [];
      if (/from '@playwright\/test'/.test(src) && /\bexpect\(/.test(src)) {
        const count = (src.match(/\bexpect\(/g) || []).length;
        if (count > 0 && !/assert\.hard/.test(src) && !/LoginPage|HomePage|CartPage/.test(src)) {
          return [
            {
              message: `Uses raw expect() (${count}x); prefer page-object assert.hard helpers`,
              file,
            },
          ];
        }
      }
      return [];
    },
  },
  {
    id: 'missing-verify-that-prefix',
    severity: 'low',
    test: (src, file) => {
      const titles = [...src.matchAll(/test\(\s*(['"`])([^'"`]+)\1/g)].map((m) => m[2]);
      return titles
        .filter((t) => t && !t.startsWith('Verify that') && t !== 'pending implementation')
        .map((t) => ({
          message: `Title should start with "Verify that": ${t}`,
          file,
        }));
    },
  },
  {
    id: 'skipped-suite',
    severity: 'info',
    test: (src, file) => {
      if (/describe\.skip|test\.skip/.test(src)) {
        return [{ message: 'Contains skipped describe/test', file }];
      }
      return [];
    },
  },
];

for (const file of walk(testsDir)) {
  const src = fs.readFileSync(file, 'utf8');
  const relative = rel(file);
  for (const rule of rules) {
    for (const hit of rule.test(src, relative)) {
      findings.push({ ...hit, id: rule.id, severity: rule.severity });
    }
  }
}

const bySeverity = { high: 0, medium: 0, low: 0, info: 0 };
for (const f of findings) bySeverity[f.severity] = (bySeverity[f.severity] || 0) + 1;

const lines = [
  '# Assertion audit',
  '',
  `Generated: ${new Date().toISOString()}`,
  `Specs scanned: ${walk(testsDir).length}`,
  `Findings: ${findings.length}`,
  '',
  '## Counts',
  '',
  `- high: ${bySeverity.high}`,
  `- medium: ${bySeverity.medium}`,
  `- low: ${bySeverity.low}`,
  `- info: ${bySeverity.info}`,
  '',
  '## Findings',
  '',
];

if (!findings.length) {
  lines.push('_No issues found by static rules._');
} else {
  for (const f of findings) {
    lines.push(`### [${f.severity}] ${f.id}`);
    lines.push(`- File: \`${f.file}\``);
    lines.push(`- ${f.message}`);
    lines.push('');
  }
}

lines.push('## Next step');
lines.push('');
lines.push('Ask Cursor to remediate using `Agents/AssertionAuditor/prompt.md`.');
lines.push('');

const outPath = writeOut('assertion-audit.md', `${lines.join('\n')}\n`);
console.log(`Wrote ${rel(outPath)}`);
console.log(`Findings: ${findings.length}`);