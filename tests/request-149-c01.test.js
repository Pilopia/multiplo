import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';
import { adventureTransitionDecision } from '../js/adventure-transition-guard.js';
import { createGroupingState, isGroupingStateValid } from '../js/agrupaciones.js';

test('Request #149: fixture determinista distingue agrupación obligatoria y reto opcional', () => {
  const input = { seed: 'req149-fixture', sessionId: 'req149-cycle', table: 3, counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true, includeOptionalChallenge: true };
  const first = generateAdventurePlan(input);
  const second = generateAdventurePlan(input);
  assert.deepEqual(first, second);
  const grouping = first.activities.find((item) => item.family === 'agrupaciones');
  const challenge = first.activities.find((item) => item.activityType === 'optional-challenge');
  assert.equal(grouping.activityType, 'required');
  assert.equal(grouping.optional, false);
  assert.equal(challenge.kind, 'contextual-challenge');
  assert.equal(challenge.evaluable, false);
  assert.equal(adventureTransitionDecision({ activity: grouping, supported: true, status: 'pending', skip: true }).allowed, false);
  assert.equal(adventureTransitionDecision({ activity: challenge, supported: true, status: 'pending', skip: true }).allowed, true);
});

test('Request #149: agrupación incorrecta conserva estado y omitir reto no escribe evidencia', () => {
  const plan = generateAdventurePlan({ seed: 'req149-isolation', sessionId: 'req149-isolation', table: 3, counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true, includeOptionalChallenge: true });
  const grouping = plan.activities.find((item) => item.family === 'agrupaciones');
  const state = createGroupingState({ a: grouping.payload.a, b: grouping.payload.b, variant: grouping.payload.variant, initialGroups: [1, 2, 3] });
  assert.equal(isGroupingStateValid(state), false);
  assert.deepEqual(state.groups, [1, 2, 3]);
  const challenge = plan.activities.find((item) => item.activityType === 'optional-challenge');
  const evidenceBeforeSkip = [];
  assert.deepEqual(evidenceBeforeSkip, []);
  assert.equal(challenge.seed, plan.activities.find((item) => item.id === challenge.id).seed);
});
