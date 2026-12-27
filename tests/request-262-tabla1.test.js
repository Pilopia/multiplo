import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTabla1SceneState,
  placeInBasket,
  setBasketDistribution,
  validateGroupDistribution,
  advanceFromRepartir,
  toggleElegirApple,
  submitElegir,
  advanceFromElegir,
  submitConectarOption,
  toggleConectarHelper,
  serializeTabla1SceneState,
  restoreTabla1SceneState
} from '../js/tabla-1-scene.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';
import { validateSessionCheckpoint, migrateSessionCheckpoint, SESSION_CHECKPOINT_VERSION } from '../js/session-recovery.js';
import { createI18nRuntime } from '../js/i18n-contract.js';

test('Tabla del 1 scene completes repartir -> elegir (4/6 errors -> 5) -> conectar (3x1 error -> 4x1) -> celebrar', () => {
  let state = createTabla1SceneState();
  assert.equal(state.phase, 'repartir');
  assert.deepEqual(state.repartir.baskets, [1, 0, 0]);

  // Clicking full basket 0 highlights next available without mutating
  state = placeInBasket(state, 0);
  assert.deepEqual(state.repartir.baskets, [1, 0, 0]);
  assert.equal(state.repartir.highlight, 1);
  assert.equal(state.repartir.completed, false);

  // Place remaining two apples
  state = placeInBasket(state, 1);
  state = placeInBasket(state, 2);
  assert.deepEqual(state.repartir.baskets, [1, 1, 1]);
  assert.equal(state.repartir.completed, true);

  state = advanceFromRepartir(state);
  assert.equal(state.phase, 'elegir');

  // Error with 4 apples: stays in elegir and keeps selection
  for (let i = 0; i < 4; i++) state = toggleElegirApple(state, i);
  state = submitElegir(state);
  assert.equal(state.elegir.status, 'under');
  assert.equal(state.elegir.selected.length, 4);
  assert.equal(state.elegir.completed, false);

  // Error with 6 apples: stays in elegir and keeps selection
  state = toggleElegirApple(state, 4);
  state = toggleElegirApple(state, 5);
  state = submitElegir(state);
  assert.equal(state.elegir.status, 'over');
  assert.equal(state.elegir.selected.length, 6);
  assert.equal(state.elegir.completed, false);

  // Correct to 5 apples
  state = toggleElegirApple(state, 5);
  state = submitElegir(state);
  assert.equal(state.elegir.status, 'ok');
  assert.equal(state.elegir.completed, true);

  state = advanceFromElegir(state);
  assert.equal(state.phase, 'conectar');

  // Wrong transfer option keeps same challenge
  state = submitConectarOption(state, '3 × 1');
  assert.equal(state.phase, 'conectar');
  assert.equal(state.conectar.wrongOption, '3 × 1');
  assert.equal(state.conectar.completed, false);

  state = toggleConectarHelper(state);
  assert.equal(state.conectar.showCountHelper, true);

  // Correct option 4 × 1 advances to celebrar
  state = submitConectarOption(state, '4 × 1');
  assert.equal(state.phase, 'celebrar');
  assert.equal(state.conectar.completed, true);
});

test('Reusable distribution validator rejects 3/2/1 (sum 6) and accepts 2/2/2 (sum 6) without building table 2', () => {
  const unequal = validateGroupDistribution([3, 2, 1], 3, 2);
  assert.equal(unequal.valid, false);
  assert.equal(unequal.total, 6);
  assert.equal(unequal.reason, 'unequal-distribution');

  let reusable = createTabla1SceneState({ repartir: { groups: 3, perGroup: 2, demoFilled: 0 } });
  reusable = setBasketDistribution(reusable, [3, 2, 1]);
  assert.equal(reusable.repartir.completed, false);
  assert.deepEqual(reusable.repartir.baskets, [3, 2, 1]);
  assert.equal(advanceFromRepartir(reusable).phase, 'repartir');

  reusable = setBasketDistribution(reusable, [2, 2, 2]);
  assert.equal(reusable.repartir.completed, true);
  assert.equal(advanceFromRepartir(reusable).phase, 'elegir');
});

test('Checkpoint serialization and session recovery preserve partial Tabla del 1 scene state', () => {
  const plan = generateAdventurePlan({ sessionId: 's-262', cycleId: 's-262', seed: 'req-262-seed', table: 1, includeTabla1Scene: true });
  const activity = plan.activities[0];
  assert.equal(activity.family, 'tabla-1-scene');
  assert.equal(activity.interaction, 'tabla-1-scene-v1');

  let scene = createTabla1SceneState();
  scene = placeInBasket(scene, 1);
  scene = placeInBasket(scene, 2);
  scene = advanceFromRepartir(scene);
  scene = toggleElegirApple(scene, 0);
  scene = toggleElegirApple(scene, 2);
  const serialized = serializeTabla1SceneState(scene);

  const checkpoint = {
    version: SESSION_CHECKPOINT_VERSION,
    sessionId: plan.sessionId,
    cycleId: plan.sessionId,
    namespace: 'guest',
    profileId: null,
    plan,
    state: {
      phase: 'warming',
      activityIndex: 0,
      roundIndex: 0,
      attempts: [],
      resolvedQuestionIndexes: [],
      activityStates: { [activity.id]: serialized },
      confirmedInteractions: []
    }
  };

  validateSessionCheckpoint(checkpoint);
  const migrated = migrateSessionCheckpoint(checkpoint);
  const restored = restoreTabla1SceneState(migrated.state.activityStates[activity.id]);
  assert.equal(restored.phase, 'elegir');
  assert.deepEqual(restored.elegir.selected, [0, 2]);
});

test('Tabla del 1 i18n keys exist across es-419, pt-BR, and en-US', () => {
  const keys = [
    'adventure.tabla1.repartir.title', 'adventure.tabla1.elegir.title', 'adventure.tabla1.elegir.ready',
    'adventure.tabla1.elegir.missingone', 'adventure.tabla1.elegir.extraone', 'adventure.tabla1.conectar.title',
    'adventure.tabla1.conectar.retry', 'adventure.tabla1.celebrar.title', 'adventure.tabla1.celebrar.finish'
  ];
  for (const locale of ['es-419', 'pt-BR', 'en-US']) {
    const runtime = createI18nRuntime({ locale });
    for (const key of keys) {
      const value = runtime.t(key);
      assert.ok(typeof value === 'string' && value.length > 0 && value !== key, `Missing ${locale} key ${key}`);
    }
  }
});
