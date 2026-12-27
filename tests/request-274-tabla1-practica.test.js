import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  TABLA_1_ALL_FACTORS,
  createEmptyTabla1Coverage,
  getPendingTabla1Factors,
  isDirectTabla1MultiplicationEvidence,
  isTabla1PracticeComplete,
  readTabla1Coverage,
  recordTabla1CommuteCompleted,
  recordTabla1IntroCompleted,
  recordTabla1MultiplicationCoverage
} from '../js/tabla-1-coverage.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

test('Cobertura #274: introCompleted y commuteCompleted son independientes y por perfil', () => {
  const storage = createMemoryStorage();
  const initial = readTabla1Coverage(storage, 'guest');
  assert.deepEqual(initial, createEmptyTabla1Coverage('guest'));

  const afterIntro = recordTabla1IntroCompleted(storage, 'guest');
  assert.equal(afterIntro.introCompleted, true);
  assert.equal(afterIntro.commuteCompleted, false);

  // Otro perfil permanece aislado
  const otherProfile = readTabla1Coverage(storage, 'nina-2');
  assert.equal(otherProfile.introCompleted, false);
  assert.equal(otherProfile.commuteCompleted, false);

  const afterCommute = recordTabla1CommuteCompleted(storage, 'guest');
  assert.equal(afterCommute.introCompleted, true);
  assert.equal(afterCommute.commuteCompleted, true);
});

test('Cobertura #274: sólo la multiplicación directa 1 × b acredita cobertura (sin conteos, patrones ni sumas)', () => {
  const storage = createMemoryStorage();

  const nonMultiplyingFamilies = ['series-conteo', 'patrones', 'sumas-repetidas', 'agrupaciones', 'memoria-asociacion', 'tabla-1-scene', 'tabla-1-commute'];
  for (const family of nonMultiplyingFamilies) {
    assert.equal(isDirectTabla1MultiplicationEvidence({ family, payload: { a: 1, b: 3 } }, { correct: true }), false);
    recordTabla1MultiplicationCoverage(storage, 'guest', { family, payload: { a: 1, b: 3 } }, { correct: true });
  }
  assert.deepEqual(readTabla1Coverage(storage, 'guest').coveredFactors, []);

  // Error sin corregir no acredita
  recordTabla1MultiplicationCoverage(storage, 'guest', { family: 'multiplicacion', payload: { a: 1, b: 4 } }, { correct: false });
  assert.deepEqual(readTabla1Coverage(storage, 'guest').coveredFactors, []);

  // Acierto tras corregir (firstAttemptCorrect: false) sí completa la práctica
  recordTabla1MultiplicationCoverage(storage, 'guest', { family: 'multiplicacion', payload: { a: 1, b: 4 } }, { correct: true, firstAttemptCorrect: false });
  assert.deepEqual(readTabla1Coverage(storage, 'guest').coveredFactors, [4]);

  // Tabla distinta de 1 no acredita cobertura de Tabla del 1
  recordTabla1MultiplicationCoverage(storage, 'guest', { family: 'multiplicacion', payload: { a: 2, b: 5 } }, { correct: true });
  assert.deepEqual(readTabla1Coverage(storage, 'guest').coveredFactors, [4]);

  // Completar los 10 factores
  for (const b of TABLA_1_ALL_FACTORS) {
    recordTabla1MultiplicationCoverage(storage, 'guest', { family: 'multiplicacion', payload: { a: 1, b } }, { correct: true });
  }
  const full = readTabla1Coverage(storage, 'guest');
  assert.deepEqual(full.coveredFactors, TABLA_1_ALL_FACTORS);
  assert.deepEqual(getPendingTabla1Factors(full), []);
  assert.equal(isTabla1PracticeComplete(full), true);
});

test('Orquestador #274: transición exacta #262 -> #272 -> práctica 1 × b priorizando pendientes y sin sumas/series heredadas', () => {
  // Caso 1: !introCompleted -> inicia en #262 seguido de #272 y 1 × b
  const plan1 = generateAdventurePlan({
    seed: 'req274-c1',
    table: 1,
    includeTabla1Practice: true,
    tabla1Coverage: { introCompleted: false, commuteCompleted: false, coveredFactors: [] }
  });
  assert.equal(plan1.activities[0].templateId, 'tabla-1-scene-v1');
  assert.equal(plan1.activities[1].templateId, 'tabla-1-commute-v1');
  assert.ok(plan1.activities.slice(2).every((a) => a.family === 'multiplicacion' && a.payload.a === 1 && a.payload.world === 'mundo-manzana'));

  // Caso 2: introCompleted && !commuteCompleted -> omite #262 y ofrece #272 al inicio
  const plan2 = generateAdventurePlan({
    seed: 'req274-c2',
    table: 1,
    includeTabla1Practice: true,
    tabla1Coverage: { introCompleted: true, commuteCompleted: false, coveredFactors: [] }
  });
  assert.equal(plan2.activities.some((a) => a.templateId === 'tabla-1-scene-v1'), false);
  assert.equal(plan2.activities[0].templateId, 'tabla-1-commute-v1');
  assert.ok(plan2.activities.slice(1).every((a) => a.family === 'multiplicacion' && a.payload.a === 1));

  // Caso 3: introCompleted && commuteCompleted -> omite ambos y prioriza factores pendientes
  const plan3 = generateAdventurePlan({
    seed: 'req274-c3',
    table: 1,
    includeTabla1Practice: true,
    tabla1Coverage: { introCompleted: true, commuteCompleted: true, coveredFactors: [1, 2, 3, 4, 5] }
  });
  assert.equal(plan3.activities.some((a) => a.templateId === 'tabla-1-scene-v1' || a.templateId === 'tabla-1-commute-v1'), false);
  assert.equal(plan3.activities.length, 5);
  const factors = plan3.activities.map((a) => a.payload.b).sort((a, b) => a - b);
  assert.deepEqual(factors, [6, 7, 8, 9, 10]);
  for (const act of plan3.activities) {
    assert.equal(act.family, 'multiplicacion');
    assert.equal(act.payload.world, 'mundo-manzana');
    assert.equal(act.payload.hideResultUntilAnswered, true);
  }
});

test('Accesibilidad #274: escenas de Mundo Manzana no exponen alt="Fola"', () => {
  const root = process.cwd();
  const sceneJs = fs.readFileSync(path.join(root, 'js/tabla-1-scene.js'), 'utf8');
  const commuteJs = fs.readFileSync(path.join(root, 'js/tabla-1-commute-scene.js'), 'utf8');
  assert.equal(/alt\s*=\s*["']Fola["']/i.test(sceneJs), false);
  assert.equal(/alt\s*=\s*["']Fola["']/i.test(commuteJs), false);
});
