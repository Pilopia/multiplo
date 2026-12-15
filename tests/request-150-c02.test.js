import test from 'node:test';
import assert from 'node:assert/strict';
import { createActivitySupportState, recordActivityResponse, chooseActivitySupport, acceptActivitySupport, rejectActivitySupport, createEasierRepresentation, getActivitySupportMessage } from '../js/adventure-support.js';
import { chooseAdventureSupport, recordAdventureEvidence, evaluateAdventureMastery, evaluateAdventureProgression } from '../js/adventure-orchestrator.js';
import { createMemoryAssociationActivity, createMemoryAssociationState, selectMemoryCard } from '../js/memory-association-activity.js';
import { createI18nRuntime } from '../js/i18n-contract.js';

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

test('C02 crea alternativas fieles para series, patrones y memoria', () => {
  const series = createEasierRepresentation({ family: 'series-conteo', objective: 'tabla-3', payload: { terms: [3, null, 9], answer: 6, step: 3, direction: 'ascendente', gapIndex: 1 } });
  assert.deepEqual({ family: series.family, step: series.step, terms: series.terms }, { family: 'series-conteo', step: 3, terms: [3, null, 9] });
  const pattern = createEasierRepresentation({ family: 'patrones', objective: 'tabla-4', payload: { variant: 'continue-pattern', terms: [4, 8, null], answer: 12, step: 4, gapIndex: 2 } });
  assert.deepEqual({ family: pattern.family, step: pattern.step, terms: pattern.terms }, { family: 'patrones', step: 4, terms: [4, 8, null] });
  const memory = createEasierRepresentation({ family: 'memoria-asociacion', objective: 'tabla-2', payload: { relation: 'group-sum', pairCount: 1, pairs: [{ pairId: 'p1', a: 2, b: 3, cards: [{ kind: 'group', text: '2 grupos de 3' }, { kind: 'sum', text: '3 + 3 = 6' }] }] } });
  assert.equal(memory.pairs[0].pairId, 'p1');
  assert.equal(createEasierRepresentation({ family: 'desconocida', payload: {} }), null);
});

test('C02 genera pistas y narración específicas desde el payload de cada familia', () => {
  const runtime = createI18nRuntime();
  assert.deepEqual(getActivitySupportMessage({ family: 'series-conteo', payload: { step: -3 } }), { key: 'adventure.support.hint.series', parameters: { step: 3 } });
  const recognizeHint = getActivitySupportMessage({ family: 'patrones', payload: { variant: 'recognize-rule', step: 4 } });
  const recognizeAlternative = getActivitySupportMessage({ family: 'patrones', payload: { variant: 'recognize-rule', step: 4 } }, 'alternative');
  assert.deepEqual(recognizeHint, { key: 'adventure.support.hint.patterns', parameters: {} });
  assert.deepEqual(recognizeAlternative, { key: 'adventure.support.alternative.patterns', parameters: {} });
  assert.doesNotMatch(runtime.t(recognizeHint.key, recognizeHint.parameters), /4|\+4/);
  assert.doesNotMatch(runtime.t(recognizeAlternative.key, recognizeAlternative.parameters), /4|\+4/);
  assert.deepEqual(getActivitySupportMessage({ family: 'patrones', payload: { variant: 'continue-pattern', step: 4 } }, 'alternative'), { key: 'adventure.support.alternative.patterns.step', parameters: { step: 4 } });
  assert.deepEqual(getActivitySupportMessage({ family: 'memoria-asociacion', payload: { pairs: [{}, {}] } }), { key: 'adventure.support.hint.memory', parameters: { paircount: 2 } });
  assert.deepEqual(getActivitySupportMessage({ family: 'multiplicacion', payload: { a: 3, b: 2 } }, 'alternative'), { key: 'adventure.support.alternative.text', parameters: { groups: 3, value: 2 } });
});

test('C02 prueba negativa: dos errores reales conservan la actividad y ofrecen ayuda', () => {
  const activity = { id: 'a-negative', objective: 'tabla-3', family: 'multiplicacion' };
  let state = createActivitySupportState({ activityId: activity.id });
  state = recordActivityResponse(state, { activityId: activity.id, correct: false });
  state = recordActivityResponse(state, { activityId: activity.id, correct: false });
  const support = chooseActivitySupport(state);
  assert.equal(activity.id, state.activityId);
  assert.equal(support.type, 'hint');
  assert.notEqual(support.type, 'advance');
  assert.equal(state.hintUsed, false, 'la ayuda todavía debe requerir una decisión explícita');
});

test('C02 no acredita ni progresa evidencia asistida aunque assisted llegue sin otros marcadores', () => {
  const evidence = recordAdventureEvidence([], { id: 'assisted-only', activity: { id: 'a', family: 'multiplicacion', objective: 'tabla-3', table: 3, payload: { a: 3, b: 2, product: 6, expression: '3 × 2' }, evaluable: true }, objective: 'tabla-3', cycleId: 'c02-assisted', attempt: 1, correct: true, firstAttemptCorrect: true, assisted: true, result: 'correct' });
  assert.equal(evidence[0].assisted, true);
  assert.equal(evidence[0].accredited, false);
  assert.equal(evaluateAdventureMastery(evidence, 'tabla-3').autonomous, 0);
  assert.equal(evaluateAdventureProgression({ evidence, table: 3 }).autonomousStreak, 0);
});

test('C02 conserva el acierto de una pareja intermedia de memoria', () => {
  const payload = createMemoryAssociationActivity({ relation: 'group-sum', grade: 'exploración visual', seed: 'c02-memory', table: 3, a: 3, b: 2 });
  const state = createMemoryAssociationState(payload);
  const pair = payload.pairs[0].cards;
  const first = selectMemoryCard(payload, state, pair[0].id);
  const result = selectMemoryCard(payload, state, pair[1].id);
  assert.equal(first.complete, false);
  assert.equal(result.compatible, true);
  assert.equal(result.state.status, 'pending');
});
