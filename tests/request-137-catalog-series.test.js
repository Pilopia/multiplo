import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVITY_GRADES,
  generateCatalogActivity,
  validateActivity,
  validateSeriesActivity
} from '../js/activity-catalog.js';

const series = (templateId, grade, seed) => generateCatalogActivity({
  family: 'series-conteo', templateId, grade, seed
});

test('Request #137: 100 semillas descendentes por grado conservan dirección, hueco, solución y rango', () => {
  for (const grade of ACTIVITY_GRADES) {
    for (let seed = 0; seed < 100; seed += 1) {
      const activity = series('series-conteo-template-2', grade, `request-137:${grade}:${seed}`);
      const { terms, answer, step, direction, gapIndex } = activity.payload;
      const complete = terms.map((term) => term ?? answer);
      assert.equal(direction, 'descendente');
      assert.ok(step < 0);
      assert.ok(complete.every((term) => term >= 1 && term <= 100));
      assert.equal(terms.filter((term) => term === null).length, 1);
      assert.equal(terms[gapIndex], null);
      assert.equal(answer, complete[gapIndex]);
      assert.ok(complete.every((term, index) => index === 0 || term - complete[index - 1] === step));
      assert.doesNotThrow(() => validateActivity(activity));
    }
  }
});

test('Request #137: ascendente final y hueco interior mantienen sus posiciones reales', () => {
  const ascending = series('series-conteo-template-1', 'exploración visual', 'edge-ascending');
  const interior = series('series-conteo-template-3', 'resolución con apoyo', 'edge-interior');
  assert.equal(ascending.payload.gapIndex, ascending.payload.terms.length - 1);
  assert.equal(ascending.payload.terms.at(-1), null);
  assert.equal(interior.payload.direction, 'ascendente');
  assert.ok(interior.payload.gapIndex > 0 && interior.payload.gapIndex < interior.payload.terms.length - 1);
  assert.equal(interior.payload.terms[interior.payload.gapIndex], null);
  for (const activity of [ascending, interior]) assert.doesNotThrow(() => validateActivity(activity));
});

test('Request #137: el validador rechaza dirección, solución y posición de hueco incorrectas', () => {
  const activity = series('series-conteo-template-2', 'autónoma', 'negative-regression');
  const valid = activity.payload;
  assert.equal(validateSeriesActivity(valid), true);
  assert.equal(validateSeriesActivity({ ...valid, direction: 'ascendente' }), false);
  assert.equal(validateSeriesActivity({ ...valid, answer: valid.answer + 1 }), false);
  assert.equal(validateSeriesActivity({ ...valid, gapIndex: valid.gapIndex + 1 }), false);
  assert.equal(validateSeriesActivity({ ...valid, step: Math.abs(valid.step) }), false);
  assert.equal(validateSeriesActivity({ ...valid, terms: valid.terms.map((term, index) => index === 0 ? null : term) }), false);
});

test('Request #137: los grados aplican rangos y apoyo distintos', () => {
  const expected = [
    ['exploración visual', [1, 2], 'guia', true, false, true],
    ['resolución con apoyo', [2, 5], 'pista', false, true, false],
    ['autónoma', [3, 10], 'ninguno', false, true, false]
  ];
  for (const [grade, range, support, guidance, hintAvailable, initialHint] of expected) {
    for (const templateId of ['series-conteo-template-1', 'series-conteo-template-2']) {
      for (let seed = 0; seed < 20; seed += 1) {
        const activity = series(templateId, grade, `difficulty:${seed}`);
        assert.ok(Math.abs(activity.payload.step) >= range[0] && Math.abs(activity.payload.step) <= range[1]);
        assert.equal(activity.payload.support, support);
        assert.equal(activity.payload.guidance, guidance);
        assert.equal(activity.payload.hintAvailable, hintAvailable);
        assert.equal(activity.payload.initialHint, initialHint);
      }
    }
  }
});

test('Request #137: patrones y familias existentes conservan payload, determinismo y validación', () => {
  const pattern = generateCatalogActivity({ family: 'patrones', templateId: 'patrones-template-2', grade: 'autónoma', seed: 'same' });
  const patternAgain = generateCatalogActivity({ family: 'patrones', templateId: 'patrones-template-2', grade: 'autónoma', seed: 'same' });
  assert.deepEqual(pattern, patternAgain);
  assert.equal(pattern.payload.variant, 'continue-pattern');
  assert.equal(pattern.payload.terms.at(-1), null);
  assert.equal(pattern.payload.gapIndex, pattern.payload.terms.length - 1);
  assert.equal(Object.hasOwn(pattern.payload, 'direction'), false);
  for (const family of ['agrupaciones', 'sumas-repetidas', 'multiplicacion', 'memoria-asociacion']) {
    const first = generateCatalogActivity({ family, seed: `request-137:${family}` });
    const second = generateCatalogActivity({ family, seed: `request-137:${family}` });
    assert.deepEqual(first, second);
    assert.doesNotThrow(() => validateActivity(first));
  }
});
