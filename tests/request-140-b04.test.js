import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REPEATED_SUM_VARIANTS, createRepeatedSumVariantActivity, createRepeatedSumVariantState,
  evaluateRepeatedSumVariant, validateRepeatedSumCompletion, validateRepeatedSumConstruction,
  validateRepeatedSumAssociation
} from '../js/optional-practice.js';
import { generateCatalogActivity, validateActivity } from '../js/activity-catalog.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';

test('Request #140 B04: genera las tres variantes deterministas con factores 1..10', () => {
  for (const variant of REPEATED_SUM_VARIANTS) {
    const first = createRepeatedSumVariantActivity({ groups: 3, value: 4, variant, seed: 'b04-fixed' });
    const second = createRepeatedSumVariantActivity({ groups: 3, value: 4, variant, seed: 'b04-fixed' });
    assert.deepEqual(first, second);
    assert.equal(first.total, 12);
    assert.equal(first.product, 12);
    assert.equal(first.terms.length, 3);
    assert.equal(first.terms.filter((term) => term === null).length, variant === 'completar' ? 1 : 0);
  }
  for (let groups = 2; groups <= 10; groups += 1) for (let value = 1; value <= 10; value += 1) {
    if (groups * value <= 100) assert.doesNotThrow(() => createRepeatedSumVariantActivity({ groups, value, variant: 'asociar' }));
  }
});

test('Request #140 B04: completar usa la elección visible y rechaza 3 para 4 + □ + 4', () => {
  const activity = createRepeatedSumVariantActivity({ groups: 3, value: 4, variant: 'completar' });
  const state = createRepeatedSumVariantState(activity);
  state.selected = 3;
  assert.equal(validateRepeatedSumCompletion(activity, state), false);
  assert.equal(evaluateRepeatedSumVariant(activity, state).correct, false);
  state.selected = 4;
  assert.equal(validateRepeatedSumCompletion(activity, state), true);
});

test('Request #140 B04: construir exige tres términos iguales aunque el total coincida', () => {
  const activity = createRepeatedSumVariantActivity({ groups: 3, value: 4, variant: 'construir' });
  const state = createRepeatedSumVariantState(activity);
  state.terms = [3, 3, 6];
  assert.equal(validateRepeatedSumConstruction(activity, state), false);
  state.terms = [4, 4, 4];
  assert.equal(validateRepeatedSumConstruction(activity, state), true);
});

test('Request #140 B04: asociar valida producto elegido y no un answer inyectado', () => {
  const activity = createRepeatedSumVariantActivity({ groups: 3, value: 4, variant: 'asociar' });
  const state = createRepeatedSumVariantState(activity);
  assert.equal(validateRepeatedSumAssociation(activity, { ...state, selected: 8, answer: 12 }), false);
  assert.equal(validateRepeatedSumAssociation(activity, { ...state, selected: 12 }), true);
});

test('Request #140 B04: las tres plantillas de catálogo exponen variantes válidas y preservan semillas', () => {
  for (const [index, variant] of REPEATED_SUM_VARIANTS.entries()) {
    const first = generateCatalogActivity({ family: 'sumas-repetidas', templateId: `sumas-repetidas-template-${index + 1}`, seed: 'b04-catalog' });
    const second = generateCatalogActivity({ family: 'sumas-repetidas', templateId: `sumas-repetidas-template-${index + 1}`, seed: 'b04-catalog' });
    assert.equal(first.payload.variant, variant);
    assert.deepEqual(first, second);
    assert.doesNotThrow(() => validateActivity(first));
  }
});

test('Request #140 B04: la entrada normal reserva agrupación y las tres variantes', () => {
  const plan = generateAdventurePlan({ seed: 'b04-normal-flow', table: 1, includeGrouping: true, includeRepeatedSums: true });
  const practice = plan.activities.filter((activity) => activity.phase === 'practice');
  assert.equal(practice.some((activity) => activity.family === 'agrupaciones'), true);
  assert.deepEqual(practice.filter((activity) => activity.family === 'sumas-repetidas').map((activity) => activity.payload.variant).sort(), REPEATED_SUM_VARIANTS.slice().sort());
});
