import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  REQUIRED_VIEWPORTS,
  STAGING_API_ORIGIN,
  classifyNetworkRequest,
  evaluateAccessibleControl,
  evaluateViewportOverflow,
  formatNoAptoDiagnostic,
  validateH02PackageScripts
} from './request-162-h02-helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

test('Request #162 H02: package.json registra scripts H02 e integra test:unit, test:e2e y test:e2e:staging', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const result = validateH02PackageScripts(pkg);
  assert.equal(result.ok, true, result.errors.join('; '));
});

test('Request #162 H02 (negativa): contrato de package.json falla si falta un script o flag requerido', () => {
  const invalidPkg = {
    scripts: {
      'test:req162:unit': 'node --test tests/request-162-h02.test.js',
      'test:req162:e2e': 'node --test tests/request-162-h02-e2e.test.js',
      'test:unit': 'node --test',
      'test:e2e': 'node --test',
      'test:e2e:staging': 'node --test'
    }
  };
  const result = validateH02PackageScripts(invalidPkg);
  assert.equal(result.ok, false);
  assert.ok(result.errors.length >= 4);
});

test('Request #162 H02: aislamiento de red separa pre-PR1 local y MULTIPLO_STAGING_URL', () => {
  const localBase = 'http://127.0.0.1:41234';
  assert.equal(classifyNetworkRequest(`${localBase}/js/app.js`, { mode: 'local', baseUrl: localBase }).allowed, true);
  assert.equal(classifyNetworkRequest('data:image/svg+xml;utf8,<svg></svg>', { mode: 'local', baseUrl: localBase }).allowed, true);

  const fontLocal = classifyNetworkRequest('https://fonts.googleapis.com/css2?family=Nunito', { mode: 'local', baseUrl: localBase });
  assert.equal(fontLocal.abort, true);
  assert.equal(fontLocal.forbidden, false);

  for (const forbidden of [
    'http://192.168.0.194:8101/',
    'http://192.168.0.194:8104/auth/me',
    'https://pilopia.com/multiplo/',
    'https://silverberdi.github.io/multiplo/',
    'https://api.pilopia.com/health'
  ]) {
    const res = classifyNetworkRequest(forbidden, { mode: 'local', baseUrl: localBase });
    assert.equal(res.allowed, false);
    assert.equal(res.forbidden, true, `Debe prohibir ${forbidden} en modo local`);
  }

  const stagingBase = 'http://192.168.0.194:8101';
  assert.equal(classifyNetworkRequest(`${stagingBase}/index.html`, { mode: 'staging', baseUrl: stagingBase }).allowed, true);
  assert.equal(classifyNetworkRequest(`${STAGING_API_ORIGIN}/v1/auth/me`, { mode: 'staging', baseUrl: stagingBase }).allowed, true);

  for (const forbidden of [
    'http://localhost:8080/',
    'http://127.0.0.1:3000/',
    'https://pilopia.com/multiplo/',
    'https://api.pilopia.com/v1/progress'
  ]) {
    const res = classifyNetworkRequest(forbidden, { mode: 'staging', baseUrl: stagingBase });
    assert.equal(res.allowed, false);
    assert.equal(res.forbidden, true, `Debe prohibir ${forbidden} en modo staging`);
  }
});

test('Request #162 H02: reglas de overflow y controles en 360x800, 768x1024 y 1280x800 (positiva y negativa)', () => {
  assert.deepEqual(
    REQUIRED_VIEWPORTS.map((v) => `${v.width}x${v.height}`),
    ['360x800', '768x1024', '1280x800']
  );

  const ok = evaluateViewportOverflow({
    scrollWidth: 360,
    clientWidth: 360,
    innerWidth: 360,
    viewportName: 'mobile',
    controls: [{ selector: '#btn-adventure-next', label: 'Continuar', visible: true, left: 16, right: 344 }]
  });
  assert.equal(ok.ok, true);

  const overflow = evaluateViewportOverflow({
    scrollWidth: 412,
    clientWidth: 360,
    innerWidth: 360,
    viewportName: 'mobile',
    controls: []
  });
  assert.equal(overflow.ok, false);
  assert.match(overflow.diagnostic, /NO APTO/);
  assert.match(overflow.diagnostic, /desbordamiento horizontal/);

  const clipped = evaluateViewportOverflow({
    scrollWidth: 360,
    clientWidth: 360,
    innerWidth: 360,
    viewportName: 'mobile',
    controls: [{ selector: '#btn-adventure-next', label: 'Continuar', visible: true, left: 16, right: 390 }]
  });
  assert.equal(clipped.ok, false);
  assert.match(clipped.diagnostic, /NO APTO/);
});

test('Request #162 H02: reglas de foco observable y nombre accesible (positiva y negativa)', () => {
  const valid = evaluateAccessibleControl({
    selector: '#btn-adventure-next',
    textContent: 'Continuar',
    isFocused: true,
    hasVisibleFocus: true
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.accessibleName, 'Continuar');

  const noName = evaluateAccessibleControl({
    selector: '#anon-btn',
    textContent: '   ',
    ariaLabel: '',
    isFocused: true,
    hasVisibleFocus: true
  });
  assert.equal(noName.ok, false);
  assert.match(noName.diagnostic, /NO APTO/);

  const noFocus = evaluateAccessibleControl({
    selector: '#btn-adventure-next',
    textContent: 'Continuar',
    isFocused: true,
    hasVisibleFocus: false
  });
  assert.equal(noFocus.ok, false);
  assert.match(noFocus.diagnostic, /NO APTO/);

  const formatted = formatNoAptoDiagnostic({
    reason: 'foco perdido tras recarga',
    viewport: '360x800',
    phase: 'entrenamiento',
    screenshotPath: '/tmp/fail.png',
    sha256: 'abc123'
  });
  assert.match(formatted, /^NO APTO:/);
  assert.match(formatted, /sha256=abc123/);
});

test('Request #162 H02: ningun archivo bajo .github/workflows/ fue modificado', () => {
  const res = spawnSync(
    'git',
    ['status', '--porcelain', '--', '.github/workflows/'],
    { cwd: ROOT_DIR, encoding: 'utf8' }
  );
  assert.equal(res.status, 0);
  assert.equal((res.stdout || '').trim(), '');
});
