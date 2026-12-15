import test from 'node:test';
import assert from 'node:assert/strict';
import { ADVENTURE_ACTIVITY_STATES, adventureTransitionDecision, classifyAdventureActivity } from '../js/adventure-transition-guard.js';

const activity = (overrides = {}) => ({ id: 'a', phase: 'warming', index: 4, optional: false, ...overrides });

test('el contrato obligatorio no depende de fase ni índice', () => {
  for (const phase of ['warming', 'practice', 'closing']) {
    for (const index of [0, 4, 9]) {
      assert.equal(classifyAdventureActivity(activity({ phase, index }), { supported: true, status: 'pending' }), ADVENTURE_ACTIVITY_STATES.PENDING);
      assert.equal(adventureTransitionDecision({ activity: activity({ phase, index }), supported: true, status: 'pending' }).allowed, false);
    }
  }
});

test('un acierto habilita un avance único y una omisión solo aplica a reto opcional', () => {
  assert.deepEqual(adventureTransitionDecision({ activity: activity(), supported: true, status: 'correct' }), { state: 'resolved', allowed: true, reason: 'resolved' });
  assert.equal(adventureTransitionDecision({ activity: activity(), supported: true, status: 'pending', skip: true }).allowed, false);
  assert.equal(adventureTransitionDecision({ activity: activity({ optional: true }), supported: false, status: 'pending', skip: true }).allowed, true);
  assert.equal(adventureTransitionDecision({ activity: activity({ activityType: 'required', optional: true }), supported: false, status: 'pending', skip: true }).allowed, false);
});

test('plantilla desconocida o incompleta exige salida segura y nunca se resuelve', () => {
  const decision = adventureTransitionDecision({ activity: activity({ payload: { unknown: true } }), supported: false, status: 'correct' });
  assert.deepEqual(decision, { state: 'unknown', allowed: false, reason: 'safe-exit-required' });
});
