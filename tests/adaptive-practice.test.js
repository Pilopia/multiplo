import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADAPTATION_CONFIG,
  ADAPTATION_MODES,
  normalizeAdaptiveEvidence,
  createAdaptiveSnapshot,
  planAdaptivePractice,
  createAdaptiveDecisionStore
} from '../js/adaptive-practice.js';
import { createQuestionRound, evaluateAnswer } from '../js/question-engine.js';

function storage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    dump: () => new Map(data)
  };
}

test('M12 expone modos versionados sin etiquetas pedagógicas', () => {
  assert.deepEqual(ADAPTATION_MODES, ['greater_support', 'standard', 'greater_challenge']);
  assert.equal(ADAPTATION_CONFIG.pendingSchoolEvaluation, true);
  assert.equal(JSON.stringify(ADAPTATION_CONFIG).includes('capacity'), false);
  const decision = planAdaptivePractice({ seed: 'one', evidence: {}, namespace: 'guest' });
  assert.equal(decision.mode, 'standard');
  assert.equal(decision.reason, 'insufficient-evidence');
});

test('señales ausentes no generan inferencias ni eventos', () => {
  const evidence = normalizeAdaptiveEvidence({ speed: 1, firstAttemptCorrect: true, hintsUsed: 1 });
  assert.equal(evidence.speed, null);
  assert.equal(evidence.transfer, null);
  assert.equal(evidence.retention, null);
  assert.equal(evidence.autonomy, false);
  assert.deepEqual(Object.keys(evidence), ['firstAttemptCorrect', 'consecutiveErrors', 'hintsUsed', 'autonomy', 'transfer', 'retention', 'activity', 'speed']);
});

test('la decisión es determinista, empata de forma estable y no usa reloj o random', () => {
  const originalRandom = Math.random;
  const originalDateNow = Date.now;
  Math.random = () => { throw new Error('Math.random no permitido'); };
  Date.now = () => { throw new Error('Date.now no permitido'); };
  try {
    const input = { seed: 'tie', namespace: 'guest', evidence: { firstAttemptCorrect: true, autonomy: true, hintsUsed: 0, transfer: true, retention: true, consecutiveErrors: 0 } };
    assert.deepEqual(planAdaptivePractice(input), planAdaptivePractice(input));
    assert.equal(planAdaptivePractice(input).mode, 'greater_challenge');
  } finally {
    Math.random = originalRandom;
    Date.now = originalDateNow;
  }
});

test('dos errores consumen el disparador existente y generan una oferta de refuerzo única', () => {
  const round = createQuestionRound(1, { bValues: [1, 2, 3, 4], modalities: [4, 2, 3, 5], randomFn: () => 0 });
  const question = round.questions[0];
  const wrong = question.alternatives.find((option) => !option.isCorrect);
  evaluateAnswer(round, wrong);
  evaluateAnswer(round, wrong);
  assert.equal(question.support.consecutiveErrors, 2);
  assert.equal(question.support.reinforcement.strategy, 'sum');
  assert.equal(question.adaptiveSupport.support.offered, true);
  assert.equal(question.adaptiveSupport.mode, 'greater_support');
  assert.equal(question.firstAttemptCorrect, false);
});

test('registro local aísla guest y perfiles y continúa en memoria si storage falla', () => {
  const backing = storage();
  const guest = createAdaptiveDecisionStore({ storage: backing, namespace: 'guest' });
  const profile = createAdaptiveDecisionStore({ storage: backing, namespace: 'profile:adult' });
  guest.append({ seed: 'g', mode: 'standard' });
  profile.append({ seed: 'p', mode: 'standard' });
  assert.equal(guest.read().length, 1);
  assert.equal(profile.read().length, 1);
  const memory = createAdaptiveDecisionStore({ storage: { setItem() { throw new Error('blocked'); }, getItem() { throw new Error('blocked'); } }, namespace: 'guest' });
  memory.append({ seed: 'm', mode: 'standard' });
  assert.equal(memory.read().length, 1);
});

test('snapshot conserva versión, semilla y namespace sin datos personales', () => {
  const snapshot = createAdaptiveSnapshot({ seed: 's', namespace: 'guest', evidence: { activity: 'table-10' } });
  assert.deepEqual({ version: snapshot.version, seed: snapshot.seed, namespace: snapshot.namespace }, { version: 'm12.1', seed: 's', namespace: 'guest' });
  assert.equal(JSON.stringify(snapshot).includes('email'), false);
});
