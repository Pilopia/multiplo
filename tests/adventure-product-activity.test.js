import test from 'node:test';
import assert from 'node:assert/strict';
import { generateMultiplicationChoiceActivity } from '../js/activity-catalog.js';
import { evaluateProductAnswer, isSupportedProductActivity } from '../js/adventure-product-activity.js';

function productActivity(phase = 'practice', index = 2) {
  const payload = generateMultiplicationChoiceActivity({ table: 2, seed: 'a02-fixed' });
  return { id: `a02-${phase}-${index}`, family: 'multiplicacion', templateId: 'multiplicacion-template-1', interaction: 'multiplication-choice-v1', phase, index, payload };
}

test('A02 reconoce producto por contrato, no por fase ni índice', () => {
  for (const [phase, index] of [['warming', 0], ['practice', 2], ['closing', 6]]) assert.equal(isSupportedProductActivity(productActivity(phase, index), 2), true);
  assert.equal(isSupportedProductActivity(productActivity('practice', 2), 1), false);
});

test('A02 conserva opciones y respuesta deterministas durante fallo y reintento', () => {
  const activity = productActivity('practice', 2);
  const options = [...activity.payload.options];
  const wrong = options.find((value) => value !== activity.payload.product);
  assert.deepEqual(evaluateProductAnswer(activity, wrong), { applicable: true, correct: false, answer: activity.payload.product });
  assert.deepEqual(evaluateProductAnswer(activity, activity.payload.product), { applicable: true, correct: true, answer: activity.payload.product });
  assert.deepEqual(activity.payload.options, options);
});

test('A02 no reclasifica familias, planes históricos ni payloads incompletos', () => {
  const product = productActivity('practice', 2);
  const grouping = { ...product, family: 'agrupaciones', templateId: 'agrupaciones-template-1', interaction: undefined, payload: { a: 2, b: 4, groups: [4, 4] } };
  const incomplete = { ...product, payload: { a: 2, b: 4, expression: '2 × 4' } };
  assert.equal(isSupportedProductActivity(grouping), false);
  assert.equal(isSupportedProductActivity(incomplete), false);
  assert.equal(isSupportedProductActivity(product, 1), false);
  assert.equal(evaluateProductAnswer(grouping, 8).applicable, false);
});
