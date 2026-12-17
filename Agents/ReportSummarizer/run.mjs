#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { collectFailures, guessSpecFromFailureName } from '../_shared/failures.js';
import {
  playwrightReportDir,
  writeOut,
  rel,
} from '../_shared/paths.js';

const { failures, note } = collectFailures();

const areaOf = (name) => {
  const specs = guessSpecFromFailureName(name) || [];
  const fromSpec = specs[0]?.split('/')[1];
  if (fromSpec) return fromSpec;
  const m = name.match(/^([A-Za-z]+)/);
  return m ? m[1] : 'Unknown';
};

const byArea = {};
for (const failure of failures) {
  const area = areaOf(failure.name);
  byArea[area] = byArea[area] || [];
  byArea[area].push(failure);
}

const hasHtmlReport = fs.existsSync(path.join(playwrightReportDir, 'index.html'));

const lines = [
  '# Report summary',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  '## Result snapshot',
  '',
  `- Failure artifact folders: **${failures.length}**`,
  `- HTML report present: ${hasHtmlReport ? 'yes (`npm run report`)' : 'no'}`,
  note ? `- Note: ${note}` : '',
  '',
  '## Failures by area',
  '',
];

if (!failures.length) {
  lines.push('_No failure artifacts found. If tests just passed, you are green._');
} else {
  for (const [area, items] of Object.entries(byArea).sort()) {
    lines.push(`### ${area} (${items.length})`);
    for (const item of items) {
      lines.push(`- \`${item.name}\``);
      if (item.screenshots[0]) lines.push(`  - screenshot: \`${item.screenshots[0]}\``);
    }
    lines.push('');
  }
}

lines.push('## Suggested re-runs');
lines.push('');
if (!failures.length) {
  lines.push('- `npm test`');
} else {
  const areas = [...new Set(Object.keys(byArea))];
  for (const area of areas) {
    lines.push(`- \`npx playwright test tests/${area}\``);
  }
}

lines.push('');
lines.push('## Next step');
lines.push('');
lines.push('Paste this into a PR comment, or ask Cursor to polish it with `Agents/ReportSummarizer/prompt.md`.');
lines.push('');

const outPath = writeOut('report-summary.md', `${lines.filter(Boolean).join('\n')}\n`);
console.log(`Wrote ${rel(outPath)}`);
console.log(`Failure folders: ${failures.length}`);