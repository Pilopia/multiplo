import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthApi, isTrustedAuthorizationUrl, normalizeProfiles, recoveryPasswordIsValid } from '../js/auth-api.js';
import { AUTH_MARKER_KEY, createContextController, createContextStorage, profileKeys } from '../js/auth-context.js';
import { createAuthSession } from '../js/auth-session.js';
import { identityErrorMessage, recoveryErrorMessage } from '../js/auth-feedback.js';
import { navigateToAuthorization } from '../js/auth-navigation.js';
import { loadProgressionState, saveProgressionState } from '../js/progression.js';
import { createLearningHistoryStore } from '../js/learning-history.js';

const id = '123e4567-e89b-12d3-a456-426614174000';
function memoryStorage() { const data = new Map(); return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k), keys: () => [...data.keys()] }; }

test('auth API compone contrato, credenciales, bearer y CSRF con transporte inyectable', async () => {
  const calls = [];
  const api = createAuthApi({ baseUrl: 'http://mock.local', transport: async (url, options) => { calls.push({ url, options }); return { ok: true, status: 200, json: async () => ({ authorizationUrl: 'https://accounts.google.com/o/oauth2', state: 'server-state' }) }; } });
  await api.startGoogle(); await api.profiles('access'); await api.refresh('csrf');
  assert.equal(calls[0].options.credentials, 'include'); assert.deepEqual(JSON.parse(calls[0].options.body), { redirectUri: 'https://pilopia.com/multiplo/' });
  assert.equal(calls[1].options.headers.Authorization, 'Bearer access'); assert.equal(calls[2].options.headers['X-CSRF-Token'], 'csrf');
});

test('OAuth navega en producción y conserva el hook inyectable de pruebas', () => {
  const productionCalls = [];
  navigateToAuthorization({ location: { assign: (url) => productionCalls.push(url) } }, 'https://accounts.google.com/o/oauth2');
  assert.deepEqual(productionCalls, ['https://accounts.google.com/o/oauth2']);

  const testCalls = [];
  navigateToAuthorization({
    location: { assign: () => assert.fail('el hook debe sustituir la navegación en pruebas') },
    __MULTIPLO_NAVIGATE_AUTH__: (url) => testCalls.push(url)
  }, 'https://accounts.google.com/o/oauth2');
  assert.deepEqual(testCalls, ['https://accounts.google.com/o/oauth2']);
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

test('la persistencia cambia de namespace con el perfil sin tocar claves invitadas', () => {
  const backing = memoryStorage();
  const controller = createContextController();
  const storage = createContextStorage(backing, controller);
  saveProgressionState({ highestUnlockedLevel: 2, soundEnabled: true }, storage);
  assert.ok(backing.getItem('multiplo_progression_v1'));
  controller.change({ profileId: id });
  saveProgressionState({ highestUnlockedLevel: 4, soundEnabled: true }, storage);
  const profileState = loadProgressionState(storage).state;
  assert.equal(profileState.highestUnlockedLevel, 4);
  assert.equal(backing.getItem(`multiplo_profile_${id}_progression_v1`) !== null, true);
  assert.equal(backing.getItem('multiplo_progression_v1') !== null, true);
  const history = createLearningHistoryStore({ storage });
  history.startRound(2);
  assert.ok(backing.getItem(`multiplo_profile_${id}_learning_history_v1`));
  assert.equal(backing.getItem('multiplo_learning_history_v1'), null);
});

test('las respuestas tardías no mutan el contexto después de un cambio', async () => {
  const sessionStorage = memoryStorage();
  let resolveLogin;
  const context = createContextController();
  const api = {
    childLogin: (_username, _password, options) => new Promise((resolve) => {
      resolveLogin = () => resolve({ profileId: id, accessToken: 'late' });
      options.signal.addEventListener('abort', () => {});
    }),
    isTrustedAuthorizationUrl: () => true
  };
  const session = createAuthSession({ api, storage: sessionStorage, context });
  const pending = session.childLogin('luna', '12345678');
  context.guest();
  resolveLogin();
  const result = await pending;
  assert.equal(result.reason, 'contexto-obsoleto');
  assert.equal(context.get().profileId, null);
  assert.equal(session.getMemory().accessToken, null);
});

test('refresh adulto no exige profileId, pero un contexto de perfil sí', async () => {
  const sessionStorage = memoryStorage();
  sessionStorage.setItem(AUTH_MARKER_KEY, 'sesion-activa');
  const context = createContextController();
  const api = { csrf: async () => ({ csrfToken: 'csrf' }), refresh: async () => ({ accessToken: 'adult-token' }), isTrustedAuthorizationUrl: () => true };
  const session = createAuthSession({ api, storage: sessionStorage, context });
  assert.equal((await session.restore()).restored, true);
  context.change({ profileId: id });
  assert.equal((await session.refresh()), null);
  assert.equal(context.get().profileId, null);
});

test('logout limpia inmediatamente y conserva cierre local si revoke falla', async () => {
  const sessionStorage = memoryStorage();
  sessionStorage.setItem(AUTH_MARKER_KEY, 'sesion-activa');
  const changes = [];
  const api = {
    csrf: async () => ({ csrfToken: 'csrf' }),
    refresh: async () => ({ accessToken: 'token', csrfToken: 'csrf' }),
    revoke: async () => { throw Object.assign(new Error('network'), { status: 0 }); }
  };
  const session = createAuthSession({ api, storage: sessionStorage, onChange: (change) => changes.push(change) });
  await session.refresh();
  const result = await session.logout();
  assert.deepEqual(result, { confirmed: false, attempted: true });
  assert.equal(session.getMemory().accessToken, null);
  assert.equal(session.getMarker(), 'cierre-local');
  assert.equal(changes.at(-1).status, 'guest');
});

test('recovery diferencia códigos específicos, bloqueo y límite', () => {
  assert.match(recoveryErrorMessage({ code: 'RECOVERY_UNAVAILABLE' }), /token.*disponible/);
  assert.match(recoveryErrorMessage({ code: 'INVALID_PASSWORD' }), /Corrige/);
  assert.match(recoveryErrorMessage({ status: 423 }), /bloqueada/);
  assert.match(recoveryErrorMessage({ status: 429 }), /Demasiados/);
});
