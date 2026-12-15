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

test('C02 cierra ofertas y reinicia errores al resolver la actividad', () => {
  let state = createActivitySupportState({ activityId: 'a1' });
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  state = acceptActivitySupport(state, 'hint');
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  assert.equal(state.alternativeOffered, true);
  state = recordActivityResponse(state, { activityId: 'a1', correct: true });
  assert.equal(state.consecutiveErrors, 0);
  assert.equal(state.hintOffered, false);
  assert.equal(state.alternativeOffered, false);
  assert.equal(chooseActivitySupport(state).type, null);
});

test('C02 rechazar alternativa es un disparador único y la solicitud explícita conserva su motivo', () => {
  let state = createActivitySupportState({ activityId: 'a1' });
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  state = acceptActivitySupport(state, 'hint');
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  state = rejectActivitySupport(state, 'alternative');
  state = recordActivityResponse(state, { activityId: 'a1', correct: false });
  assert.equal(state.alternativeDismissed, true);
  assert.equal(chooseActivitySupport(state).type, null);
  assert.equal(chooseAdventureSupport({ helpRequested: true }).reason, 'solicitud-explicita');
});

test('C02 crea una representación visual alternativa por familia sin cambiar objetivo', () => {
  const representation = createEasierRepresentation({ family: 'sumas-repetidas', objective: 'tabla-4', payload: { groups: 3, value: 4 } });
  assert.equal(representation.helped, true);
  assert.equal(representation.objective, 'tabla-4');
  assert.equal(representation.visualGroups.length, 3);
  assert.equal(representation.visualGroups[0].length, 4);
});
