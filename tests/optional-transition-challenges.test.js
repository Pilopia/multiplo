import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TRANSITION_STORAGE_KEY, TRANSITION_ACTIVITY_TYPES, createTransitionChallenge, createTransitionCoordinator,
  createTransitionStore, deserializeTransitionCheckpoint, serializeTransitionCheckpoint, validateTransitionChallenge
} from '../js/optional-transition-challenges.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
}

test('el plan es determinista, compuesto y respeta la frontera de tabla 10', () => {
  const first = createTransitionChallenge({ table: 3, seed: 'fixture-18', enabledFactors: [2, 4, 6] });
  const second = createTransitionChallenge({ table: 3, seed: 'fixture-18', enabledFactors: [2, 4, 6] });
  assert.deepEqual(first, second);
  assert.deepEqual(new Set(first.activities.map((activity) => activity.type)), new Set(Object.values(TRANSITION_ACTIVITY_TYPES)));
  assert.ok(first.activities.every((activity) => activity.a === 3));
  assert.equal(createTransitionChallenge({ table: 10, seed: 'fixture-10' }).target, null);
  assert.throws(() => validateTransitionChallenge({ ...first, target: { table: 11 } }), /tabla 11/);
});

test('datos inválidos no tocan progresión ni historial clásico', () => {
  const backing = storage({ multiplo_progression_v1: '{"highestUnlockedLevel":3}', multiplo_learning_history_v1: '{"rounds":[]}' });
  const before = [...backing.values];
  assert.throws(() => createTransitionChallenge({ table: 3, seed: '' }));
  assert.deepEqual([...backing.values], before);
});

test('checkpoint y recuperación usan clave separada y toleran almacenamiento bloqueado', () => {
  const backing = storage();
  const challenge = createTransitionChallenge({ table: 2, seed: 'recover-18', enabledFactors: [3] });
  const coordinator = createTransitionCoordinator({ challenge, storage: backing });
  coordinator.answer(challenge.activities[0].answer);
  coordinator.help();
  assert.ok(backing.values.has(TRANSITION_STORAGE_KEY));
  const restored = createTransitionCoordinator({ challenge, storage: backing });
  assert.equal(restored.recover().activityIndex, 1);
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  const memory = createTransitionCoordinator({ challenge, storage: blocked });
  assert.doesNotThrow(() => memory.answer(challenge.activities[0].answer));
  assert.equal(memory.snapshot().activityIndex, 1);
});

test('resultado separado permite omitir, abandonar y completar sin writer de dominio', () => {
  const challenge = createTransitionChallenge({ table: 1, seed: 'isolation-18' });
  const coordinator = createTransitionCoordinator({ challenge, storage: storage() });
  const skipped = coordinator.skip();
  assert.equal(skipped.status, 'skipped');
  assert.equal(coordinator.snapshot().result, null);
  const other = createTransitionCoordinator({ challenge, storage: storage() });
  for (const activity of challenge.activities) other.answer(activity.answer);
  assert.equal(other.snapshot().status, 'completed');
  assert.equal(other.snapshot().answers.length, 4);
  const checkpoint = serializeTransitionCheckpoint(challenge, other.snapshot());
  assert.deepEqual(deserializeTransitionCheckpoint(checkpoint).state, other.snapshot());
});
