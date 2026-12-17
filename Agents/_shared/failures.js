import fs from 'node:fs';
import path from 'node:path';
import { rel, testResultsDir } from './paths.js';

const walk = (dir, files = []) => {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
};

/**
 * Collect Playwright failure artifacts from test-results/.
 */
export const collectFailures = () => {
  if (!fs.existsSync(testResultsDir)) {
    return { failures: [], note: 'No test-results/ folder. Run npm test first.' };
  }

  const files = walk(testResultsDir);
  const byFolder = new Map();

  for (const file of files) {
    const folder = path.dirname(file);
    if (!byFolder.has(folder)) byFolder.set(folder, []);
    byFolder.get(folder).push(file);
  }

  const failures = [];

  for (const [folder, folderFiles] of byFolder) {
    const hasScreenshot = folderFiles.some((f) => /test-failed.*\.png$/i.test(f));
    const errorContext = folderFiles.find((f) => path.basename(f) === 'error-context.md');
    const isFailureFolder =
      hasScreenshot ||
      errorContext ||
      /failed/i.test(path.basename(folder));

    if (!isFailureFolder) continue;

    const name = path.basename(folder);
    const errorText = errorContext ? fs.readFileSync(errorContext, 'utf8') : '';
    const screenshots = folderFiles
      .filter((f) => /\.png$/i.test(f))
      .map((f) => rel(f));

    failures.push({
      folder: rel(folder),
      name,
      errorContextPath: errorContext ? rel(errorContext) : null,
      errorText: errorText.slice(0, 4000),
      screenshots,
      files: folderFiles.map((f) => rel(f)),
    });
  }

  failures.sort((a, b) => a.name.localeCompare(b.name));
  return { failures, note: failures.length ? null : 'No failure artifacts found in test-results/.' };
};

export const guessSpecFromFailureName = (name) => {
  // e.g. LoginPage-login-Login-...-chromium → tests/LoginPage/login.spec.js
  const match = name.match(/^([A-Za-z]+)-([a-zA-Z]+)/);
  if (!match) return null;
  const [, area, fileBase] = match;
  const candidates = [
    `tests/${area}/${fileBase}.spec.js`,
    `tests/${area.toLowerCase()}/${fileBase}.spec.js`,
  ];
  return candidates;
};