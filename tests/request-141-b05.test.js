import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PATTERN_VARIANTS, PATTERN_GRADE_LENGTHS, createPatternRuleOptions,
  evaluatePatternAction, generatePatternPayload, validatePatternFinalTerm,
  validatePatternInteriorTerm, validatePatternPayload, validatePatternRuleSelection
} from '../js/pattern-activity.js';
import { generateCatalogActivity, validateActivity } from '../js/activity-catalog.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';

test('Request #141 B05: las tres variantes son deterministas y usan longitud 4/5/6', () => {
  for (const variant of PATTERN_VARIANTS) for (const [grade, length] of Object.entries(PATTERN_GRADE_LENGTHS)) {
    const first = generatePatternPayload({ variant, grade, seed: 'b05-fixed' });
    assert.deepEqual(first, generatePatternPayload({ variant, grade, seed: 'b05-fixed' }));
    assert.equal(first.terms.length, length);
    assert.ok(first.terms.filter((term) => term === null).length === (variant === 'recognize-rule' ? 0 : 1));
    assert.ok(first.terms.filter((term) => term !== null).every((term) => term >= 1 && term <= 100));
    assert.equal(validatePatternPayload(first), true);
  }
});

test('Request #141 B05: reconocer ofrece exactamente tres reglas y solo una es válida', () => {
  const payload = generatePatternPayload({ variant: 'recognize-rule', grade: 'exploración visual', seed: 'rules' });
  assert.equal(payload.options.length, 3);
  assert.equal(new Set(payload.options).size, 3);
  assert.equal(payload.options.filter((rule) => validatePatternRuleSelection(payload, rule)).length, 1);
  assert.equal(validatePatternRuleSelection(payload, '+999'), false);
  assert.equal(validatePatternPayload({ ...payload, options: ['+2', '+2', '+3'] }), false);
});

test('Request #141 B05: cada validador usa la acción visible y rechaza payload manipulado', () => {
  const continuation = generatePatternPayload({ variant: 'continue-pattern', grade: 'resolución con apoyo', seed: 'continue' });
  const interior = generatePatternPayload({ variant: 'interior-gap', grade: 'autónoma', seed: 'interior' });
  assert.equal(validatePatternFinalTerm(continuation, continuation.answer - continuation.step), false);
  assert.equal(validatePatternFinalTerm(continuation, continuation.answer), true);
  assert.equal(validatePatternInteriorTerm(interior, interior.answer + interior.step), false);
  assert.equal(validatePatternInteriorTerm(interior, interior.answer), true);
  assert.deepEqual(evaluatePatternAction({ ...continuation, answer: continuation.answer + 1 }, { value: continuation.answer }), { applicable: false, correct: false });
  assert.deepEqual(evaluatePatternAction({ ...continuation, terms: continuation.terms.map((term, i) => i === 0 ? null : term) }, { value: continuation.answer }), { applicable: false, correct: false });
});

test('Request #141 B05: el catálogo integra patrones sin cambiar Series/conteo', () => {
  const pattern = generateCatalogActivity({ family: 'patrones', templateId: 'patrones-template-3', grade: 'autónoma', seed: 'catalog' });
  const series = generateCatalogActivity({ family: 'series-conteo', templateId: 'series-conteo-template-1', grade: 'autónoma', seed: 'catalog' });
  assert.equal(pattern.payload.variant, 'interior-gap');
  assert.doesNotThrow(() => validateActivity(pattern));
  assert.equal(series.payload.terms.length, 4);
  assert.equal(Object.hasOwn(series.payload, 'variant'), false);
});

test('Request #141 B05: la ruta normal puede reservar las tres variantes fuera de dominio', () => {
  const plan = generateAdventurePlan({ seed: 'b05-normal', table: 2, counts: { warming: 1, practice: 6, closing: 1 }, includePatterns: true });
  assert.deepEqual(plan.activities.filter((item) => item.family === 'patrones').map((item) => item.payload.variant), PATTERN_VARIANTS);
  assert.ok(plan.activities.filter((item) => item.family === 'patrones').every((item) => item.optional === false));
});
