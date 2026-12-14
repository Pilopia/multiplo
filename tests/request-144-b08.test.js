import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADVENTURE_PLAN_VERSION, generateAdventurePlan,
  isAdventureActivityCompatibleWithObjective, isAdventureActivityEligibleForEvidence,
  recordAdventureEvidence, evaluateAdventureMastery
} from '../js/adventure-orchestrator.js';
import { createSessionOrchestrator } from '../js/session-recovery.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
}

const allFamilies = { includeGrouping: true, includeRepeatedSums: true, includePatterns: true, includeMemory: true, includeB07: true };

test('Request #144 B08: contexto dirigido cubre 100 semillas de tablas 2 y 5', () => {
  for (const table of [2, 5]) for (let seed = 0; seed < 100; seed += 1) {
    const input = { seed: `b08:${table}:${seed}`, table, counts: { warming: 1, practice: 7, closing: 1 }, ...allFamilies };
    const plan = generateAdventurePlan(input);
    assert.equal(plan.version, ADVENTURE_PLAN_VERSION);
    assert.deepEqual(plan, generateAdventurePlan(input));
    for (const activity of plan.activities) {
      if (!activity.evaluable || activity.provenance === 'review') continue;
      assert.equal(isAdventureActivityCompatibleWithObjective(activity, { table, objective: plan.objective }), true, `${table}/${seed}/${activity.family}`);
      if (activity.family === 'multiplicacion') assert.equal(activity.payload.a, table);
      if (activity.family === 'agrupaciones') assert.equal(activity.payload.a, table);
      if (activity.family === 'sumas-repetidas') assert.ok(activity.payload.a === table || activity.payload.b === table);
      if (activity.family === 'series-conteo' || activity.family === 'patrones') assert.equal(Math.abs(activity.payload.step), table);
      if (activity.family === 'memoria-asociacion') assert.ok(activity.payload.pairs.every((pair) => pair.a === table));
    }
  }
});

test('Request #144 B08: control con ambos factores ajenos se rechaza y no acredita práctica', () => {
  const plan = generateAdventurePlan({ seed: 'b08-negative', table: 5, counts: { warming: 1, practice: 3, closing: 1 } });
  const control = { ...plan.activities[0], objective: 'tabla-5', table: 5, payload: { ...plan.activities[0].payload, a: 2, b: 3, product: 6, expression: '2 × 3' } };
  assert.equal(isAdventureActivityCompatibleWithObjective(control, { table: 5, objective: 'tabla-5' }), false);
  assert.equal(isAdventureActivityEligibleForEvidence(control, plan), false);
  const evidence = recordAdventureEvidence([], { activity: control, table: 5, objective: 'tabla-5', cycleId: 'negative', attempt: 1, correct: true });
  assert.equal(evidence[0].accredited, false);
  assert.equal(evaluateAdventureMastery(evidence, 'tabla-5').autonomous, 0);
});

test('Request #144 B08: repaso ajeno conserva procedencia y queda fuera del objetivo actual', () => {
  const plan = generateAdventurePlan({ seed: 'b08-review', table: 5, history: [{ table: 2, objective: 'tabla-2' }], counts: { warming: 2, practice: 3, closing: 1 } });
  const review = plan.activities.find((activity) => activity.provenance === 'review');
  assert.ok(review);
  assert.equal(review.objective, 'tabla-2');
  assert.equal(review.evaluable, false);
  assert.equal(isAdventureActivityCompatibleWithObjective(review, { table: 5, objective: 'tabla-5' }), false);
  const evidence = recordAdventureEvidence([], { activity: review, table: 5, objective: 'tabla-5', cycleId: plan.cycleId, attempt: 1, correct: true });
  assert.equal(evidence[0].provenance, 'review');
  assert.equal(evidence[0].accredited, false);
});

test('Request #144 B08: recuperación v2 conserva profundamente el plan histórico sin aplicar B08', () => {
  const original = generateAdventurePlan({ seed: 'b08-persisted', sessionId: 'b08-persisted', table: 5, counts: { warming: 1, practice: 3, closing: 1 } });
  const historical = structuredClone(original);
  historical.activities[0] = { ...historical.activities[0], family: 'agrupaciones', templateId: 'agrupaciones-template-1', payload: { a: 2, b: 3, groups: [3, 3] }, provenance: 'legacy', evaluable: true };
  const backing = storage();
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest', monotonicNow: () => 0 });
  first.start(historical);
  const checkpointBefore = first.snapshot();
  const recovered = createSessionOrchestrator({ storage: backing, namespace: 'guest', monotonicNow: () => 0 }).recover();
  assert.equal(recovered.status, 'recovered');
  assert.deepEqual(recovered.session.plan, checkpointBefore.plan);
  assert.deepEqual(recovered.session.state, checkpointBefore.state);
  assert.equal(recovered.session.plan.version, 2);
  assert.deepEqual(recovered.session.plan.activities[0].payload, { a: 2, b: 3, groups: [3, 3] });
});
