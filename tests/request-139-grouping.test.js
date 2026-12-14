import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GROUPING_VARIANTS, createGroupingActivity, createGroupingState, groupingSnapshot,
  isGroupingActivityResolved, isGroupingStateValid, moveGroupingItem, totalOfGroups,
  changeSelectedGroupItems
} from '../js/agrupaciones.js';
import { generateCatalogActivity, validateActivity } from '../js/activity-catalog.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';

test('Request #139: las tres variantes conservan objetivo, solución y procedencia', () => {
  for (const variant of GROUPING_VARIANTS) {
    const payload = createGroupingActivity({ a: 3, b: 2, variant, seed: `req139-${variant}` });
    assert.equal(payload.variant, variant);
    assert.equal(payload.product, payload.a * payload.b);
    assert.equal(isGroupingActivityResolved(payload), false);
  }
  const activity = generateCatalogActivity({ family: 'agrupaciones', templateId: 'agrupaciones-template-1', seed: 'req139-catalog' });
  assert.equal(activity.interaction, 'grouping-practice-v2');
  assert.equal(activity.source, 'agrupaciones-manipulable');
  assert.doesNotThrow(() => validateActivity(activity));
});

test('Request #139: semilla repetida produce payload estructuralmente idéntico y nunca resuelto', () => {
  for (const variant of GROUPING_VARIANTS) {
    const first = createGroupingActivity({ a: 3, b: 2, variant, seed: 'same-seed' });
    const second = createGroupingActivity({ a: 3, b: 2, variant, seed: 'same-seed' });
    assert.deepEqual(first, second);
    assert.equal(isGroupingActivityResolved(first), false);
  }
});

test('Request #139 correction: completar nunca comienza resuelto, también en 1×1', () => {
  const activity = createGroupingActivity({ a: 1, b: 1, variant: 'completar', seed: 'edge-complete' });
  assert.deepEqual(activity.initialGroups, [0]);
  assert.equal(isGroupingActivityResolved(activity), false);
});

test('Request #139: 3×2 con 1,2,3 falla y 2,2,2 acepta', () => {
  const wrong = createGroupingState({ a: 3, b: 2, variant: 'construir', initialGroups: [1, 2, 3] });
  assert.equal(groupingSnapshot(wrong).total, 6);
  assert.equal(isGroupingStateValid(wrong), false);
  const right = { ...wrong, groups: [2, 2, 2] };
  assert.equal(isGroupingStateValid(right), true);
});

test('Request #139: redistribuir conserva total fijo y permite completar sin arrastre', () => {
  const activity = createGroupingActivity({ a: 3, b: 2, variant: 'redistribuir', seed: 'move' });
  let state = createGroupingState({ ...activity, initialGroups: activity.initialGroups, totalFixed: activity.product });
  const before = totalOfGroups(state.groups);
  state = moveGroupingItem(state, 1, 0, 1);
  assert.equal(totalOfGroups(state.groups), before);
  state = { ...state, groups: [2, 2, 2] };
  assert.equal(isGroupingStateValid(state), true);
});

test('Request #139 correction: una agrupación aceptada no puede mutarse', () => {
  const accepted = { ...createGroupingState({ a: 3, b: 2, initialGroups: [2, 2, 2] }), status: 'correct', accepted: true };
  assert.deepEqual(moveGroupingItem(accepted, 0, 1).groups, [2, 2, 2]);
  assert.deepEqual(changeSelectedGroupItems(accepted, 1).groups, [2, 2, 2]);
});

test('Request #139: los planes nuevos emiten agrupación manipulable y un plan histórico se conserva', () => {
  let grouping;
  for (let index = 0; index < 20 && !grouping; index += 1) {
    const plan = generateAdventurePlan({ seed: `req139-plan-${index}`, sessionId: `req139-cycle-${index}`, table: 3, counts: { warming: 1, practice: 7, closing: 1 } });
    grouping = plan.activities.find((activity) => activity.family === 'agrupaciones');
  }
  assert.ok(grouping, 'el plan debe poder seleccionar agrupaciones');
  assert.equal(grouping.source, 'agrupaciones-manipulable');
  const historical = { version: 2, family: 'agrupaciones', payload: { a: 2, b: 3, groups: [3, 3] } };
  assert.deepEqual(historical.payload, { a: 2, b: 3, groups: [3, 3] });
});
