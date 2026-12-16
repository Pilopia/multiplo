import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyIdentityFailure, safeIdentityLog } from '../js/auth-error.js';
import { identityErrorMessage } from '../js/auth-feedback.js';
import { createAuthSession } from '../js/auth-session.js';
import { createContextController } from '../js/auth-context.js';

function memoryStorage() {
  const data = new Map();
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: (key) => data.delete(key) };
}

test('Request #155 clasifica solo estados allowlisted y nunca el cuerpo técnico', () => {
  const cases = [
    [401, 'session-unavailable'], [403, 'session-unavailable'], [423, 'service-unavailable'],
    [429, 'rate-limited'], [404, 'undetermined'], [418, 'undetermined'],
    [0, 'connection'], [undefined, 'connection']
  ];
  for (const [status, category] of cases) {
    const error = Object.assign(new Error('token=secret csrf=hidden https://internal.invalid code=SECRET'), { status });
    assert.equal(classifyIdentityFailure(error), category);
    const message = identityErrorMessage(error);
    assert.match(message, /Puedes jugar gratis|progreso local/);
    assert.doesNotMatch(message, /secret|hidden|internal|SECRET|token|csrf|https?:\/\//i);
  }
  assert.match(identityErrorMessage({ status: 404 }), /no se pudo determinar la causa/);
  assert.match(identityErrorMessage({ status: 423 }), /servicio.*adultos.*disponible/i);
});

test('Request #155 logs allowlisted category and no secrets or status codes', () => {
  const entries = [];
  safeIdentityLog((...args) => entries.push(args), Object.assign(new Error('credential=super-secret'), { status: 404 }));
  assert.deepEqual(entries, [['identity-failure', { category: 'undetermined' }]]);
  assert.doesNotMatch(JSON.stringify(entries), /super-secret|404|credential/i);
});

test('Request #155 fallo 423 o red caída conserva invitado y sus claves locales', async () => {
  const storage = memoryStorage();
  const context = createContextController({ storage });
  const api = {
    childLogin: async () => { throw Object.assign(new Error('transport secret'), { status: 423 }); },
    isTrustedAuthorizationUrl: () => true
  };
  const session = createAuthSession({ api, storage, context });
  await assert.rejects(() => session.childLogin('luna', '12345678'), { status: 423 });
  assert.equal(context.get().kind, 'guest');
  assert.equal(context.get().profileId, null);
  assert.equal(session.getMemory().accessToken, null);
  assert.equal(storage.getItem('multiplo_progression_v1'), null);
  assert.equal(storage.getItem('multiplo_auth_state'), null);
});

test('Request #155 no inicia flujo adulto con una respuesta desconocida', async () => {
  const api = {
    startGoogle: async () => { throw Object.assign(new Error('body token=secret'), { status: 404 }); },
    isTrustedAuthorizationUrl: () => true
  };
  const session = createAuthSession({ api, storage: memoryStorage(), context: createContextController() });
  await assert.rejects(() => session.startGoogle(), { status: 404 });
  assert.equal(session.getMarker(), null);
  assert.equal(session.context.get().kind, 'guest');
});
