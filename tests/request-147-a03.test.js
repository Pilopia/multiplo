import test from 'node:test';
import assert from 'node:assert/strict';
import { recordAdventureEvidence } from '../js/adventure-orchestrator.js';

const activity = {
  id: 'product:training:1', family: 'multiplicacion', table: 3, objective: 'tabla-3',
  evaluable: true, provenance: 'practice', payload: { a: 3, b: 2, product: 6 }
};

test('Request #147 A03: fallo y acierto real conservan dos intentos', () => {
  const failed = recordAdventureEvidence([], {
    activity, cycleId: 'cycle-a03', activityId: activity.id, attempt: 1,
    objective: activity.objective, correct: false, result: 'incorrect'
  });
  const retried = recordAdventureEvidence(failed, {
    activity, cycleId: 'cycle-a03', activityId: activity.id, attempt: 2,
    objective: activity.objective, correct: true, result: 'correct'
  });
  assert.deepEqual(retried.map(({ attempt, result, firstAttemptCorrect }) => ({ attempt, result, firstAttemptCorrect })), [
    { attempt: 1, result: 'incorrect', firstAttemptCorrect: false },
    { attempt: 2, result: 'correct', firstAttemptCorrect: false }
  ]);
});

test('Request #147 A03: el mismo envío es idempotente y continuar/omitir no escribe', () => {
  const first = recordAdventureEvidence([], {
    activity, cycleId: 'cycle-a03', activityId: activity.id, attempt: 1,
    objective: activity.objective, correct: false, result: 'incorrect'
  });
  const duplicate = recordAdventureEvidence(first, {
    activity, cycleId: 'cycle-a03', activityId: activity.id, attempt: 1,
    objective: activity.objective, correct: true, result: 'correct'
  });
  assert.deepEqual(duplicate, first);
  // Continuar/omitir no llaman a recordAdventureEvidence; el writer solo recibe envíos reales.
  assert.equal(duplicate.length, 1);
});

test('A04: patrones y memoria quedan fuera de evidencia acreditable', () => {
  for (const family of ['agrupaciones', 'sumas-repetidas', 'patrones', 'memoria-asociacion']) {
    const evidence = recordAdventureEvidence([], {
      activity: { ...activity, id: `${family}:1`, family, evaluable: true },
      cycleId: 'a04-non-evaluable', activityId: `${family}:1`, attempt: 1,
      correct: true, evaluable: false, result: 'correct'
    });
    assert.equal(evidence[0].evaluable, false);
    assert.equal(evidence[0].accredited, false);
  }
});

test('A04: una actividad puede conservar un primer intento incorrecto en una sola evaluación', () => {
  const evidence = recordAdventureEvidence([], {
    activity: { ...activity, family: 'memoria-asociacion', evaluable: false },
    cycleId: 'a04-memory', activityId: 'memory:1', attempt: 1,
    correct: true, firstAttemptCorrect: false, evaluable: false, result: 'correct'
  });
  assert.deepEqual(evidence.map(({ attempt, firstAttemptCorrect, evaluable, accredited }) => ({ attempt, firstAttemptCorrect, evaluable, accredited })), [
    { attempt: 1, firstAttemptCorrect: false, evaluable: false, accredited: false }
  ]);
});
