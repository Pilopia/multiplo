import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgressOutbox, migrateNamespaceStorage, createCheckpointStore } from '../js/progress-sync.js';
import { createSessionOrchestrator, SESSION_PHASES, validateSessionCheckpoint } from '../js/session-recovery.js';

const profile = '11111111-1111-4111-8111-111111111111';
const storage = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
};
const plan = (sessionId = 'cycle-51') => ({ version: 1, sessionId, seed: 'seed-51', table: 10, activities: Array.from({ length: 4 }, (_, index) => ({ index, a: 10, b: index + 1 })), phases: SESSION_PHASES });
const event = (id = 'event-0051') => ({ idempotencyKey: id, eventType: 'attempt', evidenceVersion: 'local-v1', payload: { activity: 'table-10', competency: 'factor-1', first_attempt: true } });

test('checkpoint conserva plan grande fuera de state, campos desconocidos y contexto', () => {
  const extra = { evidence: [{ id: 'answer-1' }], pendingOperations: [{ idempotencyKey: 'event-0051' }], vendorField: { preserved: true } };
  const orchestrator = createSessionOrchestrator({ storage: storage(), namespace: 'guest', uuid: () => 'fixed' });
  orchestrator.start({ ...plan(), metadata: 'unknown' });
  orchestrator.transition('practice', { ...extra, activityIndex: 1, hints: ['visual'] });
  const checkpoint = orchestrator.snapshot();
  assert.equal(checkpoint.version, 1);
  assert.equal(checkpoint.cycleId, checkpoint.sessionId);
  assert.deepEqual(checkpoint.state.vendorField, { preserved: true });
  assert.deepEqual(checkpoint.state.pendingOperations, extra.pendingOperations);
  assert.doesNotThrow(() => validateSessionCheckpoint(checkpoint));
  assert.throws(() => validateSessionCheckpoint({ ...checkpoint, version: 99 }));
  assert.throws(() => validateSessionCheckpoint({ ...checkpoint, profileId: profile }));
});

test('cada transición confirmada escribe y ocultar intenta el último checkpoint', () => {
  const backing = storage(); let writes = 0;
  const base = createCheckpointStore({ storage: backing, namespace: 'guest' });
  const store = { ...base, write: (value) => { writes += 1; return base.write(value); } };
  const orchestrator = createSessionOrchestrator({ checkpointStore: store, namespace: 'guest' });
  orchestrator.start(plan()); const afterStart = writes;
  orchestrator.transition('practice', { activityIndex: 2 });
  assert.equal(writes, afterStart + 1);
  orchestrator.handleVisibility(false);
  assert.equal(writes, afterStart + 2);
});

test('checkpoint manipulado, terminal o de otro namespace nunca se rehidrata', () => {
  const backing = storage(); const store = createCheckpointStore({ storage: backing, namespace: 'guest' });
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest' }); first.start(plan());
  const raw = first.snapshot(); backing.values.set(store.key, JSON.stringify({ ...raw, namespace: profile, profileId: profile }));
  assert.equal(createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().status, 'invalid');
  backing.values.set(store.key, JSON.stringify({ ...raw, terminal: true }));
  assert.equal(createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().status, 'none');
});

test('outbox usa UUID canónico desnudo y deduplica sin red pública', async () => {
  const queue = createProgressOutbox({ storage: storage(), namespace: profile, uuid: () => 'event-0051' });
  queue.enqueue(event()); queue.enqueue(event()); let sent;
  await queue.flush({ sendEvent: async (profileId, item) => { sent = [profileId, item.idempotencyKey]; return { id: 'remote-1' }; } });
  assert.deepEqual(sent, [profile, 'event-0051']); assert.equal(queue.pending().length, 0);
});

test('migración namespaced conserva respaldo, desconocidos e idempotencia', () => {
  const backing = storage({ 'multiplo_progression_v1': JSON.stringify({ version: 1, unknown: { keep: true } }) });
  const first = migrateNamespaceStorage({ storage: backing, namespace: profile, keys: ['multiplo_progression_v1'] });
  const second = migrateNamespaceStorage({ storage: backing, namespace: profile, keys: ['multiplo_progression_v1'] });
  assert.equal(first.migrated, true); assert.equal(second.idempotent, true);
  assert.deepEqual(JSON.parse(backing.getItem(`multiplo_profile_${profile}_progression_v1`)).unknown, { keep: true });
  assert.ok(backing.getItem(`multiplo_namespace_migration_v1_profile:${profile}_backup`));
});
