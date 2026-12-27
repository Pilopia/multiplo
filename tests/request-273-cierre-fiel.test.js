import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeAdventureSession } from '../js/adventure-orchestrator.js';

test('summarizeAdventureSession #273: aciertos al primer intento cuentan completos y sin ceros heredados', () => {
  const session = {
    plan: {
      cycleId: 'c1',
      activities: [
        { id: 'a1', optional: false, activityType: 'required' },
        { id: 'a2', optional: false, activityType: 'required' },
        { id: 'opt1', optional: true, activityType: 'optional-challenge' }
      ]
    },
    state: {
      activityIndex: 2,
      evidence: [
        { cycleId: 'c1', activityId: 'a1', attempt: 1, result: 'correct', firstAttemptCorrect: true },
        { cycleId: 'c1', activityId: 'a1', attempt: 1, result: 'correct', firstAttemptCorrect: true },
        { cycleId: 'c1', activityId: 'a2', attempt: 1, result: 'correct', firstAttemptCorrect: true }
      ],
      activityStates: {
        a1: { status: 'correct' },
        a2: { status: 'correct' },
        opt1: { skipped: true }
      }
    }
  };
  const summary = summarizeAdventureSession(session);
  assert.equal(summary.mode, 'adventure');
  assert.equal(summary.hasReliableEvidence, true);
  assert.equal(summary.completedRequired, 2);
  assert.equal(summary.totalRequired, 2);
  assert.equal(summary.firstAttemptCorrect, 2);
  assert.equal(summary.skippedOptional, 1);
});

test('summarizeAdventureSession #273: respuesta corregida y puente #272 con error interno no cuentan como primer intento', () => {
  const session = {
    plan: {
      cycleId: 'c2',
      activities: [
        { id: 'commute1', optional: false, activityType: 'required' },
        { id: 'a2', optional: false, activityType: 'required' },
        { id: 'opt1', optional: true, activityType: 'optional-challenge' }
      ]
    },
    state: {
      evidence: [
        // #272 registra attempt=1 pero firstAttemptCorrect=false cuando hubo error interno
        { cycleId: 'c2', activityId: 'commute1', attempt: 1, result: 'correct', firstAttemptCorrect: false },
        { cycleId: 'c2', activityId: 'a2', attempt: 1, result: 'incorrect', firstAttemptCorrect: false },
        { cycleId: 'c2', activityId: 'a2', attempt: 2, result: 'correct', firstAttemptCorrect: false }
      ],
      activityStates: {
        commute1: { status: 'correct' },
        a2: { status: 'correct' }
      }
    }
  };
  const summary = summarizeAdventureSession(session);
  assert.equal(summary.hasReliableEvidence, true);
  assert.equal(summary.completedRequired, 2);
  assert.equal(summary.totalRequired, 2);
  assert.equal(summary.firstAttemptCorrect, 0);
  assert.equal(summary.skippedOptional, 0);
});

test('summarizeAdventureSession #273: plan válido sin evidencia devuelve hasReliableEvidence false sin inventar ceros', () => {
  const session = {
    plan: {
      cycleId: 'c3',
      activities: [
        { id: 'a1', optional: false, activityType: 'required' },
        { id: 'a2', optional: false, activityType: 'required' }
      ]
    },
    state: {
      activityIndex: 1,
      evidence: [],
      activityStates: {}
    }
  };
  const summary = summarizeAdventureSession(session);
  assert.equal(summary.hasReliableEvidence, false);
  assert.equal(summary.completedRequired, 0);
  assert.equal(summary.firstAttemptCorrect, null);
});

test('summarizeAdventureSession #273: rechaza evidencia de otro ciclo o sin cycleId cuando plan.cycleId existe', () => {
  const session = {
    plan: {
      cycleId: 'cycle-b',
      activities: [
        { id: 'shared-1', optional: false, activityType: 'required' },
        { id: 'shared-2', optional: false, activityType: 'required' }
      ]
    },
    state: {
      evidence: [
        { cycleId: 'cycle-a', activityId: 'shared-1', attempt: 1, result: 'correct', firstAttemptCorrect: true },
        { activityId: 'shared-2', attempt: 1, result: 'correct', firstAttemptCorrect: true },
        { cycleId: 'cycle-b', activityId: 'shared-1', attempt: 1, result: 'correct', firstAttemptCorrect: true }
      ],
      activityStates: {}
    }
  };
  const summary = summarizeAdventureSession(session);
  assert.equal(summary.hasReliableEvidence, true);
  assert.equal(summary.completedRequired, 1);
  assert.equal(summary.totalRequired, 2);
  assert.equal(summary.firstAttemptCorrect, 1);
});
