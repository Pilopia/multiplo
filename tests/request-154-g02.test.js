import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgressController, createProgressOutbox } from '../js/progress-sync.js';
import { createContextController } from '../js/auth-context.js';

const profileId = '11111111-1111-4111-8111-111111111111';
const event = (idempotencyKey = 'event-0001') => ({
  idempotencyKey,
  eventType: 'attempt',
  evidenceVersion: 'learning-history-v1',
  payload: { activity: 'table-2', competency: 'factor-3', first_attempt: true },
});
const storage = () => {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
};

test('Request #154: sin consentimiento o perfil no llama al transporte', async () => {
  const backing = storage();
  const context = createContextController();
  let calls = 0;
  const controller = createProgressController({ context, storage: backing, api: { importEvents: async () => { calls += 1; } } });

  assert.equal(await controller.importPending({ consent: true }), null);
  context.change({ profileId });
  assert.equal(await controller.importPending({ consent: false }), null);
  assert.equal(calls, 0);
});

test('Request #154: importa una vez, envía consentimiento y conserva resultados parciales', async () => {
  const backing = storage();
  const context = createContextController();
  context.change({ profileId });
  const outbox = createProgressOutbox({ storage: backing, namespace: profileId });
  outbox.enqueue(event('event-0001'));
  outbox.enqueue(event('event-0002'));
  outbox.enqueue(event('event-0003'));
  let release;
  let calls = 0;
  const api = { importEvents: async (_profile, events, options) => {
    calls += 1;
    assert.equal(options.signal?.aborted, false);
    assert.equal(events.length, 3);
    return new Promise((resolve) => { release = () => resolve({ imported: 1, duplicates: 1, rejected: 1, events: [
      { idempotencyKey: 'event-0001', status: 'imported' },
      { idempotencyKey: 'event-0002', status: 'duplicate' },
      { idempotencyKey: 'event-0003', status: 'rejected' },
    ] }); });
  } };
  const controller = createProgressController({ context, storage: backing, api, enabled: true });

  const first = controller.importPending({ consent: true });
  const second = controller.importPending({ consent: true });
  assert.strictEqual(first, second);
  assert.equal(calls, 1);
  release();
  const result = await first;
  assert.deepEqual(result.batches[0].events, [
    { idempotencyKey: 'event-0001', status: 'imported' },
    { idempotencyKey: 'event-0002', status: 'duplicate' },
    { idempotencyKey: 'event-0003', status: 'rejected' },
  ]);
  assert.equal(result.pending.length, 0);
  assert.equal(result.rejected.length, 1);
  assert.equal(result.rejected[0].idempotencyKey, 'event-0003');
  assert.equal(result.rejected[0].error, 'import-rejected');
  assert.equal(outbox.pending().length, 0);
});

test('Request #154: fallo HTTP o red no modifica cola ni rechazados', async () => {
  for (const failure of [401, 403, 423, 429, 0]) {
    const backing = storage();
    const context = createContextController();
    context.change({ profileId });
    const outbox = createProgressOutbox({ storage: backing, namespace: profileId });
    outbox.enqueue(event(`event-${failure || 'network'}`));
    const before = { pending: outbox.pending(), rejected: outbox.rejected() };
    const controller = createProgressController({ context, storage: backing, enabled: true, api: {
      importEvents: async () => { throw Object.assign(new Error('remote failure'), { status: failure }); },
    } });
    await assert.rejects(controller.importPending({ consent: true }));
    assert.deepEqual(outbox.pending(), before.pending);
    assert.deepEqual(outbox.rejected(), before.rejected);
  }
});
