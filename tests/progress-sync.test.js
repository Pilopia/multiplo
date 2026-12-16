import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgressApi, createProgressOutbox, createCheckpointStore, createProgressController, validateEvent, validateImport, validateSummary, migrateHistoryToEvents, MAX_IMPORT_BYTES, MAX_JSON_BYTES, PROGRESS_API_BASE_URL } from '../js/progress-sync.js';
import { createContextController, GUEST_KEYS } from '../js/auth-context.js';

const id = '11111111-1111-4111-8111-111111111111';
const id2 = '22222222-2222-4222-8222-222222222222';
function storage() { const map = new Map(); return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: (key) => map.delete(key) }; }
const event = (key = 'event-0001') => ({ idempotencyKey: key, eventType: 'attempt', evidenceVersion: 'learning-history-v1', payload: { activity: 'table-2', competency: 'factor-3', first_attempt: true } });

test('cliente usa API objetivo y rutas de progreso inyectables, nunca endpoint legado', async () => {
  const calls = []; const api = createProgressApi({ accessToken: 'memory-token', transport: async (request, options) => { calls.push({ request, options }); return { ok: true, status: 200, json: async () => null }; } });
  await api.getSummary(id); await api.putSummary(id, { expectedVersion: 0, contentVersion: 'v1', rulesVersion: 'v1', summary: {}, domainStatus: 'sin evaluar' });
  assert.equal(PROGRESS_API_BASE_URL, 'https://api.pilopia.com'); assert.match(calls[0].request, /\/api\/v1\/progress\/.+\/multiplo$/); assert.doesNotMatch(calls[0].request, /8100|legacy|metrics/); assert.equal(calls[0].options.headers.Authorization, 'Bearer memory-token');
});

test('resume rechaza la ruta histórica con sessionId y documenta el contrato canónico', async () => {
  const calls = [];
  const api = createProgressApi({
    baseUrl: 'http://contract.test',
    transport: async (request, options) => {
      calls.push({ request, options });
      assert.equal(new URL(request).pathname, `/api/v1/progress/${id}/multiplo/sessions/resume`);
      assert.equal(new URL(request).search, '');
      assert.doesNotMatch(request, /sessions\/[^/]+\/resume/);
      return { ok: true, status: 200, json: async () => ({ profileId: id, productId: 'multiplo', sessionId: 'fixture-session-1', state: { questionIndex: 1 } }) };
    },
  });
  const response = await api.resumeSession(id, 'fixture-session-1');
  assert.deepEqual(response, { profileId: id, productId: 'multiplo', sessionId: 'fixture-session-1', state: { questionIndex: 1 } });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.method, 'GET');
  assert.equal(calls[0].options.body, undefined);

  let productionUrl = null;
  const productionApi = createProgressApi({ transport: async (request) => {
    productionUrl = request;
    return { ok: true, status: 200, json: async () => null };
  } });
  await productionApi.resumeSession(id, 'fixture-session-1');
  assert.equal(productionUrl, `https://api.pilopia.com/api/v1/progress/${id}/multiplo/sessions/resume`);
});

test('resume conserva el checkpoint local y no sincroniza ante ausencia, errores o red caída', async () => {
  const checkpoint = { profileId: id, productId: 'multiplo', sessionId: 'fixture-session-1', state: { questionIndex: 1 } };
  for (const failure of [null, 401, 403, 423, 429, 0]) {
    const backing = storage();
    const store = createCheckpointStore({ storage: backing, namespace: id });
    store.write(checkpoint);
    const context = createContextController(); context.change({ profileId: id });
    let syncCalls = 0;
    const api = { resumeSession: async () => { syncCalls += 1; if (failure === null) return null; throw Object.assign(new Error('remote failure'), { status: failure }); } };
    const controller = createProgressController({ api, context, storage: backing, enabled: true });
    await assert.rejects(() => controller.resumeCheckpoint(checkpoint.sessionId), failure === null ? /Checkpoint ausente/ : undefined);
    assert.deepEqual(store.read(), checkpoint);
    assert.equal(syncCalls, 1);
  }
  const context = createContextController(); context.change({ profileId: id }); let calls = 0;
  const controller = createProgressController({ context, enabled: false, api: { resumeSession: async () => { calls += 1; } } });
  assert.equal(await controller.resumeCheckpoint('fixture-session-1'), null);
  assert.equal(calls, 0);
});

test('validadores cubren UUID, versiones, estados, privacidad y límites UTF-8 sin red', () => {
  assert.doesNotThrow(() => validateSummary({ expectedVersion: 0, contentVersion: 'content-v1', rulesVersion: 'rules-v1', summary: { total: 2 }, domainStatus: 'sin evaluar' }));
  assert.throws(() => validateSummary({ expectedVersion: 0, contentVersion: '', rulesVersion: 'v1', summary: {} }));
  assert.throws(() => validateSummary({ expectedVersion: 0, contentVersion: 'v1', rulesVersion: 'v1', summary: { a: 'x'.repeat(MAX_JSON_BYTES) } }));
  assert.throws(() => validateEvent({ ...event(), payload: { activity: 'x', email: 'no' } }));
  assert.throws(() => validateEvent({ ...event(), idempotencyKey: 'short' }));
  assert.throws(() => validateEvent({ ...event(), eventType: 'made-up' }));
  assert.doesNotThrow(() => validateEvent({ ...event(), payload: { activity: 'á', educationalActivityAt: '2026-12-07T12:00:00Z', educationalActivityConfidence: 'certain' } }));
});

