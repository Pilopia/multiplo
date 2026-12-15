import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADVENTURE_PLAN_VERSION, ADVENTURE_PHASES, ADVENTURE_PHASE_RANGES,
  generateAdventurePlan, validateAdventurePlan, recordAdventureEvidence,
  evaluateAdventureMastery, chooseAdventureSupport, audioFallback, evaluateAdventureProgression
} from '../js/adventure-orchestrator.js';
import { getFolaText } from '../js/fola-adventure-text.js';
import { createSessionOrchestrator } from '../js/session-recovery.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
}

test('AI-02 genera un plan versionado, reproducible y dentro de los rangos', () => {
  const input = { seed: 'adventure-fixed', sessionId: 'cycle-fixed', table: 7, namespace: 'guest', objective: 'tabla-7' };
  const first = generateAdventurePlan(input);
  const second = generateAdventurePlan(input);
  assert.deepEqual(first, second);
  assert.equal(first.version, ADVENTURE_PLAN_VERSION);
  assert.deepEqual(first.phases, ADVENTURE_PHASES);
  assert.ok(first.activities.length >= 5 && first.activities.length <= 13);
  for (const phase of ADVENTURE_PHASES) {
    const count = first.activities.filter((item) => item.phase === phase).length;
    assert.ok(count >= ADVENTURE_PHASE_RANGES[phase].min && count <= ADVENTURE_PHASE_RANGES[phase].max);
  }
  assert.equal(Object.hasOwn(first, 'timer'), false);
  assert.doesNotThrow(() => validateAdventurePlan(first));
});

test('Aventura nueva fija la primera multiplicación y sus tres opciones', () => {
  for (const table of Array.from({ length: 10 }, (_, index) => index + 1)) {
    for (const seed of ['one', 'two', 'three']) {
      const plan = generateAdventurePlan({ seed: `${seed}-${table}`, sessionId: `${seed}-${table}`, table });
      const first = plan.activities[0];
      assert.equal(first.interaction, 'multiplication-choice-v1');
      assert.equal(first.phase, 'warming');
      assert.equal(first.index, 0);
      assert.equal(first.templateId, 'multiplicacion-template-1');
      assert.equal(first.payload.a, table);
      assert.equal(first.payload.options.length, 3);
      assert.equal(new Set(first.payload.options).size, 3);
      assert.ok(first.payload.options.every((value) => Number.isInteger(value) && value >= 1 && value <= 100));
      assert.equal(first.payload.options.filter((value) => value === first.payload.product).length, 1);
      assert.deepEqual(first, generateAdventurePlan({ seed: `${seed}-${table}`, sessionId: `${seed}-${table}`, table }).activities[0]);
    }
  }
});

test('A03 conserva el cierre solicitado y hace obligatoria la agrupación contextual', () => {
  const plan = generateAdventurePlan({
    seed: 'b04-regression',
    table: 1,
    counts: { warming: 1, practice: 3, closing: 1 },
    includeGrouping: true,
    includeRepeatedSums: true
  });
  assert.equal(plan.activities.length, 5);
  assert.equal(plan.activities[4].phase, 'closing');
  const grouping = plan.activities.find((activity) => activity.family === 'agrupaciones');
  assert.ok(grouping);
  assert.equal(grouping.phase, 'practice');
  assert.equal(grouping.optional, false);
  assert.equal(grouping.activityType, 'required');
});

test('un plan guardado con otra plantilla conserva exactamente su payload', () => {
  const historical = generateAdventurePlan({ seed: 'historical', sessionId: 'historical', table: 2 });
  const savedFirst = { ...historical.activities[0], family: 'agrupaciones', templateId: 'agrupaciones-template-1', payload: { a: 2, b: 3, groups: [3, 3] } };
  const restored = structuredClone({ ...historical, activities: [savedFirst, ...historical.activities.slice(1)] });
  assert.equal(restored.activities[0].templateId, 'agrupaciones-template-1');
  assert.deepEqual(restored.activities[0].payload, savedFirst.payload);
  assert.equal(restored.activities[0].interaction, 'multiplication-choice-v1');
  assert.notDeepEqual(restored.activities[0].payload, historical.activities[0].payload);
});

test('selección diferencia evidencia, perfiles y evita actividades consecutivas cuando hay alternativas', () => {
  const novice = generateAdventurePlan({ seed: 'profile-a', sessionId: 'a', table: 3, namespace: 'guest', evidence: {} });
  const support = generateAdventurePlan({ seed: 'profile-b', sessionId: 'b', table: 3, namespace: 'profile:b', evidence: { difficulties: [{ objective: 'tabla-3' }] } });
  assert.notDeepEqual(novice.activities, support.activities);
  assert.equal(new Set(novice.activities.slice(0, -1).map((item) => item.templateId)).size > 1, true);
  assert.ok(support.activities.some((item) => item.kind === 'guided-practice'));
  assert.ok(support.activities.every((item) => item.selection.seed === 'profile-b'));
});

