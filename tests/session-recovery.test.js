import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSessionOrchestrator,
  createMonotonicClock,
  validateSessionCheckpoint,
  SESSION_PHASES
} from '../js/session-recovery.js';
import { createCheckpointStore } from '../js/progress-sync.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
}

function plan(sessionId = 'session-fixed') {
  return { version: 1, sessionId, seed: 'seed-fixed', table: 10, activities: Array.from({ length: 4 }, (_, index) => ({ index, a: 10, b: index + 1, attempts: [], firstAttempt: null, hints: [], audio: true })), phases: SESSION_PHASES };
}

test('checkpoint versionado mantiene plan inmutable fuera de state y limita state', () => {
  const backing = storage();
  const orchestrator = createSessionOrchestrator({ storage: backing, namespace: 'guest', uuid: () => 'fixed' });
  const started = orchestrator.start(plan('fixed'));
  assert.equal(started.plan.sessionId, 'fixed');
  const checkpoint = orchestrator.snapshot();
  assert.deepEqual(checkpoint.plan, plan('fixed'));
  assert.ok(new TextEncoder().encode(JSON.stringify(checkpoint.state)).byteLength < 16384);
  assert.throws(() => validateSessionCheckpoint({ ...checkpoint, state: { ...checkpoint.state, phase: 'other' } }));
  checkpoint.plan.activities[0].b = 99;
  assert.equal(orchestrator.snapshot().plan.activities[0].b, 1);
});

test('guest acepta profileId null, una sola clave y aísla perfiles', () => {
  const backing = storage();
  const guest = createCheckpointStore({ storage: backing, namespace: 'guest' });
  const profileId = '11111111-1111-4111-8111-111111111111';
  const profile = createCheckpointStore({ storage: backing, namespace: profileId });
  assert.equal(guest.write({ profileId: null, productId: 'multiplo', sessionId: 'guest-session', state: {}, plan: {} }), true);
  assert.equal(guest.read().profileId, null);
  assert.equal(profile.read(), null);
  assert.equal([...backing.values.keys()].filter((key) => key.includes('checkpoint')).length, 1);
  assert.throws(() => guest.write({ profileId, productId: 'multiplo', sessionId: 'crossed', state: {} }));
});

test('recupera antes de clasificar interrupción y conserva fase, actividad, semilla y ayudas', () => {
  const backing = storage();
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  first.start(plan());
  first.transition('practice', { activityIndex: 2, attempts: [{ index: 2, count: 2 }], hints: [2], resolvedQuestionIndexes: [0] });
  const second = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  const result = second.recover();
  assert.equal(result.status, 'recovered');
  assert.equal(result.session.state.phase, 'practice');
  assert.equal(result.session.state.activityIndex, 2);
  assert.deepEqual(result.session.state.hints, [2]);
});

test('corrupción y almacenamiento bloqueado degradan a nueva sesión/memoria sin cierre inventado', () => {
  const backing = storage();
  const warnings = [];
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest', onWarning: (message) => warnings.push(message) });
  first.start(plan());
  const key = [...backing.values.keys()][0];
  backing.values.set(key, '{broken');
  const second = createSessionOrchestrator({ storage: backing, namespace: 'guest', onWarning: (message) => warnings.push(message) });
  assert.equal(second.recover().status, 'invalid');
  assert.equal(second.current, null);
  const blocked = { getItem: () => null, setItem: () => { throw new DOMException('full', 'QuotaExceededError'); }, removeItem() {} };
  const memory = createSessionOrchestrator({ storage: blocked, namespace: 'guest', onWarning: (message) => warnings.push(message) });
  assert.doesNotThrow(() => memory.start(plan('memory')));
  assert.equal(memory.current.sessionId, 'memory');
  assert.ok(warnings.length >= 1);
});

test('salida explícita invalida el checkpoint e idempotencia de cierre no crea segunda sesión', () => {
  const backing = storage(); let interruptions = 0;
  const orchestrator = createSessionOrchestrator({ storage: backing, namespace: 'guest', onInterrupt: () => { interruptions += 1; } });
  orchestrator.start(plan());
  orchestrator.transition('closing', { activityIndex: 4 });
  assert.equal(orchestrator.complete(), true);
  assert.equal(orchestrator.complete(), false);
  orchestrator.explicitExit();
  assert.equal(interruptions, 0);
  assert.equal(createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().status, 'none');
});

test('reloj monotónico excluye tramo oculto y no depende del reloj de pared', () => {
  let mono = 0; let visible = true;
  const clock = createMonotonicClock({ monotonicNow: () => mono, isVisible: () => visible });
  clock.start(); mono = 1000; visible = false; clock.pause(); mono = 100000; visible = true; clock.resume(); mono = 102000;
  assert.equal(clock.seconds(), 3);
});
