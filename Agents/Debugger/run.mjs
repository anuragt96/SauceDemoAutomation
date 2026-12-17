#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectFailures, guessSpecFromFailureName } from '../_shared/failures.js';
import { writeOut, rel } from '../_shared/paths.js';

const agentDir = path.dirname(fileURLToPath(import.meta.url));
const prompt = fs.readFileSync(path.join(agentDir, 'prompt.md'), 'utf8');

const { failures, note } = collectFailures();

if (!failures.length) {
  console.log(note || 'Nothing to debug.');
  process.exit(0);
}

const lines = [
  '# Debugger brief',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  '## Agent instructions',
  '',
  prompt.trim(),
  '',
  `## Failures found (${failures.length})`,
  '',
];

for (const failure of failures) {
  const specs = guessSpecFromFailureName(failure.name) || [];
  lines.push(`### ${failure.name}`);
  lines.push(`- Folder: \`${failure.folder}\``);
  if (failure.errorContextPath) lines.push(`- Error context: \`${failure.errorContextPath}\``);
  for (const shot of failure.screenshots) lines.push(`- Screenshot: \`${shot}\``);
  if (specs.length) lines.push(`- Likely specs: ${specs.map((s) => `\`${s}\``).join(', ')}`);
  lines.push('');
  if (failure.errorText) {
    lines.push('```');
    lines.push(failure.errorText.trim());
    lines.push('```');
    lines.push('');
  }
}

lines.push('## Next step for Cursor');
lines.push('');
lines.push('Open this brief in chat and ask: "Debug these failures using Agents/Debugger/prompt.md".');
lines.push('');

const outPath = writeOut('debugger-brief.md', `${lines.join('\n')}\n`);
console.log(`Wrote ${rel(outPath)}`);
console.log(`Failures: ${failures.length}`);
for (const failure of failures) {
  console.log(` - ${failure.name}`);
}