import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTabla1CommuteState,
  placeInCommutePlate,
  joinCommutePlates,
  advanceToCommutePredict,
  answerCommutePredict,
  advanceToCommuteMatch,
  answerCommuteMatch,
  serializeTabla1CommuteState,
  restoreTabla1CommuteState
} from '../js/tabla-1-commute-scene.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';
import { createI18nRuntime } from '../js/i18n-contract.js';

test('Tabla del 1 #272: recorrido completo 6x1 -> 1x6 -> predecir4 (con error) -> emparejar4 (con error)', () => {
  let state = createTabla1CommuteState();
  assert.equal(state.step, 'repartir6');

  // Colocar en plato ocupado no avanza y da pista
  state = placeInCommutePlate(state, 0);
  const fullAttempt = placeInCommutePlate(state, 0);
  assert.equal(fullAttempt.repartirHintKey, 'adventure.tabla1.commute.plate.full');
  assert.equal(fullAttempt.plates6[0], 1);

  for (let i = 1; i < 6; i += 1) state = placeInCommutePlate(state, i);
  assert.equal(state.step, 'ver6x1');

  state = joinCommutePlates(state);
  assert.equal(state.step, 'juntar1x6');

  state = advanceToCommutePredict(state);
  assert.equal(state.step, 'predecir4');

  state = answerCommutePredict(state, 3);
  assert.equal(state.predictSolved, false);
  assert.deepEqual(state.predictWrong, [3]);
  assert.equal(state.hadError, true);

  state = answerCommutePredict(state, 4);
  assert.equal(state.predictSolved, true);

  state = advanceToCommuteMatch(state);
  assert.equal(state.step, 'emparejar4');

  state = answerCommuteMatch(state, '1 × 4');
  assert.equal(state.matchSolved, false);
  assert.equal(state.lastMatchChoice, '1 × 4');
  assert.deepEqual(state.matchWrong, ['1 × 4']);

  state = answerCommuteMatch(state, '4 × 1');
  assert.equal(state.matchSolved, true);
  assert.equal(state.lastMatchChoice, '4 × 1');
});

test('Tabla del 1 #272: textos previos a la solución en predecir4 no revelan la respuesta (4)', () => {
  const preSolveKeys = [
    'adventure.tabla1.commute.plates4.aria',
    'adventure.tabla1.commute.predict.title',
    'adventure.tabla1.commute.predict.question',
    'adventure.tabla1.commute.predict.retry'
  ];
  for (const locale of ['es-419', 'pt-BR', 'en-US']) {
    const rt = createI18nRuntime({ locale });
    for (const key of preSolveKeys) {
      const text = rt.t(key);
      assert.ok(text, `Falta clave i18n ${key} en ${locale}`);
      assert.doesNotMatch(text, /\b(4|cuatro|quatro|four)\b/i, `${key} (${locale}) no debe revelar 4: ${text}`);
    }
  }
});

test('Tabla del 1 #272: serialización y restauración conservan paso y errores parciales', () => {
  let state = createTabla1CommuteState();
  state = placeInCommutePlate(state, 0);
  state = placeInCommutePlate(state, 2);
  const saved = serializeTabla1CommuteState(state);
  const restored = restoreTabla1CommuteState(saved);
  assert.deepEqual(restored, saved);
});

test('Orquestador #272: reemplaza los dos formularios tras la introducción por una sola actividad tabla-1-commute-v1', () => {
  const plan = generateAdventurePlan({
    seed: 'test-272',
    table: 1,
    includeB10: true,
    includeTabla1Scene: true,
    optionalChallengePolicy: 'deterministic',
    counts: { warming: 1, practice: 6, closing: 1 }
  });
  assert.equal(plan.activities[0].templateId, 'tabla-1-scene-v1');
  assert.equal(plan.activities[1].templateId, 'tabla-1-commute-v1');
  assert.equal(plan.activities[1].family, 'tabla-1-commute');
  assert.equal(plan.activities[2].family, 'multiplicacion');
  assert.equal(plan.counts.practice, plan.activities.filter((a) => a.phase === 'practice').length);
});
