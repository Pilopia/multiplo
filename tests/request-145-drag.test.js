import test from 'node:test';
import assert from 'node:assert/strict';
import { beginDrag, cancelDrag, createDragGestureState, finishDrag, updateDrag } from '../js/drag-interaction.js';
import { generateCatalogActivity } from '../js/activity-catalog.js';
import { createSeriesAnswerState, moveSeriesTermTo } from '../js/adventure-series-activity.js';
import { createGroupingActivity, createGroupingState, moveGroupingItem } from '../js/agrupaciones.js';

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