test('evidencia separa ayuda, primer intento, formatos y ciclos para dominio', () => {
  let evidence = [];
  evidence = recordAdventureEvidence(evidence, { id: '1', objective: 'tabla-2', cycleId: 'c1', attempt: 1, correct: true, format: 'groups' });
  evidence = recordAdventureEvidence(evidence, { id: '2', objective: 'tabla-2', cycleId: 'c1', attempt: 1, correct: true, format: 'sum' });
  evidence = recordAdventureEvidence(evidence, { id: '3', objective: 'tabla-2', cycleId: 'c2', attempt: 1, correct: true, format: 'groups' });
  evidence = recordAdventureEvidence(evidence, { id: 'guided', objective: 'tabla-2', cycleId: 'c2', attempt: 2, correct: true, hintsUsed: 1, format: 'sum' });
  assert.equal(evaluateAdventureMastery(evidence, 'tabla-2').eligible, true);
  assert.equal(evaluateAdventureMastery(evidence, 'tabla-2').autonomous, 3);
  assert.equal(recordAdventureEvidence(evidence, { id: 'guided', objective: 'tabla-2', cycleId: 'c2', attempt: 2, correct: true, hintsUsed: 1 }).length, evidence.length);
});

test('la progresión opcional exige autonomía consecutiva y nunca ofrece tabla 11', () => {
  const evidence = [
    { objective: 'tabla-10', cycleId: 'c1', firstAttemptCorrect: true, hintsUsed: 0, result: 'correct', format: 'groups' },
    { objective: 'tabla-10', cycleId: 'c2', firstAttemptCorrect: true, hintsUsed: 0, result: 'correct', format: 'sum' },
    { objective: 'tabla-10', cycleId: 'c3', firstAttemptCorrect: true, hintsUsed: 0, result: 'correct', format: 'groups' }
  ];
  const result = evaluateAdventureProgression({ table: 10, grade: 2, evidence });
  assert.equal(result.canAdvance, true);
  assert.equal(result.nextTable, null);
  assert.equal(result.unlocksPreserved, true);
  assert.equal(result.starsAffectDomain, false);
});

test('apoyo único, opcional y sin penalidad; reto/refuerzo no crea fase', () => {
  const support = chooseAdventureSupport({ consecutiveErrors: 2, seed: 'support', previousRepresentation: 'groups' });
  assert.deepEqual({ offered: support.offered, phase: support.phase, penalized: support.penalized }, { offered: true, phase: 'practice', penalized: false });
  assert.notEqual(support.representation, 'groups');
  const none = chooseAdventureSupport({ consecutiveErrors: 0, previousRepresentation: 'groups' });
  assert.equal(none.offered, false);
  assert.deepEqual(audioFallback({ audio_id: 'adv_phase_practice', error: 'network' }), { url: null, audio_id: 'adv_phase_practice', locale: 'es', error: 'network', textFallback: true });
});

test('las consignas de aventura reutilizan claves españolas existentes y no crean audio', async () => {
  const { ADVENTURE_TEXT_KEYS } = await import('../js/adventure-orchestrator.js');
  for (const key of Object.values(ADVENTURE_TEXT_KEYS)) assert.ok(getFolaText(key), `falta texto español para ${key}`);
  assert.equal(Object.values(ADVENTURE_TEXT_KEYS).some((key) => key.endsWith('.mp3')), false);
});

test('checkpoint v2 mantiene plan grande fuera de state, namespace y continuidad en memoria', () => {
  const backing = storage();
  const plan = generateAdventurePlan({ seed: 'checkpoint', sessionId: 'cycle-checkpoint', table: 10, namespace: 'guest', counts: { warming: 3, practice: 7, closing: 3 } });
  const orchestrator = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  orchestrator.start(plan);
  const checkpoint = orchestrator.snapshot();
  assert.equal(checkpoint.version, 2);
  assert.equal(checkpoint.plan.activities.length, 13);
  assert.ok(new TextEncoder().encode(JSON.stringify(checkpoint.state)).byteLength < 16384);
  assert.equal(checkpoint.namespace, 'guest');
  orchestrator.transition('practice', { activityIndex: 4, evidence: [{ id: 'once' }] });
  const recovered = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover();
  assert.equal(recovered.status, 'recovered');
  assert.equal(recovered.session.state.activityIndex, 4);
  assert.equal(recovered.session.state.evidence.length, 1);
});

test('migración v1 es repetible y mapea reinforcement a practice sin reabrir terminal', () => {
  const initial = storage();
  const legacyPlan = { version: 1, sessionId: 'legacy', seed: 'legacy-seed', table: 2, activities: Array.from({ length: 4 }, (_, index) => ({ index, attempts: [{ count: index }], marker: `m${index}` })), phases: ['warming', 'practice', 'reinforcement', 'closing'] };
  initial.setItem('multiplo_checkpoint_v1_guest_multiplo', JSON.stringify({ version: 1, sessionId: 'legacy', cycleId: 'legacy', namespace: 'guest', profileId: null, productId: 'multiplo', terminal: false, plan: legacyPlan, state: { phase: 'reinforcement', activityIndex: 2, roundIndex: 0, attempts: [{ count: 2 }], firstAttempt: [], hints: [], resolvedQuestionIndexes: [], evidence: [], pendingOperations: [], idempotency: {}, events: {} } }));
  const recovered = createSessionOrchestrator({ storage: initial, namespace: 'guest' }).recover();
  assert.equal(recovered.migrated, true);
  assert.equal(recovered.session.plan.version, 2);
  assert.equal(recovered.session.state.phase, 'practice');
  assert.equal(recovered.session.state.activityIndex, 2);
  assert.equal(recovered.session.plan.activities[2].marker, 'm2');
});
