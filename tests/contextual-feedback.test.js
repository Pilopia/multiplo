import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FEEDBACK_STRATEGIES,
  createSupportState,
  createRepresentation,
  createRepresentationCatalog,
  createCommutativeRepresentation,
  createFirstErrorFeedback,
  recordSupportAnswer,
  offerAlternativeSupport,
  createReinforcementExercise
} from '../js/contextual-feedback.js';
import {
  MODALITIES,
  createQuestionRound,
  evaluateAnswer,
  advanceRound
} from '../js/question-engine.js';

test('el catálogo conserva a×b y omite respuestas no representables', () => {
  const catalog = createRepresentationCatalog(6, 4);
  assert.deepEqual(catalog.map((item) => item.strategy), [...FEEDBACK_STRATEGIES]);
  assert.equal(catalog[0].groups.length, 6);
  assert.equal(catalog[0].groups.every((group) => group.itemCount === 4), true);
  assert.equal(createRepresentation(6, 4, 'groups', 37), null);
  assert.equal(createCommutativeRepresentation(6, 4).label, '4 grupos de 6');
});

test('el primer error compara representaciones sin atribuir una causa ni escribir totales', () => {
  const feedback = createFirstErrorFeedback(6, 4, 36);
  assert.equal(feedback.selectedRepresentable, true);
  assert.equal(feedback.correct.groups.length, 6);
  assert.equal(feedback.selected.groups.every((group) => group.itemCount === 6), true);
  assert.doesNotMatch(`${feedback.text} ${feedback.correct.label} ${feedback.selected.label}`, /24|36/);
  const invalid = createFirstErrorFeedback(6, 4, 37);
  assert.equal(invalid.selected, null);
  assert.equal(invalid.selectedRepresentable, false);
});

test('el apoyo rota la estrategia tras dos errores y reutiliza un único refuerzo', () => {
  const question = { a: 6, b: 4, support: createSupportState() };
  recordSupportAnswer(question, false);
  assert.equal(question.support.consecutiveErrors, 1);
  assert.equal(offerAlternativeSupport(question), null);
  recordSupportAnswer(question, false);
  const first = offerAlternativeSupport(question);
  const firstStrategy = first.strategy;
  const second = offerAlternativeSupport(question);
  assert.ok(first);
  assert.ok(second);
  assert.equal(second.exerciseId, first.exerciseId);
  assert.equal(second.exercise, first.exercise);
  assert.notEqual(firstStrategy, 'groups');
  assert.equal(firstStrategy, 'sum');
  assert.equal(second.strategy, 'count');
  assert.equal(first.representation.answer, 24);
  assert.equal(first.representation.a, 6);
  assert.equal(first.representation.b, 4);
  assert.equal(first.representation.groups.length, 6);
  assert.equal(first.representation.groups.every((group) => group.itemCount === 4), true);
  assert.equal(first.exercise.original, '6×4');
  assert.equal(first.exercise.a * first.exercise.b, first.exercise.product);
  assert.equal(first.exercise.alternatives.length, 3);
});

test('las estrategias de suma, conteo y arreglo exponen su forma propia', () => {
  assert.match(createRepresentation(6, 4, 'sum').sum, /\+/);
  assert.deepEqual(createRepresentation(6, 4, 'count').count.slice(0, 3), [1, 2, 3]);
  assert.equal(createRepresentation(6, 4, 'array').rows, 6);
  assert.equal(createRepresentation(6, 4, 'array').columns, 4);
  const squareExercise = createReinforcementExercise(6, 6);
  assert.equal(squareExercise.a * squareExercise.b, 36);
});

test('ofrece otra forma aunque no exista un par de refuerzo catalogable', () => {
  for (const factor of [1, 5, 7, 8, 9, 10]) {
    const question = { a: factor, b: factor, support: createSupportState() };
    recordSupportAnswer(question, false);
    recordSupportAnswer(question, false);

    const support = offerAlternativeSupport(question);

    assert.ok(support, `${factor}×${factor} debe ofrecer apoyo visual`);
    assert.ok(support.representation, `${factor}×${factor} debe conservar una representación`);
    assert.equal(support.representation.answer, factor * factor);
    assert.equal(support.exercise, null, `${factor}×${factor} no debe inventar un ejercicio equivalente`);
  }
});

test('el refuerzo no altera la evidencia, estrellas ni la cantidad de preguntas', () => {
  const round = createQuestionRound(1, { bValues: [4, 1, 2, 3], modalities: [MODALITIES.PREGUNTA_4, 2, 3, 5] });
  const question = round.questions[0];
  const wrong = question.alternatives.find((option) => !option.isCorrect);
  const correct = question.alternatives.find((option) => option.isCorrect);
  evaluateAnswer(round, wrong);
  evaluateAnswer(round, wrong);
  assert.ok(question.support.reinforcement);
  evaluateAnswer(round, correct);
  advanceRound(round);
  for (let index = 1; index < round.questions.length; index += 1) {
    const q = round.questions[index];
    evaluateAnswer(round, q.alternatives.find((option) => option.isCorrect));
    advanceRound(round);
  }
  assert.equal(round.summary.totalQuestions, 4);
  assert.equal(round.summary.firstAttemptCorrect[0], false);
  assert.equal(round.summary.stars, 3);
});
