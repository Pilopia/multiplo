import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ACTIVITY_CATALOG, ACTIVITY_CATALOG_VERSION, ACTIVITY_GRADES, ACTIVITY_PHASES, ACTIVITY_FAMILIES, generateCatalogActivity, selectCatalogActivities, validateActivity, getCatalogCoverage } from '../js/activity-catalog.js';
import { generateCatalogPlan } from '../js/question-engine.js';

test('AI-03 cubre seis familias, tres plantillas, tres grados y dos mecánicas', () => {
  assert.deepEqual(ACTIVITY_CATALOG.map(({ family }) => family), ACTIVITY_FAMILIES);
  for (const coverage of getCatalogCoverage()) {
    assert.equal(coverage.templates, 3);
    assert.equal(coverage.grades, 3);
    assert.ok(coverage.mechanics >= 2);
    assert.ok(coverage.instances >= 30);
  }
});

test('AI-03 genera y valida instancias reproducibles sin reloj ni azar global', () => {
  const originalRandom = Math.random;
  const originalNow = Date.now;
  Math.random = () => { throw new Error('No se permite azar global'); };
  Date.now = () => { throw new Error('No se permite reloj'); };
  try {
    for (const family of ACTIVITY_FAMILIES) {
      const first = generateCatalogActivity({ family, seed: 'semilla-ai03' });
      const second = generateCatalogActivity({ family, seed: 'semilla-ai03' });
      assert.deepEqual(first, second);
      assert.equal(first.catalogVersion, ACTIVITY_CATALOG_VERSION);
      assert.doesNotThrow(() => validateActivity(first));
    }
  } finally { Math.random = originalRandom; Date.now = originalNow; }
});

test('AI-03 selecciona sin repetir instancia exacta y mantiene fases/grados declarados', () => {
  const plan = selectCatalogActivities({ seed: 'plan-ai03', count: 24 });
  const signatures = plan.map((activity) => JSON.stringify({ family: activity.family, templateId: activity.templateId, grade: activity.grade, payload: activity.payload }));
  assert.equal(new Set(signatures).size, signatures.length);
  assert.ok(plan.every((activity) => ACTIVITY_GRADES.includes(activity.grade) && ACTIVITY_PHASES.includes(activity.phase)));
  assert.notDeepEqual(plan, selectCatalogActivities({ seed: 'otro-plan-ai03', count: 24 }));
});

test('AI-03 no modifica la ronda clásica y ofrece plan separado por snapshot', () => {
  const plan = generateCatalogPlan({ seed: 'snapshot-ai03', count: 6, objective: 'multiplicacion', snapshot: { mode: 'practice' } });
  assert.equal(plan.activities.length, 6);
  assert.equal(plan.catalogVersion, ACTIVITY_CATALOG_VERSION);
  assert.ok(plan.activities.every((activity) => activity.phase === 'entrenamiento'));
});

test('AI-03 genera recurso runtime de textos desde FOLA en español', () => {
  const source = JSON.parse(fs.readFileSync('docs/FOLA_ADVENTURE_CATALOG.json', 'utf8'));
  const runtime = fs.readFileSync('js/fola-adventure-text.js', 'utf8');
  assert.equal(source.language, 'es');
  for (const clip of source.clips.filter((item) => item.id.startsWith('adv_'))) {
    assert.ok(clip.text.trim());
    assert.match(runtime, new RegExp(clip.id));
  }
});

