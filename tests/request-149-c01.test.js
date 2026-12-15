import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';
import { adventureTransitionDecision } from '../js/adventure-transition-guard.js';
import { createGroupingState, isGroupingStateValid } from '../js/agrupaciones.js';
import { createSessionOrchestrator } from '../js/session-recovery.js';

test('Request #149: fixture determinista distingue agrupación obligatoria y reto opcional', () => {
  const input = { seed: 'req149-fixture', sessionId: 'req149-cycle', table: 3, counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true, includeOptionalChallenge: true };
  const first = generateAdventurePlan(input);
  const second = generateAdventurePlan(input);
  assert.deepEqual(first, second);
  const grouping = first.activities.find((item) => item.family === 'agrupaciones');
  const challenge = first.activities.find((item) => item.activityType === 'optional-challenge');
  assert.equal(grouping.activityType, 'required');
  assert.equal(grouping.evaluable, false);
  assert.equal(grouping.optional, false);
  assert.equal(challenge.kind, 'contextual-challenge');
  assert.equal(challenge.evaluable, false);
  assert.equal(adventureTransitionDecision({ activity: grouping, supported: true, status: 'pending', skip: true }).allowed, false);
  assert.equal(adventureTransitionDecision({ activity: challenge, supported: true, status: 'pending', skip: true }).allowed, true);
});

test('Request #149: el reto opcional se selecciona por semilla y respeta los límites del plan', () => {
  const offered = generateAdventurePlan({ seed: 'req149-visible-seed-1', table: 1, counts: { warming: 1, practice: 6, closing: 1 }, optionalChallengePolicy: 'deterministic' });
  const omitted = generateAdventurePlan({ seed: 'req149-visible-seed-0', table: 1, counts: { warming: 1, practice: 6, closing: 1 }, optionalChallengePolicy: 'deterministic' });
  assert.ok(offered.activities.some((item) => item.activityType === 'optional-challenge'));
  assert.equal(omitted.activities.some((item) => item.activityType === 'optional-challenge'), false);
  assert.doesNotThrow(() => generateAdventurePlan({ seed: 'req149-capacity-practice', table: 3, counts: { warming: 3, practice: 7, closing: 3 }, includeOptionalChallenge: true }));
  assert.equal(generateAdventurePlan({ seed: 'req149-capacity-practice', table: 3, counts: { warming: 3, practice: 7, closing: 3 }, includeOptionalChallenge: true }).activities.length, 13);
  assert.doesNotThrow(() => generateAdventurePlan({ seed: 'req149-capacity-total', table: 3, counts: { warming: 3, practice: 7, closing: 3 }, includeOptionalChallenge: true }));
});

test('Request #149 correction: el reto no repite plantilla ni mecánica de la práctica anterior', () => {
  const plan = generateAdventurePlan({
    seed: 'req149-b10-adjacent-challenge', table: 3,
    counts: { warming: 1, practice: 3, closing: 1 },
    includeB10: true, optionalChallengePolicy: 'force'
  });
  const challengeIndex = plan.activities.findIndex((item) => item.activityType === 'optional-challenge');
  const previousPractice = plan.activities.slice(0, challengeIndex).filter((item) => item.phase === 'practice').at(-1);
  const challenge = plan.activities[challengeIndex];
  assert.ok(previousPractice);
  assert.ok(challenge);
  assert.notEqual(challenge.templateId, previousPractice.templateId);
  assert.notEqual(challenge.mechanics[0], previousPractice.mechanics[0]);
  const firstClosing = plan.activities.find((item) => item.phase === 'closing');
  assert.notEqual(challenge.templateId, firstClosing.templateId);
  assert.notEqual(challenge.mechanics[0], firstClosing.mechanics[0]);
  assert.equal(challenge.grade, 'exploración visual');
  assert.equal(challenge.seed, 'req149-b10-adjacent-challenge:contextual-challenge');
});

test('Request #149 correction: no inserta reto si las dos plantillas candidatas son adyacentes', () => {
  const plan = generateAdventurePlan({
    seed: 'req149-exhaust-1', table: 3,
    counts: { warming: 1, practice: 3, closing: 1 },
    includeB10: true, optionalChallengePolicy: 'force'
  });
  assert.equal(plan.activities.some((item) => item.activityType === 'optional-challenge'), false);
  assert.equal(plan.activities.length, 5);
});

test('Request #149: agrupación incorrecta conserva estado y omitir reto no escribe evidencia', () => {
  const plan = generateAdventurePlan({ seed: 'req149-isolation', sessionId: 'req149-isolation', table: 3, counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true, includeOptionalChallenge: true });
  const grouping = plan.activities.find((item) => item.family === 'agrupaciones');
  const state = createGroupingState({ a: grouping.payload.a, b: grouping.payload.b, variant: grouping.payload.variant, initialGroups: [1, 2, 3] });
  assert.equal(isGroupingStateValid(state), false);
  assert.deepEqual(state.groups, [1, 2, 3]);
  const challengeIndex = plan.activities.findIndex((item) => item.activityType === 'optional-challenge');
  const storage = new Map();
  const checkpointStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) };
  const recovery = createSessionOrchestrator({ storage: checkpointStorage, namespace: 'guest' });
  recovery.start(plan);
  recovery.transition('practice', { activityIndex: challengeIndex, phase: 'practice' });
  const beforeSkip = recovery.snapshot();
  recovery.transition('practice', { activityIndex: challengeIndex + 1, phase: 'practice' });
  const afterSkip = recovery.snapshot();
  assert.equal(afterSkip.plan.seed, beforeSkip.plan.seed);
  assert.deepEqual(afterSkip.state.evidence, beforeSkip.state.evidence);
  assert.deepEqual(afterSkip.state.attempts, beforeSkip.state.attempts);
  assert.deepEqual(afterSkip.state.resolvedQuestionIndexes, beforeSkip.state.resolvedQuestionIndexes);
  const recovered = createSessionOrchestrator({ storage: checkpointStorage, namespace: 'guest' });
  assert.equal(recovered.recover().status, 'recovered');
  assert.equal(recovered.current.state.activityIndex, challengeIndex + 1);
  assert.deepEqual(recovered.current.state.evidence, beforeSkip.state.evidence);
});
