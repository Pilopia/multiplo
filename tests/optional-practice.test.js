import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OPTIONAL_TYPES, OPTIONAL_CATALOG, OPTIONAL_PRACTICE_STORAGE_KEY,
  createRepeatedSum, createSkipCounting, createArithmeticPattern,
  generateOptionalActivity, validateOptionalActivity, evaluateOptionalActivity,
  createOptionalPracticeStore
} from '../js/optional-practice.js';

test('el catálogo expone exactamente los tres minijuegos autorizados', () => {
  assert.deepEqual(OPTIONAL_CATALOG.map((item) => item.type), Object.values(OPTIONAL_TYPES));
  assert.equal(new Set(OPTIONAL_CATALOG.map((item) => item.type)).size, 3);
});

test('sumas repetidas: 4+4+__=12 tiene un único hueco y respuesta 4', () => {
  const activity = createRepeatedSum({ terms: [4, 4, null], answer: 4, gapIndex: 2 });
  assert.deepEqual(activity.terms, [4, 4, null]);
  assert.equal(activity.answer, 4);
  assert.equal(activity.alternatives.length, 3);
  assert.throws(() => createRepeatedSum({ terms: [4, null, null], answer: 4 }), /solo hueco|conocidos/);
});

test('conteo por intervalos acepta pasos 1 y 10 y límites 1..100', () => {
  for (const step of [1, 10]) {
    const activity = createSkipCounting({ start: step === 1 ? 1 : 10, step, gapIndex: 3 });
    assert.equal(activity.answer, activity.terms[2] + step);
    assert.ok(activity.terms.every((term) => term === null || (term >= 1 && term <= 100)));
  }
  assert.throws(() => createSkipCounting({ start: 1, step: 10, terms: [1, null, null] }), /insuficiente|paso/);
  assert.equal(createSkipCounting({ terms: [10, null, 20, 25], gapIndex: 1 }).answer, 15);
});

test('patrones aritméticos requieren paso positivo y dos intervalos iguales', () => {
  const activity = createArithmeticPattern({ start: 5, step: 5, gapIndex: 3 });
  assert.equal(activity.answer, 20);
  assert.deepEqual(activity.terms, [5, 10, 15, null]);
  assert.equal(createArithmeticPattern({ terms: [5, null, 15, 20], gapIndex: 1 }).answer, 10);
  assert.throws(() => createArithmeticPattern({ terms: [5, 5, 5, null], step: 0, answer: 5 }), /inválido/);
  assert.throws(() => createArithmeticPattern({ terms: [5, 10, 16, null], step: 5, answer: 21 }), /inválido/);
});

test('semilla reproduce actividad y cada opción es única y válida', () => {
  for (const type of Object.values(OPTIONAL_TYPES)) {
    const first = generateOptionalActivity(type, { seed: 'semilla-13' });
    const second = generateOptionalActivity(type, { seed: 'semilla-13' });
    assert.deepEqual(first, second);
    assert.equal(new Set(first.alternatives).size, 3);
    assert.equal(first.alternatives.filter((value) => value === first.answer).length, 1);
    assert.doesNotThrow(() => validateOptionalActivity(first));
  }
});

test('almacenamiento opcional es de mejor esfuerzo y no toca la progresión', () => {
  const values = new Map([['multiplo_progression_v1', 'legacy']]);
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const store = createOptionalPracticeStore({ storage, now: () => '2026-12-07T00:00:00.000Z' });
  const activity = createRepeatedSum({ terms: [4, 4, null], answer: 4 });
  const first = store.recordFirstAttempt(activity, 3);
  const second = store.recordFirstAttempt(activity, 4);
  assert.equal(first.firstAttempt.correct, false);
  assert.deepEqual(second, first);
  assert.equal(store.key, OPTIONAL_PRACTICE_STORAGE_KEY);
  assert.equal(values.get('multiplo_progression_v1'), 'legacy');
  assert.equal(createOptionalPracticeStore({ storage: { getItem: () => '{bad' } }).read(), null);
  const blocked = createOptionalPracticeStore({ storage: { getItem: () => { throw new DOMException('no', 'SecurityError'); }, setItem: () => { throw new Error('quota'); } } });
  assert.doesNotThrow(() => blocked.recordFirstAttempt(activity, 4));
});

test('evaluación permite reintento sin convertirlo en resultado de ronda', () => {
  const activity = createRepeatedSum({ terms: [4, 4, null], answer: 4 });
  assert.equal(evaluateOptionalActivity(activity, 3).correct, false);
  assert.equal(evaluateOptionalActivity(activity, 4).correct, true);
  assert.equal(Object.hasOwn(activity, 'stars'), false);
  assert.equal(Object.hasOwn(activity, 'progression'), false);
});