test('outbox separa invitado/perfiles, conserva clave y soporta JSON corrupto/cuota', () => {
  const backing = storage(); const guest = createProgressOutbox({ storage: backing, namespace: 'guest' }); assert.throws(() => guest.enqueue(event()), /invitado/);
  const a = createProgressOutbox({ storage: backing, namespace: id }); const b = createProgressOutbox({ storage: backing, namespace: id2 }); const first = a.enqueue(event()); const duplicate = a.enqueue(event());
  assert.equal(first.idempotencyKey, duplicate.idempotencyKey); assert.equal(a.pending().length, 1); assert.equal(b.pending().length, 0); assert.match(a.key, new RegExp(id));
  backing.setItem(a.key, '{corrupt'); assert.deepEqual(a.pending(), []); assert.equal(GUEST_KEYS.history, 'multiplo_learning_history_v1');
});

test('importación exige consentimiento implícito del método, trocea por máximo y conserva parciales', () => {
  const many = Array.from({ length: 100 }, (_, i) => event(`event-${String(i).padStart(4, '0')}`)); assert.equal(validateImport(many).length, 100); assert.throws(() => validateImport([...many, event('event-0100')]));
  assert.throws(() => validateImport([event('event-0001'), { ...event('event-0002'), payload: { activity: 'x'.repeat(MAX_IMPORT_BYTES) } }]));
  const calls = []; const api = createProgressApi({ transport: async (request, options) => { calls.push({ request, options }); return { ok: true, status: 200, json: async () => ({ imported: 1, duplicates: 0, rejected: 0 }) }; } });
  return api.importEvents(id, [event()]).then(() => { assert.equal(JSON.parse(calls[0].options.body).consent, true); });
});

test('historial detallado produce eventos, agregado no inventa eventos y checkpoint conserva contexto', () => {
  const history = { sessions: [{ rounds: [{ id: 4, questions: [{ index: 0, a: 2, b: 3, occurredAtUtc: '2026-12-07T12:00:00Z', firstAttemptCorrect: false, attemptsCount: 2, hintShown: true }] }] }] };
  const events = migrateHistoryToEvents(history, { namespace: id }); assert.equal(events.length, 1); assert.equal(events[0].payload.first_attempt, false); assert.equal(migrateHistoryToEvents({ cumulative: { totals: { questionsAnswered: 20 } } }).length, 0);
  const store = createCheckpointStore({ storage: storage(), namespace: id }); assert.throws(() => store.write({ profileId: id2, productId: 'multiplo', sessionId: 's', state: {} })); assert.equal(store.write({ profileId: id, productId: 'multiplo', sessionId: 's', state: { index: 2 } }), true); assert.equal(store.read().state.index, 2);
});

test('interruptor apagado bloquea solicitudes y respuestas atrasadas no contaminan contexto', async () => {
  let calls = 0; let resolve; const context = createContextController(); const api = { getSummary: async () => { calls += 1; return new Promise((r) => { resolve = r; }); } }; const controller = createProgressController({ api, context, enabled: false }); context.change({ profileId: id }); assert.equal(await controller.getSummary(), null); assert.equal(calls, 0); controller.setEnabled(true); const pending = controller.getSummary(); context.change({ profileId: id2 }); resolve({ playerId: id, productId: 'multiplo' }); assert.deepEqual(await pending, { ignored: true });
});

test('reintento acotado conserva idempotencyKey y suspende 403/423/429/401', async () => {
  let calls = 0; const queue = createProgressOutbox({ storage: storage(), namespace: id, now: () => new Date('2026-12-07T12:00:00Z'), uuid: () => 'event-fixed' }); const item = queue.enqueue(event('event-fixed'));
  const api = { sendEvent: async (_profile, sent) => { calls += 1; assert.equal(sent.idempotencyKey, item.idempotencyKey); throw Object.assign(new Error('revoked'), { status: 403 }); } }; const result = await queue.flush(api); assert.equal(result.suspended, true); assert.equal(calls, 1); assert.equal(queue.pending()[0].idempotencyKey, 'event-fixed'); assert.equal(queue.pending()[0].attempts, 1);
});

test('checkpoint se sincroniza y se recupera solo con perfil/producto/sesión compatibles', async () => {
  const context = createContextController(); context.change({ profileId: id }); const calls = []; const controller = createProgressController({ context, enabled: true, api: { checkpoint: async (...args) => { calls.push(args); return { ok: true }; }, resumeSession: async () => ({ profileId: id, productId: 'multiplo', sessionId: 's-1', state: { index: 2 } }) } });
  assert.deepEqual(await controller.saveCheckpoint({ sessionId: 's-1', state: { index: 2 } }, true), { ok: true }); assert.equal(calls[0][0], id); assert.deepEqual(await controller.resumeCheckpoint('s-1'), { profileId: id, productId: 'multiplo', sessionId: 's-1', state: { index: 2 } });
});

test('409 conserva local/remoto y nunca publica sin confirmación', async () => {
  const context = createContextController(); context.change({ profileId: id }); let calls = 0;
  const controller = createProgressController({ context, enabled: true, api: { putSummary: async () => { calls += 1; throw Object.assign(new Error('conflict'), { status: 409, body: { version: 3, summary: { remote: true } } }); } } });
  const summary = { expectedVersion: 2, contentVersion: 'v1', rulesVersion: 'v1', summary: { local: true }, domainStatus: 'provisional' }; await assert.rejects(() => controller.putSummary(summary, true), (error) => error.status === 409); assert.equal(calls, 1); assert.deepEqual(controller.getConflict(), { local: summary, remote: { version: 3, summary: { remote: true } } }); await assert.rejects(() => controller.putSummary(summary), /confirmación/);
});
