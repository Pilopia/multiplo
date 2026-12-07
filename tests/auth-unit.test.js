import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthApi, isTrustedAuthorizationUrl, normalizeProfiles, recoveryPasswordIsValid } from '../js/auth-api.js';
import { AUTH_MARKER_KEY, createContextController, profileKeys } from '../js/auth-context.js';
import { createAuthSession } from '../js/auth-session.js';
import { identityErrorMessage } from '../js/auth-feedback.js';

const id = '123e4567-e89b-12d3-a456-426614174000';
function memoryStorage() { const data = new Map(); return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k), keys: () => [...data.keys()] }; }

test('auth API compone contrato, credenciales, bearer y CSRF con transporte inyectable', async () => {
  const calls = [];
  const api = createAuthApi({ baseUrl: 'http://mock.local', transport: async (url, options) => { calls.push({ url, options }); return { ok: true, status: 200, json: async () => ({ authorizationUrl: 'https://accounts.google.com/o/oauth2', state: 'server-state' }) }; } });
  await api.startGoogle(); await api.profiles('access'); await api.refresh('csrf');
  assert.equal(calls[0].options.credentials, 'include'); assert.deepEqual(JSON.parse(calls[0].options.body), { redirectUri: 'https://pilopia.com/multiplo/' });
  assert.equal(calls[1].options.headers.Authorization, 'Bearer access'); assert.equal(calls[2].options.headers['X-CSRF-Token'], 'csrf');
});

test('contextos validan UUID y mantienen namespaces separados', () => {
  assert.deepEqual(profileKeys(id), { progression: `multiplo_profile_${id}_progression_v1`, failed: `multiplo_profile_${id}_failed_operations`, history: `multiplo_profile_${id}_learning_history_v1` });
  assert.throws(() => profileKeys('not-a-uuid'), /UUID/);
  const controller = createContextController(); const next = controller.change({ profileId: id }); assert.equal(next.keys.progression.includes(id), true); assert.notEqual(next.keys.progression, 'multiplo_progression_v1'); assert.equal(controller.isCurrent(next.generation), true);
});

test('session callback exige marcador, limpia URL y no guarda secretos', async () => {
  const sessionStorage = memoryStorage(); const calls = [];
  const api = { callbackGoogle: async (...args) => { calls.push(args); return { accessToken: 'memory-only', profileId: id, expiresIn: 60 }; }, isTrustedAuthorizationUrl: () => true };
  const session = createAuthSession({ api, storage: sessionStorage });
  const history = { replaceState: (_a, _b, value) => { assert.equal(value, '/multiplo/'); } };
  const resultWithoutMarker = await session.callbackFromLocation({ href: 'https://pilopia.com/multiplo/?code=secret&state=secret', pathname: '/multiplo/' }, history);
  assert.equal(resultWithoutMarker.ok, false); assert.equal(calls.length, 0);
  sessionStorage.setItem(AUTH_MARKER_KEY, 'flujo-iniciado');
  const result = await session.callbackFromLocation({ href: 'https://pilopia.com/multiplo/?code=secret&state=secret', pathname: '/multiplo/' }, history);
  assert.equal(result.ok, true); assert.equal(calls.length, 1); assert.equal(sessionStorage.getItem('accessToken'), null); assert.equal(sessionStorage.getItem(AUTH_MARKER_KEY), 'sesion-activa');
  assert.equal(session.context.get().profileId, null, 'OAuth adulto no selecciona un perfil infantil automáticamente');
});

test('refresh se coordina, recovery acepta 204 y perfiles ignora campos extra', async () => {
  let refreshCalls = 0; const sessionStorage = memoryStorage(); sessionStorage.setItem(AUTH_MARKER_KEY, 'sesion-activa');
  const api = { csrf: async () => ({ csrfToken: 'csrf' }), refresh: async () => { refreshCalls += 1; await new Promise((r) => setTimeout(r, 5)); return { accessToken: 'token', profileId: id }; }, isTrustedAuthorizationUrl: () => true };
  const session = createAuthSession({ api, storage: sessionStorage }); const [a, b] = await Promise.all([session.refresh(), session.refresh()]); assert.equal(refreshCalls, 1); assert.equal(a.profileId, id); assert.equal(b.profileId, id);
  assert.equal(recoveryPasswordIsValid('12345678'), true); assert.equal(recoveryPasswordIsValid('        '), true); assert.equal(recoveryPasswordIsValid('short'), false); assert.equal(isTrustedAuthorizationUrl('http://accounts.google.com/x'), false); assert.equal(normalizeProfiles({ profiles: [{ id, identifier: 'Luna', createdAt: '2026-01-01', email: 'ignored' }] })[0].email, undefined);
});

test('los errores de identidad tienen mensajes observables y no sugieren reintentos agresivos', () => {
  assert.match(identityErrorMessage({ status: 423 }), /indisponible/);
  assert.match(identityErrorMessage({ status: 401 }), /sesión/);
  assert.match(identityErrorMessage({ status: 403 }), /autorizado/);
  assert.match(identityErrorMessage({ status: 429 }), /Espera/);
  assert.match(identityErrorMessage(new TypeError('Failed to fetch')), /conexión/);
});
