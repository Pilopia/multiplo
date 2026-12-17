import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const REQUIRED_UNIT_SUITES = [
  'tests/request-81-persistence-privacy.test.js',
  'tests/request-82-qa.test.js',
  'tests/request-83-qa.test.js',
  'tests/request-84-qa.test.js',
  'tests/request-85-qa.test.js',
  'tests/request-86-qa.test.js',
  'tests/request-161-h01-qa-local.test.js',
];

const REQUIRED_E2E_SUITES = [
  'tests/request-81-persistence-privacy-e2e.test.js',
  'tests/request-82-qa-e2e.test.js',
  'tests/request-83-qa-e2e.test.js',
  'tests/request-84-qa-e2e.test.js',
  'tests/request-85-qa-e2e.test.js',
  'tests/request-86-qa-e2e.test.js',
];

function tokenizeScript(script) {
  return String(script || '').trim().split(/\s+/).filter(Boolean);
}

test('package.json test:unit incluye #81, #82-#86 y request-161', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const unitTokens = tokenizeScript(pkg.scripts['test:unit']);

  assert.equal(unitTokens[0], 'node');
  assert.ok(unitTokens.includes('--test'), 'test:unit debe invocar node --test');

  for (const file of REQUIRED_UNIT_SUITES) {
    assert.ok(fs.existsSync(path.join(ROOT_DIR, file)), `Debe existir ${file}`);
    assert.ok(unitTokens.includes(file), `test:unit debe incluir ${file}`);
  }
});

test('package.json test:e2e incluye #81 y #82-#86 con --test-concurrency=1', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const e2eTokens = tokenizeScript(pkg.scripts['test:e2e']);

  assert.equal(e2eTokens[0], 'node');
  assert.ok(e2eTokens.includes('--test'), 'test:e2e debe invocar node --test');
  assert.ok(
    e2eTokens.includes('--test-concurrency=1'),
    'test:e2e debe mantener --test-concurrency=1'
  );

  for (const file of REQUIRED_E2E_SUITES) {
    assert.ok(fs.existsSync(path.join(ROOT_DIR, file)), `Debe existir ${file}`);
    assert.ok(e2eTokens.includes(file), `test:e2e debe incluir ${file}`);
  }
});

test('node --test propaga codigo de salida distinto de cero y reporta archivos en el log', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `req161-qa-local-${process.pid}-`));
  try {
    const passFile = path.join(tempDir, 'pass-sample.test.mjs');
    const failFile = path.join(tempDir, 'fail-sample.test.mjs');

    fs.writeFileSync(
      passFile,
      "import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('ok', () => assert.equal(1, 1));\n"
    );
    fs.writeFileSync(
      failFile,
      "import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('fail', () => assert.equal(1, 2));\n"
    );

    const childEnv = { ...process.env };
    delete childEnv.NODE_TEST_CONTEXT;

    const res = spawnSync(process.execPath, ['--test', passFile, failFile], {
      cwd: ROOT_DIR,
      env: childEnv,
      encoding: 'utf8',
    });

    assert.notEqual(res.status, 0, 'Un fallo en un archivo incluido debe propagar exit code != 0');
    const output = `${res.stdout || ''}\n${res.stderr || ''}`;
    assert.match(output, /ok \d+ - ok/);
    assert.match(output, /fail-sample\.test\.mjs/);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('docs/QUALITY_AND_VALIDATION.md separa pruebas sinteticas con fixtures de aceptacion real', () => {
  const content = fs.readFileSync(path.join(ROOT_DIR, 'docs/QUALITY_AND_VALIDATION.md'), 'utf8');
  const lower = content.toLowerCase();

  assert.match(lower, /#81/);
  assert.match(lower, /#82[–-]#86/);
  assert.match(lower, /test:unit/);
  assert.match(lower, /test:e2e/);
  assert.match(lower, /pruebas sint[eé]ticas/);
  assert.match(lower, /fixtures/);
  assert.match(lower, /voz real/);
  assert.match(lower, /tres recorridos reales/);
  assert.match(lower, /fixture en verde/);
  assert.match(lower, /no emite dictamen|no equivale a emitir un dictamen|no constituye emisi[oó]n de dictamen/);
});

test('docs/TRACEABILITY.md documenta Request #161 (H-QA-02, H-QA-03) y separacion sintetico/real', () => {
  const content = fs.readFileSync(path.join(ROOT_DIR, 'docs/TRACEABILITY.md'), 'utf8');
  const lower = content.toLowerCase();

  assert.match(content, /Request #161/);
  assert.match(content, /H-QA-02/);
  assert.match(content, /H-QA-03/);
  assert.match(lower, /npm run test:unit/);
  assert.match(lower, /npm run test:e2e/);
  assert.match(lower, /#81/);
  assert.match(lower, /#84[–-]#86/);
  assert.match(lower, /sint[eé]tic[ao]/);
  assert.match(lower, /fixtures/);
  assert.match(lower, /voz real/);
  assert.match(lower, /tres recorridos reales/);
  assert.match(lower, /no emite dictamen|no equivale a emitir un dictamen|no constituye emisi[oó]n de dictamen/);
});

test('ningun archivo bajo .github/workflows/ fue modificado', () => {
  const res = spawnSync(
    'git',
    ['status', '--porcelain', '--', '.github/workflows/'],
    { cwd: ROOT_DIR, encoding: 'utf8' }
  );
  assert.equal(res.status, 0, 'git status debe ejecutarse correctamente');
  assert.equal(
    (res.stdout || '').trim(),
    '',
    'No deben existir cambios en .github/workflows/'
  );
});
