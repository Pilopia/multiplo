import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANONYMOUS_METRICS_ENDPOINT,
  ANONYMOUS_METRICS_GUEST_ENDPOINT,
  createAnonymousMetricsBatch,
  serializeAnonymousMetricsBatch,
  validateAnonymousMetricsBatch
} from '../js/anonymous-metrics.js';
import { createMetricsSession } from '../js/metrics-session.js';
import { deriveMetricRows } from '../js/metrics-outbox.js';

const now = () => new Date('2026-12-07T12:00:00.000Z');
const row = (overrides = {}) => ({
  date: '2026-12-07', table: 2, roundsStarted: 1, roundsCompleted: 1, roundsAbandoned: 0,
  questionsAnswered: 4, firstAttemptCorrect: 3, questionsWithHints: 1, additionalAttempts: 2,
  practiceSeconds: 18, operations: [{ b: 3, questionsAnswered: 4, firstAttemptCorrect: 3 }], ...overrides
});

test('DTO anónimo usa claves cerradas, UUIDv4, UTC y conserva agregados dirigidos', () => {
  const batch = createAnonymousMetricsBatch(row(), { batchId: '11111111-1111-4111-8111-111111111111', now });
  assert.deepEqual(Object.keys(batch).sort(), ['additionalAttempts', 'batchId', 'date', 'firstAttemptCorrect', 'operations', 'practiceSeconds', 'questionsAnswered', 'questionsWithHints', 'roundsAbandoned', 'roundsCompleted', 'roundsStarted', 'schemaVersion', 'table']);
  assert.equal(batch.operations[0].b, 3);
  assert.equal(JSON.parse(serializeAnonymousMetricsBatch(batch, { now })).batchId, batch.batchId);
  assert.ok(new TextEncoder().encode(serializeAnonymousMetricsBatch(batch, { now })).length <= 4096);
  assert.equal(ANONYMOUS_METRICS_ENDPOINT, 'https://api.pilopia.com/api/v1/analytics/multiplo/deltas');
});

test('DTO rechaza extra, UUID inválido, fecha futura, duplicados y sumas incoherentes antes de red', () => {
  for (const invalid of [
    { ...row(), batchId: 'not-uuid' },
    { ...row(), date: '2026-12-08' },
    { ...row(), operations: [{ b: 3, questionsAnswered: 2, firstAttemptCorrect: 1 }, { b: 3, questionsAnswered: 1, firstAttemptCorrect: 1 }] },
    { ...row(), questionsAnswered: 2 },
    { ...row(), extra: true }
  ]) assert.throws(() => validateAnonymousMetricsBatch({ schemaVersion: 1, batchId: '11111111-1111-4111-8111-111111111111', ...invalid }, { now }));
});

test('sesión anónima usa bearer solo en memoria, omit cookies y no altera transporte de cuenta', async () => {
  const calls = [];
  const session = createMetricsSession({ fetchImpl: async (url, options) => {
    calls.push({ url, options });
    return { ok: true, status: 200, json: async () => ({ accessToken: 'ephemeral-token' }) };
  }, guestEndpoint: 'http://127.0.0.1:9999/mock-guest' });
  assert.equal(await session.getBearer(), 'ephemeral-token');
  assert.equal(await session.getBearer(), 'ephemeral-token');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.credentials, 'omit');
  assert.equal(session.token, 'ephemeral-token');
  session.clear();
  assert.equal(session.token, null);
});

test('sesión anónima usa el endpoint de invitado inyectado para mocks locales', async () => {
  const calls = [];
  const guestEndpoint = 'http://127.0.0.1:9999/mock-guest';
  const session = createMetricsSession({
    guestEndpoint,
    fetchImpl: async (url) => {
      calls.push(url);
      return { ok: true, status: 200, json: async () => ({ accessToken: 'mock-token' }) };
    }
  });

  await session.getBearer();
  assert.deepEqual(calls, [guestEndpoint]);
  assert.equal(ANONYMOUS_METRICS_GUEST_ENDPOINT, 'https://api.pilopia.com/api/v1/auth/guest');
});

test('sesión anónima conserva 403/423 para que la outbox pueda pausar fail-closed', async () => {
  for (const status of [403, 423]) {
    const session = createMetricsSession({
      guestEndpoint: 'http://127.0.0.1:9999/mock-guest',
      fetchImpl: async () => ({ ok: false, status, json: async () => ({}) })
    });
    await assert.rejects(session.getBearer(), (error) => error.status === status);
  }
});

test('sesión anónima valida y serializa antes de cualquier llamada de red', async () => {
  const calls = [];
  const session = createMetricsSession({ fetchImpl: async (...args) => {
    calls.push(args);
    return { ok: true, status: 200, json: async () => ({ accessToken: 'unused-token' }) };
  }, guestEndpoint: 'http://127.0.0.1:9999/mock-guest' });

  const invalid = createAnonymousMetricsBatch(row(), { batchId: '11111111-1111-4111-8111-111111111111', now });
  invalid.batchId = 'not-uuid';
  await assert.rejects(
    session.send(invalid, { endpoint: 'http://127.0.0.1:9999/mock-metrics' }),
    /UUIDv4/
  );
  assert.equal(calls.length, 0);

  const valid = createAnonymousMetricsBatch(row(), { batchId: '11111111-1111-4111-8111-111111111111', now });
  await session.send(valid, { endpoint: 'http://127.0.0.1:9999/mock-metrics', now });
  assert.equal(calls.length, 2);
  assert.equal(calls[1][1].body, serializeAnonymousMetricsBatch(valid, { now }));
});

test('derivación de métricas conserva repaso en su tabla y operación dirigida', () => {
  const previousRows = [{
    dateUtc: '2026-12-07', table: 2,
    counters: { actual: {}, repaso: {} },
    pairs: { '2:3': { actual: {}, repaso: {} } }
  }];
  const currentRows = [{
    dateUtc: '2026-12-07', table: 2,
    counters: { actual: { roundsStarted: 1, questionsAnswered: 1 }, repaso: { questionsAnswered: 9 } },
    pairs: { '2:3': { actual: { questionsAnswered: 1 }, repaso: { questionsAnswered: 9 } } }
  }];

  const [delta] = deriveMetricRows(previousRows, currentRows);
  assert.equal(delta.roundsStarted, 1);
  assert.equal(delta.questionsAnswered, 10);
  assert.deepEqual(delta.operations, [{ b: 3, questionsAnswered: 10, firstAttemptCorrect: 0 }]);
});
