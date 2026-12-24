import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const assetDirectory = 'dist/assets';
const budgets = {
  '.js': 100 * 1024,
  '.css': 20 * 1024,
};

function collectFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? collectFiles(path) : [path];
  });
}

if (!statSync('dist', { throwIfNoEntry: false })?.isDirectory()) {
  console.error('Production build output not found. Run npm run build first.');
  process.exit(1);
}

const totals = new Map(Object.keys(budgets).map((extension) => [extension, 0]));
for (const file of collectFiles(assetDirectory)) {
  const extension = Object.keys(budgets).find((item) => file.endsWith(item));
  if (!extension) continue;

  const compressedBytes = gzipSync(readFileSync(file), { level: 9 }).byteLength;
  totals.set(extension, totals.get(extension) + compressedBytes);
}

let failed = false;
for (const [extension, budget] of Object.entries(budgets)) {
  const actual = totals.get(extension);
  const label = extension === '.js' ? 'JavaScript' : 'CSS';
  console.log(`${label}: ${(actual / 1024).toFixed(2)} KiB gzip (budget: ${(budget / 1024).toFixed(0)} KiB)`);
  if (actual > budget) {
    console.error(`${label} bundle exceeds its compressed size budget.`);
    failed = true;
  }
}

if (failed) process.exit(1);
