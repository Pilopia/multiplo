import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGroupingState, groupingSnapshot, changeGroupCount, changeSelectedGroupItems,
  toggleGroupingOrientation, resetGrouping, setGroupingTarget
} from '../js/agrupaciones.js';

test('Request #12: calcula 3×2, 2×3 y límites sin mutar el objetivo', () => {
  let state = createGroupingState({ a: 3, b: 2, initialItems: 2 });
  assert.equal(groupingSnapshot(state).total, 6);
  assert.equal(groupingSnapshot(state).repeatedSum, '2 + 2 + 2 = 6');
  assert.equal(groupingSnapshot(state).isExact, true);
  state = toggleGroupingOrientation(state);
  assert.deepEqual(groupingSnapshot(state).array, { rows: 2, columns: 3, orientation: 'columns' });
  assert.equal(`${groupingSnapshot(state).array.rows} filas de ${groupingSnapshot(state).array.columns} columnas`, '2 filas de 3 columnas');
  assert.equal(state.a, 3); assert.equal(state.b, 2); assert.equal(groupingSnapshot(state).total, 6);
});

test('Request #12: rechaza grupos desiguales aunque el total sea seis', () => {
  const state = { ...createGroupingState({ a: 3, b: 2 }), groups: [1, 2, 3] };
  const snapshot = groupingSnapshot(state);
  assert.equal(snapshot.total, 6); assert.equal(snapshot.isExact, false);
});

test('Request #12: respeta límites de grupos y elementos, incluido 1×1 y 10×10', () => {
  let state = createGroupingState({ a: 1, b: 1, initialItems: 0 });
  state = changeSelectedGroupItems(state, -1); assert.deepEqual(state.groups, [0]);
  state = changeSelectedGroupItems(state, 20); assert.deepEqual(state.groups, [10]);
  state = setGroupingTarget(state, 10, 10); assert.equal(state.groups.length, 10);
  state = { ...state, groups: Array(10).fill(10) }; assert.equal(groupingSnapshot(state).total, 100);
  state = changeGroupCount(state, 20); assert.equal(state.groups.length, 10);
  state = resetGrouping(state); assert.equal(groupingSnapshot(state).total, 0);
});
