import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { identityErrorMessage, recoveryErrorMessage } from '../js/auth-feedback.js';

const root = process.cwd();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');

test('Request #151: Inicio separa acción infantil y entrada adulta', () => {
  assert.match(html, /id="btn-start-game"[^>]*class="[^"]*btn-primary/);
  assert.match(html, /id="btn-save-progress"[^>]*aria-controls="identity-surface"/);
  assert.match(html, /id="identity-surface"[^>]*class="[^"]*adult-surface/);
  assert.match(html, /id="btn-adult-back"[^>]*>Volver a Inicio</);
  assert.match(app, /surface\.hidden = false/);
  assert.match(app, /save\.setAttribute\('aria-expanded', 'true'\)/);
  assert.match(app, /save\.focus\(\)/);
});

test('Request #151: contrato de familias y degradación de identidad permanecen intactos', () => {
  assert.match(html, /id="families-link" href="https:\/\/pilopia\.com\/familias\/"/);
  for (const [status, pattern] of [[401, /sesión/], [403, /autorizado/], [423, /indisponible/], [429, /Espera/]]) {
    assert.match(identityErrorMessage({ status }), pattern, `estado ${status}`);
  }
  assert.match(identityErrorMessage(new TypeError('Failed to fetch')), /conexión/);
  assert.match(recoveryErrorMessage({ status: 423 }), /bloqueada/);
  assert.match(recoveryErrorMessage({ status: 429 }), /Demasiados/);
});
