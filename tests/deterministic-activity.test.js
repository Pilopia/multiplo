import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVITY_PLAN_STORAGE_KEY,
  GENERATOR_VERSION,
  generateActivityPlan,
  normalizeGenerationInput,
  readActivityPlan,
  saveActivityPlan,
  generateNumericAlternatives,
  generateOperationAlternatives,
  createQuestionRound
} from '../js/question-engine.js';

const input = { seed: 'fixture-semilla-16', generatorVersion: GENERATOR_VERSION, config: { table: 4, pendingFactors: [8, 9], coveredFactors: [1, 2] }, history: [{ a: 4, b: 9, weight: 3 }, { a: 2, b: 5, weight: 2 }] };

test('M09 normaliza semilla, versión, configuración e historial', () => {
  const normalized = normalizeGenerationInput(input);
  assert.equal(normalized.seed, input.seed);
  assert.equal(normalized.config.table, 4);
  assert.deepEqual(normalized.config.pendingFactors, [8, 9]);
  assert.throws(() => normalizeGenerationInput({ ...input, seed: '   ' }), /semilla/);
  assert.throws(() => normalizeGenerationInput({ ...input, config: { table: 11 } }), /entre 1 y 10/);
});

test('M09 misma entrada produce plan profundamente idéntico sin Math.random ni reloj', () => {
  const originalRandom = Math.random;
  const originalNow = Date.now;
  Math.random = () => { throw new Error('Math.random no pertenece a la ruta determinista'); };
  Date.now = () => { throw new Error('Date.now no pertenece a la ruta determinista'); };
  try {
    assert.deepEqual(generateActivityPlan(input), generateActivityPlan(input));
  } finally {
    Math.random = originalRandom;
    Date.now = originalNow;
  }
});

test('M09 semillas distintas varían actividades válidas y mantienen orientación', () => {
  const first = generateActivityPlan(input);
  const second = generateActivityPlan({ ...input, seed: 'fixture-semilla-otra' });
  assert.notDeepEqual(first.activities.map(({ a, b, modalidad }) => [a, b, modalidad]), second.activities.map(({ a, b, modalidad }) => [a, b, modalidad]));
  for (const plan of [first, second]) {
    assert.equal(plan.activities.filter((activity) => activity.source === 'actual').length, 3);
    assert.equal(plan.activities.filter((activity) => activity.source === 'repaso').length, 1);
    for (const activity of plan.activities) {
      assert.ok(activity.a >= 1 && activity.a <= 10 && activity.b >= 1 && activity.b <= 10);
      assert.equal(activity.product, activity.a * activity.b);
      assert.equal(activity.planIdentity.seed, plan.seed);
      assert.equal(activity.resource, 'assets/objects/manzana.svg');
    }
  }
});

test('M09 catálogo completo y opciones válidas para las 100 parejas', () => {
  for (let a = 1; a <= 10; a += 1) for (let b = 1; b <= 10; b += 1) {
    const numeric = generateNumericAlternatives(a, b, { correctIndex: 0 });
    assert.equal(new Set(numeric.map((option) => option.value)).size, 3);
    assert.equal(numeric.filter((option) => option.isCorrect).length, 1);
    const operations = generateOperationAlternatives(a, b, { correctIndex: 1 });
    assert.equal(new Set(operations.map((option) => option.b)).size, 3);
    assert.equal(operations.filter((option) => option.product === a * b).length, 1);
    assert.ok(operations.every((option) => option.a === a));
  }
  const repaired = generateOperationAlternatives(3, 4, { distractorBValues: [4, 4] });
  assert.equal(new Set(repaired.map((option) => option.b)).size, 3, 'distractores inválidos se reparan sin ambigüedad');
});

test('M09 serializa y relee el plan sin alterar namespaces de progreso', () => {
  const values = new Map([['multiplo_progression_v1', '{"highestUnlockedLevel":3}']]);
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const plan = generateActivityPlan({ ...input, seed: 'persisted-plan' });
  assert.equal(saveActivityPlan(plan, storage).success, true);
  assert.deepEqual(readActivityPlan(storage), plan);
  assert.equal(values.get('multiplo_progression_v1'), '{"highestUnlockedLevel":3}');
  assert.equal(values.has(ACTIVITY_PLAN_STORAGE_KEY), true);
  assert.equal(createQuestionRound(4, { seed: 'persisted-plan', storage }).plan.seed, 'persisted-plan');
});

test('M09 tablas 2–10 separan repaso de cobertura y tabla 1 no habilita tabla 11', () => {
  for (const table of [2, 3, 10]) {
    const plan = generateActivityPlan({ seed: `table-${table}`, config: { table }, history: [] });
    assert.equal(plan.activities.filter((activity) => activity.source === 'actual').length, 3);
    assert.equal(plan.activities.filter((activity) => activity.source === 'repaso').length, 1);
  }
  const tableOne = generateActivityPlan({ seed: 'table-1', config: { table: 1 }, history: [] });
  assert.equal(tableOne.activities.length, 4);
  assert.ok(tableOne.activities.every((activity) => activity.a === 1));
});
