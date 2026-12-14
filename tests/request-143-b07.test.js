import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MULTIPLICATION_REPRESENTATION_GRADES, createMultiplicationRepresentationActivity,
  evaluateMultiplicationRepresentation, validateMultiplicationRepresentationPayload
} from '../js/multiplication-representation-activity.js';
import { ACTIVITY_CATALOG, generateCatalogActivity, validateActivity } from '../js/activity-catalog.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';

test('Request #143 B07: las plantillas y metadatos españoles están en el catálogo', () => {
  const family = ACTIVITY_CATALOG.find((entry) => entry.family === 'multiplicacion');
  assert.deepEqual(family.templates.slice(1).map((template) => template.id), ['multiplicacion-template-2', 'multiplicacion-template-3']);
  for (const templateId of ['multiplicacion-template-2', 'multiplicacion-template-3']) {
    const activity = generateCatalogActivity({ family: 'multiplicacion', templateId, grade: 'resolución con apoyo', seed: 'catalog-b07', table: 3 });
    assert.doesNotThrow(() => validateActivity(activity));
    assert.equal(activity.payload.grade, 'resolución con apoyo');
    assert.ok(activity.payload.guidance && activity.payload.feedback.correct && activity.payload.hints.length >= 0);
    assert.match(activity.payload.accessibleAlternative, /teclado|toque|clic/);
  }
});

test('Request #143 B07: objetivo, orden y opciones son deterministas en factores 1..10', () => {
  for (const templateId of ['multiplicacion-template-2', 'multiplicacion-template-3']) {
    const first = createMultiplicationRepresentationActivity({ templateId, seed: 'same', table: 4 });
    assert.deepEqual(first, createMultiplicationRepresentationActivity({ templateId, seed: 'same', table: 4 }));
    assert.ok(first.a >= 1 && first.a <= 10 && first.b >= 1 && first.b <= 10);
    assert.equal(first.options.filter((option) => option.valid).length, 1);
    assert.equal(validateMultiplicationRepresentationPayload(first, templateId), true);
  }
});

test('Request #143 B07: rechaza dos soluciones y conmutada válida', () => {
  const operation = createMultiplicationRepresentationActivity({ templateId: 'multiplicacion-template-2', seed: 'negative', a: 3, b: 4 });
  assert.equal(validateMultiplicationRepresentationPayload({ ...operation, options: [...operation.options, operation.options[0]] }, operation.templateId), false);
  const expression = createMultiplicationRepresentationActivity({ templateId: 'multiplicacion-template-3', seed: 'negative', a: 3, b: 2 });
  const ambiguous = { ...expression, options: expression.options.map((option) => option.id === 'reverse' ? { ...option, groups: 3, groupSize: 2 } : option) };
  assert.equal(validateMultiplicationRepresentationPayload(ambiguous, expression.templateId), false);
  const activity = { family: 'multiplicacion', templateId: expression.templateId, interaction: 'multiplication-expression-choice-v1', payload: expression };
  assert.equal(evaluateMultiplicationRepresentation(activity, 'reverse').correct, false);
  assert.equal(evaluateMultiplicationRepresentation(activity, 'valid').correct, true);
});

test('Request #143 B07: los grados solo cambian guía, complejidad y apoyos', () => {
  const variants = Object.keys(MULTIPLICATION_REPRESENTATION_GRADES).map((grade) => createMultiplicationRepresentationActivity({ templateId: 'multiplicacion-template-3', grade, seed: 'grades', a: 3, b: 2 }));
  assert.deepEqual(variants.map((item) => item.product), [6, 6, 6]);
  assert.deepEqual(variants.map((item) => item.expression), ['3 × 2', '3 × 2', '3 × 2']);
  assert.deepEqual(variants.map((item) => item.complexity), [1, 2, 3]);
  assert.ok(variants.every((item) => !('timeLimit' in item) && !('speed' in item) && !('penalty' in item)));
});

test('Request #143 B07: solo payload completo v2 se integra en Aventura', () => {
  const plan = generateAdventurePlan({ seed: 'b07-plan', table: 3, counts: { warming: 1, practice: 3, closing: 1 }, includeB07: true });
  const b07 = plan.activities.filter((item) => item.templateId === 'multiplicacion-template-2' || item.templateId === 'multiplicacion-template-3');
  assert.equal(b07.length, 2);
  assert.ok(b07.every((item) => item.optional === false && item.interaction.endsWith('-choice-v1')));
  const historical = { family: 'multiplicacion', templateId: 'multiplicacion-template-2', interaction: 'multiplication-operation-choice-v1', payload: { a: 3, b: 2 } };
  assert.equal(evaluateMultiplicationRepresentation(historical).applicable, false);
});

test('Request #143 B07: 3 grupos de 2 acepta 3×2 y no pide el producto', () => {
  const activity = generateCatalogActivity({ family: 'multiplicacion', templateId: 'multiplicacion-template-3', seed: '3x2', a: 3, b: 2 });
  assert.equal(activity.payload.options.find((option) => option.valid).expression, '3 × 2');
  assert.equal(evaluateMultiplicationRepresentation({ ...activity, payload: { ...activity.payload, templateId: activity.templateId } }, 'valid').correct, true);
  assert.equal(evaluateMultiplicationRepresentation(activity, 'reverse').correct, false);
});
