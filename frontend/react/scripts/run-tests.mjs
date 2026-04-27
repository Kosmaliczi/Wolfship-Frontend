import { readdirSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const testsDir = path.join(root, 'tests');
const testFiles = readdirSync(testsDir)
  .filter((file) => file.endsWith('.test.js'))
  .map((file) => path.join('tests', file));

if (testFiles.length === 0) {
  console.error('No test files found in tests/.');
  process.exit(1);
}

const args = ['--test'];
if (process.argv.includes('--coverage')) {
  args.push('--experimental-test-coverage');
}
args.push(...testFiles);

const result = spawnSync(process.execPath, args, {
  cwd: root,
  stdio: 'inherit',
});

process.exit(result.status ?? 1);
