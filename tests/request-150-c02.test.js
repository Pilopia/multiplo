import test from 'node:test';
import assert from 'node:assert/strict';
import { createActivitySupportState, recordActivityResponse, chooseActivitySupport, acceptActivitySupport, rejectActivitySupport, createEasierRepresentation } from '../js/adventure-support.js';
import { chooseAdventureSupport } from '../js/adventure-orchestrator.js';

test('C02 ofrece primero pista y solo después alternativa tras un fallo posterior', () => {
  let state = createActivitySupportState({ activityId: 'a1' });
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  assert.equal(chooseActivitySupport(state).type, null);
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  assert.equal(chooseActivitySupport(state).type, 'hint');
  state = acceptActivitySupport(state, 'hint');
  assert.equal(chooseActivitySupport(state).type, null);
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  assert.equal(chooseActivitySupport(state).type, 'alternative');
  state = acceptActivitySupport(state, 'alternative');
  assert.equal(state.assisted, true);
});

test('C02 no salta a alternativa si se rechaza la pista y cambia de actividad', () => {
  let state = recordActivityResponse(createActivitySupportState({ activityId: 'a1' }), { activityId: 'a1', correct: false });
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  state = rejectActivitySupport(state, 'hint');
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  assert.equal(chooseActivitySupport(state).type, null);
  const next = createActivitySupportState({ activityId: 'a2', previous: state });
  assert.deepEqual({ consecutiveErrors: next.consecutiveErrors, hintUsed: next.hintUsed }, { consecutiveErrors: 0, hintUsed: false });
});

test('C02 es determinista, tolera snapshots previos y no cambia el objetivo', () => {
  const state = recordActivityResponse({ activityId: 'a1', consecutiveErrors: 2 }, { activityId: 'a1', correct: false });
  const a = chooseActivitySupport(state); const b = chooseActivitySupport(state);
  assert.deepEqual(a, b);
  const alternative = createEasierRepresentation({ id: 'a1', objective: 'tabla-3', payload: { a: 3, b: 2 } });
  assert.deepEqual({ groups: alternative.groups, groupSize: alternative.groupSize, objective: alternative.objective }, { groups: 3, groupSize: 2, objective: 'tabla-3' });
  assert.equal(chooseAdventureSupport({ consecutiveErrors: 2 }).kind, 'guided-help');
  assert.equal(chooseAdventureSupport({ consecutiveErrors: 3, hintUsed: true }).kind, 'alternative-representation');
});
