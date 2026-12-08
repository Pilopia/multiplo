import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HINT_LEVELS,
  MODALITIES,
  createQuestion,
  createQuestionRound,
  evaluateAnswer,
  getHintPresentation,
  revealHint,
  advanceRound
} from '../js/question-engine.js';

test('pistas progresivas mantienen la orientación y no revelan el producto antes del nivel 3', () => {
  const round = { questions: [createQuestion(MODALITIES.PREGUNTA_4, 2, 3, 0)], currentIndex: 0, isFinished: false };
  const question = round.questions[0];
  assert.equal(question.modalidad, MODALITIES.PREGUNTA_4);
  const original = question.alternatives.map((option) => option.value);

  const first = revealHint(round);
  assert.equal(first.level, HINT_LEVELS.GROUPS);
  assert.equal(first.groups.length, question.a);
  assert.doesNotMatch(first.hintText, /\b12\b|=/);
  const second = revealHint(round);
  assert.equal(second.level, HINT_LEVELS.PARTIAL_COUNT);
  assert.deepEqual(second.counts, [question.b]);
  assert.equal(second.missingTotal, true);
  assert.deepEqual(question.alternatives.map((option) => option.value), original);
  const full = revealHint(round);
  assert.equal(full.level, HINT_LEVELS.FULL_EXPLANATION);
  assert.match(full.hintText, new RegExp(`${question.product}`));
  assert.equal(question.hintLevel, 3);
  assert.equal(revealHint(round).level, 3, 'las solicitudes posteriores son idempotentes en el límite');
});

test('5×6 y límites 1×1/10×10 derivan grupos dirigidos y conteo parcial', () => {
  const fiveSix = getHintPresentation(5, 6, 2);
  assert.deepEqual(fiveSix.counts, [6, 12, 18, 24]);
  assert.equal(fiveSix.groups.length, 5);
  assert.equal(fiveSix.groups.every((group) => group.itemCount === 6), true);
  assert.match(fiveSix.groupsAriaLabel, /falta un grupo/);
  const oneOne = getHintPresentation(1, 1, 2);
  assert.deepEqual(oneOne.counts, []);
  assert.match(oneOne.hintText, /hueco/);
  const tenTen = getHintPresentation(10, 10, 2);
  assert.deepEqual(tenTen.counts, [10, 20, 30, 40, 50, 60, 70, 80, 90]);
  assert.equal(tenTen.groups.length, 10);
});

test('reintento correcto conserva primer intento, estrellas y dominio aunque haya ayuda', () => {
  const round = createQuestionRound(1, { bValues: [1, 2, 3, 4], modalities: [4, 2, 3, 5] });
  const question = round.questions[0];
  revealHint(round);
  const wrong = question.alternatives.find((option) => !option.isCorrect);
  const correct = question.alternatives.find((option) => option.isCorrect);
  assert.equal(evaluateAnswer(round, wrong).firstAttemptCorrect, false);
  revealHint(round);
  assert.equal(evaluateAnswer(round, correct).isResolved, true);
  assert.equal(question.firstAttemptCorrect, false);
  assert.equal(question.answeredWithHint, true);
  advanceRound(round);
  assert.equal(round.currentIndex, 1);
  assert.equal(round.questions[1].hintLevel, 0, 'la nueva pregunta reinicia la ayuda');
});

test('el primer error no revela automáticamente y un fallo de refuerzo en nivel 2 sí completa la explicación', () => {
  const round = createQuestionRound(1, { bValues: [1, 2, 3, 4], modalities: [4, 2, 3, 5] });
  const question = round.questions[0];
  const wrong = question.alternatives.find((option) => !option.isCorrect);
  evaluateAnswer(round, wrong);
  assert.equal(question.hintLevel, 0);
  revealHint(round);
  revealHint(round);
  assert.equal(question.hintLevel, 2);
  evaluateAnswer(round, wrong);
  assert.equal(question.hintLevel, 3);
  assert.equal(question.firstAttemptCorrect, false);
});
