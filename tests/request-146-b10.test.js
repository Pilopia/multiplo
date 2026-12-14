import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVITY_CATALOG_VERSION, B10_GRADE_POLICY, B10_GRADE_POLICY_VERSION, createObjectiveContext, generateCatalogActivity, validateActivity } from '../js/activity-catalog.js';
import { evaluateAdventureProgression, generateAdventurePlan, isAdventureActivityCompatibleWithObjective, recordAdventureEvidence } from '../js/adventure-orchestrator.js';
import { createGroupingState, isGroupingStateValid } from '../js/agrupaciones.js';
import { createRepeatedSumVariantState, evaluateRepeatedSumVariant } from '../js/optional-practice.js';
import { createSessionOrchestrator } from '../js/session-recovery.js';

const grades = ['exploración visual', 'resolución con apoyo', 'autónoma'];
const families = [['agrupaciones', 'agrupaciones-template-1'], ['sumas-repetidas', 'sumas-repetidas-template-1'], ['multiplicacion', 'multiplicacion-template-2']];
function activity(family, templateId, grade, seed = 'b10-fixed') { return generateCatalogActivity({ family, templateId, grade, seed, objectiveContext: createObjectiveContext({ table: 3, objective: 'tabla-3', seed, phase: 'entrenamiento' }) }); }

test('Request #146 B10: la regresión de variantes reales rechaza grados indistinguibles', () => {
  for (const [family, templateId] of families) {
    const variants = grades.map((grade) => activity(family, templateId, grade));
    const projection = variants.map((item) => JSON.stringify({
      range: item.payload.secondFactorRange,
      representation: item.payload.representation?.mode,
      visible: item.payload.representation?.visible,
      hint: item.payload.hintAvailable,
      distractors: item.payload.distractors
    }));
    assert.notEqual(new Set(projection).size, 1, `${family} no puede compartir dificultad y representación en los tres grados`);
  }
});

test('Request #146 B10: rangos, versión, objetivo y semilla son deterministas en las tres familias', () => {
  for (const [family, templateId] of families) for (const grade of grades) {
    const first = activity(family, templateId, grade); assert.deepEqual(first, activity(family, templateId, grade));
    assert.equal(first.catalogVersion, ACTIVITY_CATALOG_VERSION); assert.equal(first.payload.b10Version, B10_GRADE_POLICY_VERSION);
    assert.ok(first.payload.b >= B10_GRADE_POLICY[grade].minSecondFactor && first.payload.b <= B10_GRADE_POLICY[grade].maxSecondFactor);
    assert.equal(first.payload.a * first.payload.b, first.payload.product ?? first.payload.total); assert.doesNotThrow(() => validateActivity(first));
  }
});

test('Request #146 B10: representación, pista y distractores distinguen los grados sin mutar el objetivo', () => {
  for (const [family, templateId] of families) {
    const variants = grades.map((grade) => activity(family, templateId, grade));
    assert.equal(variants[0].payload.representation.mode, 'complete'); assert.equal(variants[0].payload.distractors.length, 2);
    assert.equal(variants[1].payload.representation.mode, 'incomplete'); assert.equal(variants[1].payload.hintAvailable, true);
    assert.equal(variants[2].payload.representation.mode, 'none'); assert.equal(variants[2].payload.hintAvailable, false);
    assert.ok(variants.every(({ payload }) => payload.a * payload.b === (payload.product ?? payload.total)));
  }
});

test('Request #146 B10: error/reintento y pista voluntaria no acreditan autonomía', () => {
  const grouping = activity('agrupaciones', 'agrupaciones-template-1', 'resolución con apoyo');
  const groupingState = createGroupingState({ a: grouping.payload.a, b: grouping.payload.b, variant: grouping.payload.variant, initialGroups: grouping.payload.initialGroups });
  groupingState.groups[0] = grouping.payload.b - 1; assert.equal(isGroupingStateValid(groupingState), false);
  groupingState.groups = grouping.payload.solution.groups.slice(); assert.equal(isGroupingStateValid(groupingState), true);
  const sum = activity('sumas-repetidas', 'sumas-repetidas-template-1', 'resolución con apoyo'); const state = createRepeatedSumVariantState(sum.payload);
  state.hintShown = true; state.hintsUsed = 1; state.selected = sum.payload.value;
  assert.equal(evaluateRepeatedSumVariant(sum.payload, state).correct, true); assert.equal(state.hintShown, true); assert.equal(sum.payload.autonomous, false);
});

