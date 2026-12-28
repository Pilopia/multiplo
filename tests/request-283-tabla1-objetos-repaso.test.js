import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TABLA_1_ALL_FACTORS,
  readTabla1Coverage,
  recordTabla1FactorActionCompleted,
  recordTabla1FactorLearned,
  recordTabla1ReviewFactorCovered
} from '../js/tabla-1-coverage.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';
import { resolveActivityInstructionAudioId, staticEditorialAudioPath } from '../js/adventure-audio.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

test('Estado #283: aprendizaje ordenado 1..10 (action -> question) transiciona a review solo al completar los 10 factores', () => {
  const storage = createMemoryStorage();
  const initial = readTabla1Coverage(storage, 'guest');
  assert.equal(initial.stage, 'learning');
  assert.equal(initial.learningFactor, 1);
  assert.equal(initial.learningStep, 'action');
  assert.deepEqual(initial.learnedFactors, []);

  // Guardar punto exacto entre acción y pregunta
  const afterAction = recordTabla1FactorActionCompleted(storage, 'guest', 1);
  assert.equal(afterAction.learningFactor, 1);
  assert.equal(afterAction.learningStep, 'question');

  for (const factor of TABLA_1_ALL_FACTORS) {
    recordTabla1FactorLearned(storage, 'guest', factor);
  }
  const readyForReview = readTabla1Coverage(storage, 'guest');
  assert.equal(readyForReview.stage, 'review');
  assert.deepEqual(readyForReview.learnedFactors, TABLA_1_ALL_FACTORS);

  recordTabla1ReviewFactorCovered(storage, 'guest', 7);
  assert.deepEqual(readTabla1Coverage(storage, 'guest').reviewCoveredFactors, [7]);
});

test('Orquestador #283: secuencia ordenada 1..10 (acción -> pregunta), doble reparto de meseros y repaso separado', () => {
  // Ronda 1 desde 1..4: parejas action -> question en orden
  const plan1 = generateAdventurePlan({
    seed: 'req283-r1',
    table: 1,
    includeTabla1Practice: true,
    tabla1Coverage: { stage: 'learning', learningFactor: 1, learningStep: 'action', learnedFactors: [] }
  });
  assert.equal(plan1.activities.length, 9);
  assert.deepEqual(
    plan1.activities.map((a) => a.payload.basketLayout || a.payload.expression || `acción:${a.payload.factor}`),
    [
      'acción:1', '1 × 1',
      'acción:2', '1 × 2', '2 × 1',
      'threeOfOne', 'oneOfThree', '1 × 3', '3 × 1'
    ]
  );

  const four = generateAdventurePlan({
    seed: 'mundo-manzana-cuatro', table: 1, includeTabla1Practice: true,
    tabla1Coverage: { stage: 'learning', learningFactor: 4, learningStep: 'action', learnedFactors: [1, 2, 3] }
  });
  assert.deepEqual(four.activities.slice(0, 4).map(a => a.payload.basketLayout || a.payload.expression), ['feedPig', 'feedHorses', '1 × 4', '4 × 1']);
  assert.equal(four.activities[2].payload.seriesAfter, undefined);
  assert.equal(four.activities[3].payload.seriesAfter, 4);

  // Reanudar en la pregunta del cinco y conservar los dos repartos del seis.
  const plan2 = generateAdventurePlan({
    seed: 'req283-r2',
    table: 1,
    includeTabla1Practice: true,
    tabla1Coverage: {
      stage: 'learning',
      learningFactor: 5,
      learningStep: 'question',
      learnedFactors: [1, 2, 3, 4],
      commuteCompleted: false
    }
  });
  assert.equal(plan2.activities[0].family, 'multiplicacion');
  assert.equal(plan2.activities[0].payload.b, 5);
  assert.equal(plan2.activities[1].payload.expression, '5 × 1');
  assert.deepEqual(plan2.activities.slice(2,6).map(a => a.payload.basketLayout || a.payload.expression),
    ['serveSix','serveEach','1 × 6','6 × 1']);
  assert.equal(plan2.activities[6].payload.quest, 7);

  // Fase review solo tras completar 1..10
  const reviewPlan = generateAdventurePlan({
    seed: 'req283-rev',
    table: 1,
    includeTabla1Practice: true,
    tabla1Coverage: {
      stage: 'review',
      learnedFactors: TABLA_1_ALL_FACTORS,
      reviewCoveredFactors: [1, 2, 3, 4, 5]
    }
  });
  assert.deepEqual(reviewPlan.activities.map((a) => a.payload.b).sort((a, b) => a - b), [6, 7, 8, 9, 10]);
  assert.ok(reviewPlan.activities.every((a) => a.family === 'multiplicacion' && a.payload.tabla1Stage === 'review'));
});

