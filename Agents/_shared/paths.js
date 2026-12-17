import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const agentsDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const rootDir = path.dirname(agentsDir);
export const agentsRoot = agentsDir;
export const outDir = path.join(agentsDir, 'out');
export const testResultsDir = path.join(rootDir, 'test-results');
export const playwrightReportDir = path.join(rootDir, 'playwright-report');
export const testsDir = path.join(rootDir, 'tests');
export const pagesDir = path.join(rootDir, 'pages');

export const ensureOutDir = () => {
  fs.mkdirSync(outDir, { recursive: true });
  return outDir;
};

export const writeOut = (filename, contents) => {
  ensureOutDir();
  const target = path.join(outDir, filename);
  fs.writeFileSync(target, contents, 'utf8');
  return target;
};

export const rel = (absolutePath) => path.relative(rootDir, absolutePath).replaceAll('\\', '/');