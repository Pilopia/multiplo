import { readdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';

const requested = process.argv.slice(2);
const files = requested.length > 0
  ? requested
  : (await readdir('tests')).filter((file) => file.endsWith('-e2e.test.js') || file.endsWith('-e2e-local.test.js'));

const child = spawn(process.execPath, ['--test', '--test-concurrency=4', ...files], {
  stdio: 'inherit',
  shell: false,
});
child.once('exit', (code, signal) => process.exitCode = signal ? 1 : (code ?? 1));
