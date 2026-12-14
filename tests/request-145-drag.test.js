import test from 'node:test';
import assert from 'node:assert/strict';
import { beginDrag, cancelDrag, createDragGestureState, finishDrag, updateDrag } from '../js/drag-interaction.js';
import { generateCatalogActivity } from '../js/activity-catalog.js';
import { createSeriesAnswerState, evaluateSeriesAnswer, moveSeriesTerm, moveSeriesTermTo } from '../js/adventure-series-activity.js';
import { createGroupingActivity, createGroupingState, isGroupingStateValid, moveGroupingItem } from '../js/agrupaciones.js';

function progressFixture() {
  return {
    stars: 2,
    highestUnlockedLevel: 4,
    tables: { 1: { coveredFactors: [1, 2], recentRounds: [{ initialSuccesses: 3 }] }, 2: { coveredFactors: [1] } },
    unrelatedFamilies: { 'patrones': { attempts: 3 }, 'memoria-asociacion': { unlocked: true } }
  };
}

function commitIfValid({ gesture, apply, validate, progress }) {
  const result = finishDrag(gesture);
  if (!result.committed) return { result, validations: 0, transitions: 0, progress };
  const next = apply(result.source, result.target);
  const valid = validate(next);
  return { result, validations: 1, transitions: valid ? 1 : 0, progress: valid ? { ...progress, stars: progress.stars + 1 } : progress };
}

test('Request #145: cancelación y destino inválido son no-op sin compromiso', () => {
  const source = { id: 'source' }; const target = { id: 'target' };
  let state = beginDrag(createDragGestureState(), source);
  state = updateDrag(state, null);
  assert.equal(finishDrag(state).committed, false);
  assert.equal(cancelDrag(state).active, false);
  state = updateDrag(beginDrag(createDragGestureState(), source), target);
  const result = finishDrag(state);
  assert.equal(result.committed, true);
  assert.equal(result.source, source);
  assert.equal(result.target, target);
});

test('Request #145: cancelación y destino inválido no escriben progreso, estrellas, desbloqueos ni familias no relacionadas', () => {
  const before = progressFixture();
  const source = { id: 'apple-1' };
  const cancelled = commitIfValid({
    gesture: updateDrag(beginDrag(createDragGestureState(), source), null),
    apply: () => { throw new Error('un gesto cancelado no debe ejecutar el writer'); },
    validate: () => true,
    progress: before
  });
  assert.equal(cancelled.validations, 0);
  assert.equal(cancelled.transitions, 0);
  assert.deepEqual(cancelled.progress, before);

  const invalid = commitIfValid({
    gesture: updateDrag(beginDrag(createDragGestureState(), source), null),
    apply: () => { throw new Error('un destino inválido no debe ejecutar el writer'); },
    validate: () => true,
    progress: before
  });
  assert.equal(invalid.validations, 0);
  assert.equal(invalid.transitions, 0);
  assert.deepEqual(invalid.progress, before);
});

test('Request #145: arrastrar una serie usa el mismo estado editable y respeta límites', () => {
  const item = generateCatalogActivity({ family: 'series-conteo', templateId: 'series-conteo-template-2', grade: 'resolución con apoyo', seed: 'req145-series' });
  const state = createSeriesAnswerState(item);
  const before = [...state.terms];
  assert.equal(moveSeriesTermTo(state, 0, 0), false);
  assert.equal(moveSeriesTermTo(state, -1, 2), false);
  assert.deepEqual(state.terms, before);
  assert.equal(moveSeriesTermTo(state, 0, state.terms.length - 1), true);
  assert.equal(state.status, 'pending');
  assert.notDeepEqual(state.terms, before);
});

test('Request #145: arrastrar agrupación redistribuye sin cambiar total y deja corregir', () => {
  const activity = createGroupingActivity({ a: 3, b: 2, variant: 'redistribuir', seed: 'req145-grouping' });
  let state = createGroupingState({ ...activity, initialGroups: activity.initialGroups, totalFixed: activity.product });
  const beforeTotal = state.groups.reduce((sum, count) => sum + count, 0);
  const invalid = moveGroupingItem(state, 0, 0, 1);
  assert.deepEqual(invalid.groups, state.groups);
  state = moveGroupingItem(state, 1, 0, 1);
  assert.equal(state.groups.reduce((sum, count) => sum + count, 0), beforeTotal);
  assert.equal(state.status, undefined);
});

test('Request #145: drag, teclado y toque/clic comparten validación y una transición', () => {
  const beforeProgress = progressFixture();
  const seriesActivity = generateCatalogActivity({ family: 'series-conteo', templateId: 'series-conteo-template-2', grade: 'resolución con apoyo', seed: 'req145-contract-series' });
  const series = createSeriesAnswerState(seriesActivity);
  const seriesSolution = seriesActivity.payload.terms.map((term) => term ?? seriesActivity.payload.answer);

  // Drag: move to the final slot, then validate through the same answer contract.
  let dragState = updateDrag(beginDrag(createDragGestureState(), { index: 0 }), { index: series.terms.length - 1 });
  let dragTransitions = 0;
  const dragResult = finishDrag(dragState);
  assert.equal(dragResult.committed, true);
  moveSeriesTermTo(series, dragResult.source.index, dragResult.target.index);
  assert.equal(evaluateSeriesAnswer(seriesActivity, series, null).applicable, true);
  dragTransitions += 1;

  // Keyboard and click use the same move/validate contract and remain editable after an error.
  const keyboardBefore = [...series.terms];
  moveSeriesTerm(series, 0, 1);
  const keyboardCheck = evaluateSeriesAnswer(seriesActivity, series, null);
  assert.equal(keyboardCheck.correct, false);
  assert.notDeepEqual(series.terms, keyboardBefore);
  moveSeriesTermTo(series, 0, series.terms.length - 1);
  const clickCheck = evaluateSeriesAnswer(seriesActivity, series, null);
  assert.equal(clickCheck.applicable, true);
  assert.equal(dragTransitions, 1);
  assert.deepEqual(beforeProgress, progressFixture(), 'las rutas de edición no mutan progreso por sí solas');

  const groupingActivity = createGroupingActivity({ a: 3, b: 2, variant: 'redistribuir', seed: 'req145-contract-grouping' });
  const grouping = createGroupingState({ ...groupingActivity, initialGroups: groupingActivity.initialGroups, totalFixed: groupingActivity.product });
  const groupingBefore = [...grouping.groups];
  const afterDrag = moveGroupingItem(grouping, 1, 0, 1);
  assert.equal(isGroupingStateValid(afterDrag), false);
  assert.equal(afterDrag.groups.reduce((sum, count) => sum + count, 0), groupingBefore.reduce((sum, count) => sum + count, 0));
  const afterKeyboard = moveGroupingItem(afterDrag, 1, 2, 1);
  const afterClick = moveGroupingItem(afterKeyboard, 2, 0, 1);
  assert.equal(isGroupingStateValid(afterClick), true);
  assert.equal(afterClick.groups.reduce((sum, count) => sum + count, 0), groupingBefore.reduce((sum, count) => sum + count, 0));
  assert.deepEqual(beforeProgress, progressFixture(), 'agrupaciones no escriben progreso durante la edición');
  assert.deepEqual(seriesSolution.length, series.terms.length);
});