test('Request #146 B10: la evidencia de pista se actualiza con el resultado final', () => {
  const activity = activityForEvidence();
  const id = 'cycle:b10:evidence';
  const control = recordAdventureEvidence([], { id: `${id}:control`, activity, table: 3, objective: 'tabla-3', cycleId: 'cycle-control', attempt: 1, correct: true, result: 'correct' });
  assert.equal(control[0].accredited, true);
  const withHint = recordAdventureEvidence([], { id, activity, objective: activity.objective, cycleId: 'cycle', attempt: 1, hintsUsed: 1, representation: { mode: 'incomplete', helped: true }, representationHelped: true, correct: false, result: 'incorrect' });
  const completed = recordAdventureEvidence(withHint, { id, activity, objective: activity.objective, cycleId: 'cycle', attempt: 1, hintsUsed: 1, representation: { mode: 'incomplete', helped: true }, representationHelped: true, correct: true, result: 'correct' });
  assert.equal(completed.length, 1);
  assert.equal(completed[0].result, 'correct');
  assert.equal(completed[0].accredited, false);
  assert.equal(completed[0].hintsUsed, 1);
});

test('Request #146 B10: un error inicial conserva la no acreditación aunque el reintento acierte', () => {
  const item = activityForEvidence();
  const id = 'cycle:b10:first-error';
  const failed = recordAdventureEvidence([], { id, activity: item, objective: item.objective, cycleId: 'cycle', attempt: 1, correct: false, result: 'incorrect' });
  const retried = recordAdventureEvidence(failed, { id, activity: item, objective: item.objective, cycleId: 'cycle', attempt: 1, correct: true, result: 'correct' });
  assert.equal(retried[0].firstAttemptCorrect, false);
  assert.equal(retried[0].result, 'correct');
  assert.equal(retried[0].accredited, false);
});

test('Request #146 B10: la entrada normal de Aventura conecta las tres familias y conserva planes históricos', () => {
  const plan = generateAdventurePlan({ seed: 'b10-adventure', table: 3, includeB10: true, counts: { warming: 1, practice: 3, closing: 1 } });
  const b10 = plan.activities.filter((item) => item.payload?.b10Version === B10_GRADE_POLICY_VERSION);
  assert.deepEqual(b10.map((item) => item.family), families.map(([family]) => family)); assert.deepEqual(b10.map((item) => item.grade), grades);
  const historicalPayload = { a: 2, b: 3, groups: [3, 3], legacyLabel: 'plan-v2' };
  const backing = { values: new Map(), getItem(key) { return this.values.get(key) ?? null; }, setItem(key, value) { this.values.set(key, String(value)); }, removeItem(key) { this.values.delete(key); } };
  const historicalPlan = { version: 1, sessionId: 'legacy-b10-plan', seed: 'legacy-b10', table: 3, activities: Array.from({ length: 4 }, (_, index) => ({ index, family: 'agrupaciones', payload: historicalPayload })), phases: ['warming', 'practice', 'reinforcement', 'closing'] };
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest', uuid: () => 'legacy-b10-plan' });
  first.start(historicalPlan);
  const recovered = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover();
  assert.equal(recovered.status, 'recovered');
  assert.deepEqual(recovered.session.plan.activities[0].payload, historicalPayload);
});

test('Request #146 B10: tabla 1 sustituye la suma repetida incompatible por otra familia válida', () => {
  const plan = generateAdventurePlan({ seed: 'b10-table-1', table: 1, includeB10: true, counts: { warming: 1, practice: 3, closing: 1 } });
  const b10 = plan.activities.filter((item) => item.payload?.b10Version === B10_GRADE_POLICY_VERSION);
  assert.deepEqual(b10.map((item) => item.family), ['agrupaciones', 'agrupaciones', 'multiplicacion']);
  assert.equal(plan.table, 1);
  assert.equal(plan.objective, 'tabla-1');
});