test('Audio #283: 1×7..1×10 usan pregunta_01x07..pregunta_01x10 en los 3 locales, sin adv_multiply_match_instruction ni fallback cuando falta clip', () => {
  const plan = generateAdventurePlan({
    seed: 'req283-audio',
    table: 1,
    includeTabla1Practice: true,
    tabla1Coverage: {
      stage: 'review',
      learnedFactors: TABLA_1_ALL_FACTORS,
      reviewCoveredFactors: [1, 2, 3, 4, 5, 6]
    }
  });
  for (const act of plan.activities) {
    const audioId = resolveActivityInstructionAudioId(act);
    assert.notEqual(audioId, 'adv_multiply_match_instruction');
    const expected = `pregunta_01x${String(act.payload.b).padStart(2, '0')}`;
    assert.equal(audioId, expected);
    for (const locale of ['es-419', 'pt-BR', 'en-US']) {
      assert.equal(staticEditorialAudioPath(locale, audioId), `assets/audio/editorial/${locale}/${expected}.mp3`);
    }
  }

  // Caso explícito con clip faltante (audio_id: null) -> no cae a ningún fallback viejo
  const missingClipAct = {
    family: 'tabla-1-object-action',
    templateId: 'tabla-1-object-action-v1',
    payload: { world: 'mundo-manzana', factor: 2 },
    audio_id: null
  };
  assert.equal(resolveActivityInstructionAudioId(missingClipAct), null);
});

test('Mundo Manzana: ocho series diferentes, cinco celebraciones y opciones que varían al reabrir', async () => {
  const { appleReviewFacts, appleSeries, freshAppleChoices } = await import('../js/mundo-manzana-early.js');
  assert.deepEqual(appleReviewFacts(2), ['1x1', '1x2', '2x1']);
  assert.deepEqual(appleReviewFacts(3), ['1x1', '1x2', '2x1', '1x3', '3x1']);
  for (const seed of [0,1,42]) {
    const review = appleReviewFacts(5, seed);
    assert.equal(new Set(review).size, 5);
    assert.ok(review.every(fact => fact.split('x').every(n => Number(n) <= 5)));
  }
  assert.deepEqual(appleSeries(2), { hole: 1, values: [1, 2, 3, 4], answer: 2, celebration: 0 });
  assert.deepEqual(appleSeries(3), { hole: 2, values: [2, 4, 6, 8], answer: 6, celebration: 1 });
  assert.deepEqual(appleSeries(5, 'down').values, [100, 95, 90, 85, 80]);
  assert.deepEqual(appleSeries(6, 'down').values, [100, 94, 88, 82, 76]);
  assert.deepEqual(appleSeries(6, 'up').values, [24, 30, 36, 42, 48]);
  const scenarios = Array.from({ length: 8 }, (_, i) => appleSeries(i + 2));
  assert.equal(new Set(scenarios.map((s) => s.values.join(','))).size, 8);
  assert.equal(new Set(scenarios.map((s) => s.celebration)).size, 5);
  for (const product of [1, 2, 3, 10]) {
    for (const rng of [() => 0, () => 0.5, () => 0.99999]) {
      const first = freshAppleChoices(product, [], rng);
      const next = freshAppleChoices(product, first, rng);
      assert.equal(new Set(next).size, 3);
      assert.equal(next.filter((v) => v === product).length, 1);
      assert.notEqual(next.indexOf(product), first.indexOf(product));
      assert.deepEqual(next.filter(v => first.includes(v)), [product]);
    }
  }
});

test('Huerto: distintas acciones editables, validación del reparto y repaso final completo', async () => {
  const { initialAppleQuest, changeAppleQuest, validAppleQuest, solvedAppleQuest, questCount } = await import('../js/mundo-manzana-huerto.js');
  const { appleReviewFacts, appleSeries } = await import('../js/mundo-manzana-early.js');
  const perform = (f, actions) => actions.reduce((state, action) => changeAppleQuest(f, state, ...action), initialAppleQuest());
  const picks = (...ids) => ids.map(id => ['pick', id]);
  let tree = perform(6, Array(7).fill(['shake']));
  assert.equal(questCount(6, tree), 7);
  assert.equal(solvedAppleQuest(6, tree), false);
  tree = changeAppleQuest(6, tree, 'undo');
  assert.equal(solvedAppleQuest(6, tree), true);
  const crow = perform(7, picks(0,0,1,1,2,2,3,3,4,4,5,5,7,7,8,8));
  assert.equal(solvedAppleQuest(7, crow), true);
  assert.equal(crow.picks.includes(1), false);
  const mill = perform(8, Array(9).fill(['send']));
  assert.equal(solvedAppleQuest(8, mill), false, 'Pasarse de ocho no valida');
  const corrected = changeAppleQuest(8, mill, 'undo');
  assert.equal(solvedAppleQuest(8, corrected), true);
  assert.equal(solvedAppleQuest(8, changeAppleQuest(8, corrected, 'undo')), false);
  assert.equal(questCount(9, initialAppleQuest()), 13);
  assert.equal(solvedAppleQuest(9, perform(9, picks(0,1,2))), false);
  assert.equal(solvedAppleQuest(9, perform(9, picks(0,1,2,3))), true);
  assert.equal(solvedAppleQuest(9, perform(9, picks(0,1,2,3,4))), false);
  for (const pair of [[2,3],[1,4]]) assert.equal(solvedAppleQuest(10, perform(10, picks(...pair))), true);
  assert.equal(validAppleQuest(7, { ...crow, picks:[1] }), false);
  assert.deepEqual(appleReviewFacts(10), Array.from({length:10}, (_, i) => '1x' + (i + 1)));
  for (let n = 5; n <= 9; n++) for (const direction of ['up','down']) {
    const { values } = appleSeries(n, direction);
    assert.ok(values.every(v => v >= 0 && v <= 100));
    assert.ok(values.slice(1).every((v,i) => v - values[i] === (direction === 'up' ? n : -n)));
  }
});
