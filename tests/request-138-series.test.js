import test from 'node:test';
import assert from 'node:assert/strict';
import { generateCatalogActivity } from '../js/activity-catalog.js';
import {
  completeSeriesPayload,
  createSeriesAnswerState,
  createSeriesOptions,
  evaluateSeriesAnswer,
  isSupportedSeriesActivity,
  moveSeriesTerm
} from '../js/adventure-series-activity.js';

const activity = (templateId, seed) => generateCatalogActivity({
  family: 'series-conteo', templateId, grade: 'resolución con apoyo', seed
});

test('B02 consume el hueco final real y ofrece una solución única', () => {
  const item = activity('series-conteo-template-1', 'request-138-final');
  const state = createSeriesAnswerState(item);
  assert.equal(isSupportedSeriesActivity(item), true);
  assert.equal(item.payload.gapIndex, item.payload.terms.length - 1);
  assert.deepEqual(createSeriesOptions(item.payload).filter((value) => value === item.payload.answer), [item.payload.answer]);
  assert.equal(evaluateSeriesAnswer(item, state, item.payload.answer).correct, true);
  assert.equal(evaluateSeriesAnswer(item, state, item.payload.answer - item.payload.step).correct, false);
});

test('B02 completa un hueco interior distinto de la posición 1', () => {
  const item = activity('series-conteo-template-3', 'request-138-interior');
  const state = createSeriesAnswerState(item);
  assert.ok(item.payload.gapIndex > 0);
  assert.equal(completeSeriesPayload(item.payload)[item.payload.gapIndex], item.payload.answer);
  assert.equal(evaluateSeriesAnswer(item, state, item.payload.answer).correct, true);
  assert.equal(evaluateSeriesAnswer(item, state, item.payload.answer + item.payload.step).correct, false);
});

test('B02 conserva un orden descendente incompleto y solo acepta el orden total', () => {
  const item = activity('series-conteo-template-2', 'request-138-descending');
  const state = createSeriesAnswerState(item);
  assert.equal(item.payload.direction, 'descendente');
  assert.notDeepEqual(state.terms, completeSeriesPayload(item.payload));
  const before = [...state.terms];
  assert.equal(evaluateSeriesAnswer(item, state, null).correct, false);
  assert.deepEqual(state.terms, before);
  for (let index = 0; index < state.terms.length; index += 1) {
    const target = completeSeriesPayload(item.payload).indexOf(state.terms[index]);
    while (index < target) { moveSeriesTerm(state, target - 1, 1); break; }
  }
  state.terms = completeSeriesPayload(item.payload);
  assert.equal(evaluateSeriesAnswer(item, state, null).correct, true);
});

test('B02 limita movimientos y mantiene el estado editable tras un error', () => {
  const item = activity('series-conteo-template-2', 'request-138-controls');
  const state = createSeriesAnswerState(item);
  const selected = state.terms.indexOf(state.terms[0]);
  assert.equal(moveSeriesTerm(state, selected, -1), false);
  const termsAfterBoundary = [...state.terms];
  assert.equal(evaluateSeriesAnswer(item, state, null).correct, false);
  assert.deepEqual(state.terms, termsAfterBoundary);
  assert.equal(state.status, 'pending');
});