test('Request #146 B10: conserva B04 legacy y acepta su objetivo de tabla 1', () => {
  const legacyContext = createObjectiveContext({ table: 1, objective: 'tabla-1', seed: 'b04-legacy', b10: false });
  const legacy = generateCatalogActivity({ family: 'sumas-repetidas', templateId: 'sumas-repetidas-template-1', grade: 'exploración visual', seed: 'b04-legacy', objectiveContext: legacyContext });
  assert.equal(legacy.payload.b10Version, undefined);
  assert.equal(legacy.payload.a, 2);
  assert.equal(legacy.payload.b, 1);
  assert.equal(legacy.payload.value, 1);
  assert.equal(legacy.payload.total, 2);
  assert.equal(isAdventureActivityCompatibleWithObjective({ ...legacy, table: 1, objective: 'tabla-1' }, { table: 1, objective: 'tabla-1' }), true);
});

test('Request #146 B10: b10=false conserva la generación sin política en las tres familias', () => {
  const context = { table: 3, objective: 'tabla-3', seed: 'legacy-b10-disabled', b10: false };
  const expected = createObjectiveContext(context);
  const cases = [
    ['agrupaciones', 'agrupaciones-template-1'],
    ['sumas-repetidas', 'sumas-repetidas-template-1'],
    ['multiplicacion', 'multiplicacion-template-1']
  ];
  for (const [family, templateId] of cases) {
    const legacy = generateCatalogActivity({ family, templateId, grade: 'autónoma', seed: 'legacy-b10-disabled', objectiveContext: context });
    assert.equal(legacy.payload.b10Version, undefined);
    assert.equal(legacy.payload.b, family === 'sumas-repetidas' ? expected.value : expected.b);
  }
});

test('Request #146 B10: plantilla de multiplicación 3 ofrece autonomía determinista', () => {
  const activity = generateCatalogActivity({ family: 'multiplicacion', templateId: 'multiplicacion-template-3', grade: 'autónoma', seed: 'b10-closed', objectiveContext: { table: 3, objective: 'tabla-3', seed: 'b10-closed', b10: true } });
  assert.equal(activity.payload.b10Version, B10_GRADE_POLICY_VERSION);
  assert.equal(activity.payload.b, activity.payload.representation.groupSize);
  assert.ok(activity.payload.b >= 4 && activity.payload.b <= 10);
  assert.equal(activity.payload.representation.mode, 'none');
  assert.doesNotMatch(activity.payload.guidance, /grupos de/);
  assert.doesNotMatch(activity.payload.guidance, new RegExp(`${activity.payload.a}.*${activity.payload.b}`));
});

test('Request #146 B10: autonomía de agrupaciones inicia construible sin contexto dirigido', () => {
  const activity = generateCatalogActivity({ family: 'agrupaciones', templateId: 'agrupaciones-template-1', grade: 'autónoma', seed: 'b10-no-context' });
  assert.equal(activity.payload.b10Version, B10_GRADE_POLICY_VERSION);
  assert.equal(activity.payload.variant, 'construir');
  assert.equal(activity.payload.representation.mode, 'none');
});

test('Request #146 B10: ayuda y representación asistida no forman racha autónoma', () => {
  const evidence = [
    { objective: 'tabla-3', firstAttemptCorrect: true, hintsUsed: 0, result: 'correct', accredited: true, representation: { helped: true }, cycleId: 'one' },
    { objective: 'tabla-3', firstAttemptCorrect: true, hintsUsed: 0, result: 'correct', accredited: true, representation: { helped: false }, cycleId: 'two' }
  ];
  assert.equal(evaluateAdventureProgression({ evidence, table: 3, grade: 1 }).autonomousStreak, 0);
  const clean = [
    { objective: 'tabla-3', firstAttemptCorrect: true, hintsUsed: 0, result: 'correct', accredited: true, representation: { helped: false }, cycleId: 'clean-one' },
    { objective: 'tabla-3', firstAttemptCorrect: true, hintsUsed: 0, result: 'correct', accredited: true, representation: { helped: false }, cycleId: 'clean-two' }
  ];
  assert.equal(evaluateAdventureProgression({ evidence: clean, table: 3, grade: 1 }).autonomousStreak, 2);
});

function activityForEvidence() {
  return { ...activity('sumas-repetidas', 'sumas-repetidas-template-1', 'resolución con apoyo', 'b10-evidence'), table: 3, objective: 'tabla-3' };
}
