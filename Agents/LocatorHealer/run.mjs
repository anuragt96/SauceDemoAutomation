#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pagesDir, writeOut, rel } from '../_shared/paths.js';

const walk = (dir, files = []) => {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (full.endsWith('.js')) files.push(full);
  }
  return files;
};

const findings = [];

const rules = [
  {
    id: 'css-class-locator',
    severity: 'medium',
    re: /page\.locator\(\s*['"`]\.[^'"`]+['"`]\s*\)/g,
    message: 'CSS class locator — prefer getByTestId when data-test exists',
  },
  {
    id: 'id-selector',
    severity: 'medium',
    re: /page\.locator\(\s*['"`]#[^'"`]+['"`]\s*\)/g,
    message: 'ID selector — prefer getByTestId / role when possible',
  },
  {
    id: 'xpath',
    severity: 'high',
    re: /page\.locator\(\s*['"`]\/\/[^'"`]+['"`]\s*\)|xpath=/g,
    message: 'XPath locator detected — avoid unless unavoidable',
  },
  {
    id: 'nth-chaining',
    severity: 'low',
    re: /\.nth\(\d+\)/g,
    message: 'nth() index coupling — prefer filter({ hasText }) / test id',
  },
  {
    id: 'text-only-click',
    severity: 'low',
    re: /getByText\(\s*['"`][^'"`]+['"`]\s*\)\.click/g,
    message: 'Click via getByText — prefer role or test id for actions',
  },
];

for (const file of walk(pagesDir)) {
  const src = fs.readFileSync(file, 'utf8');
  const relative = rel(file);
  for (const rule of rules) {
    const matches = src.match(rule.re) || [];
    if (!matches.length) continue;
    findings.push({
      id: rule.id,
      severity: rule.severity,
      file: relative,
      message: rule.message,
      samples: [...new Set(matches)].slice(0, 5),
      count: matches.length,
    });
  }
}

const lines = [
  '# Locator audit',
  '',
  `Generated: ${new Date().toISOString()}`,
  `Page files scanned: ${walk(pagesDir).length}`,
  `Findings: ${findings.length}`,
  '',
  '## Findings',
  '',
];

if (!findings.length) {
  lines.push('_No brittle locator patterns matched._');
} else {
  for (const f of findings) {
    lines.push(`### [${f.severity}] ${f.id} (${f.count}x)`);
    lines.push(`- File: \`${f.file}\``);
    lines.push(`- ${f.message}`);
    for (const sample of f.samples) lines.push(`  - \`${sample}\``);
    lines.push('');
  }
}

lines.push('## Next step');
lines.push('');
lines.push('Ask Cursor to heal locators using `Agents/LocatorHealer/prompt.md`.');
lines.push('');

const outPath = writeOut('locator-audit.md', `${lines.join('\n')}\n`);
console.log(`Wrote ${rel(outPath)}`);
console.log(`Findings: ${findings.length}`);