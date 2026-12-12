import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENT_CATALOG, ACCESSORY_CATALOG, REWARD_CATALOG,
  createEmptyRewardState, migrateRewardState, processRewardEvent,
  createRewardStore, addCosmeticStars
} from '../js/achievements-rewards.js';
import { REWARD_FIXTURES } from './fixtures/achievements-rewards-fixtures.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
}

const confirmed = (id, type, extra = {}) => ({ id, type, confirmed: true, ...extra });

test('Request #72 catálogo versionado conserva el orden estable autorizado', () => {
  assert.equal(REWARD_CATALOG.version, 'rewards-1');
  assert.deepEqual(ACHIEVEMENT_CATALOG.map((item) => item.accessory), ['gafas', 'sombrero', 'zapatos', 'capa', 'armadura/traje']);
  assert.deepEqual(ACCESSORY_CATALOG.map((item) => item.id), ACHIEVEMENT_CATALOG.map((item) => item.accessoryId));
  assert.equal(new Set(ACHIEVEMENT_CATALOG.map((item) => item.id)).size, 5);
});

test('migración repetible mantiene desconocidos y no crea un dominio paralelo', () => {
  const state = migrateRewardState({ version: 1, namespace: 'guest', unknownFutureField: { keep: true }, achievements: { old: { ok: true } } });
  assert.deepEqual(state.unknownFutureField, { keep: true });
  assert.deepEqual(migrateRewardState(state), state);
  assert.equal(Object.hasOwn(state, 'domain'), false);
  assert.equal(Object.hasOwn(state, 'evidence'), false);
  assert.equal(Object.hasOwn(state, 'progression'), false);
});

test('otorga los cinco logros desde eventos confirmados y nunca desde velocidad/audio/estrellas/render', () => {
  let state = createEmptyRewardState();
  const events = REWARD_FIXTURES;
  for (const event of events) state = processRewardEvent(state, event, { now: () => 'fixed' }).state;
  assert.deepEqual(Object.keys(state.achievements), ACHIEVEMENT_CATALOG.map((item) => item.id));
  assert.deepEqual(Object.values(state.accessories).map((item) => item.accessoryId), ACHIEVEMENT_CATALOG.map((item) => item.accessoryId));
  const invalid = processRewardEvent(state, { id: 'bad', type: 'cycle.completed', confirmed: true, cycleId: 'bad', speed: 1, audio: true, stars: 99, rendered: true });
  assert.deepEqual(invalid.granted, []);
});

test('procesamiento por evento estable es idempotente incluso si se re-renderiza el cierre', () => {
  const first = processRewardEvent(createEmptyRewardState(), confirmed('same-event', 'cycle.completed', { cycleId: 'one' }));
  const second = processRewardEvent(first.state, confirmed('same-event', 'cycle.completed', { cycleId: 'one' }));
  assert.equal(first.granted.length, 1);
  assert.deepEqual(second.granted, []);
  assert.deepEqual(second.state, first.state);
});

test('persistencia namespace y cambio de perfil permanecen aislados', () => {
  const backing = storage();
  const a = createRewardStore({ storage: backing, namespace: '11111111-1111-4111-8111-111111111111' });
  const b = createRewardStore({ storage: backing, namespace: '22222222-2222-4222-8222-222222222222' });
  a.process(confirmed('a', 'cycle.completed', { cycleId: 'a' }));
  assert.equal(a.read().badges.length, 1);
  assert.equal(b.read().badges.length, 0);
  const reloadedA = createRewardStore({ storage: backing, namespace: '11111111-1111-4111-8111-111111111111' });
  assert.equal(reloadedA.read().badges.length, 1);
});

test('estrellas cosméticas son independientes de estrellas históricas y evidencia', () => {
  const state = addCosmeticStars(createEmptyRewardState(), 2, { source: 'reward' });
  assert.equal(state.cosmeticStars.length, 2);
  assert.equal(Object.hasOwn(state, 'historicalStars'), false);
  assert.equal(Object.hasOwn(state, 'evidence'), false);
  assert.equal(Object.hasOwn(state, 'domain'), false);
});

test('ausencia, JSON corrupto, bloqueo y cuota mantienen continuidad honesta sin red', () => {
  const warnings = [];
  const blocked = { getItem: () => '{broken', setItem: () => { throw new DOMException('blocked', 'SecurityError'); }, removeItem() {} };
  const store = createRewardStore({ storage: blocked, onWarning: (message) => warnings.push(message) });
  const result = store.process(confirmed('memory', 'cycle.completed', { cycleId: 'memory' }));
  assert.equal(result.granted.length, 1);
  assert.equal(result.persistent, false);
  assert.match(warnings[0], /persistencia no está garantizada/);
  const quota = { getItem: () => null, setItem: () => { throw new DOMException('full', 'QuotaExceededError'); } };
  const quotaStore = createRewardStore({ storage: quota, onWarning: (message) => warnings.push(message) });
  assert.doesNotThrow(() => quotaStore.process(confirmed('quota', 'cycle.completed', { cycleId: 'quota' })));
  assert.equal(quotaStore.isPersistent(), false);
  assert.equal(warnings.length >= 2, true);
});
