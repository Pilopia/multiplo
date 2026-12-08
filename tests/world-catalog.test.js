import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLD_CATALOG, WORLD_CATALOG_VERSION, LEVELS_CATALOG, OBJECTIVE_CATALOG,
  getEnabledWorlds, getEnabledLevels, getPublishableWorlds, getAllCatalogPairs,
  validateWorldCatalog
} from '../js/world-catalog.js';
import { createInitialProgressionState, getLevelConfig, getAllCatalogPairs as progressionPairs } from '../js/progression.js';
import { createQuestionRound, getAllValidPairs } from '../js/question-engine.js';

test('M01 define catálogo versionado y las 100 parejas dirigidas', () => {
  assert.equal(WORLD_CATALOG.catalogVersion, WORLD_CATALOG_VERSION);
  assert.equal(validateWorldCatalog(), true);
  assert.equal(getEnabledWorlds().length, 1);
  assert.equal(getEnabledLevels().length, 10);
  assert.deepEqual(LEVELS_CATALOG.map((level) => level.levelId), Array.from({ length: 10 }, (_, i) => `world-1-level-${i + 1}`));
  assert.deepEqual(OBJECTIVE_CATALOG.map((objective) => objective.kind), ['agrupaciones', 'sumas-repetidas', 'conteo', 'conteo-por-intervalos', 'patrones', 'series']);
  const pairs = getAllCatalogPairs();
  assert.equal(pairs.length, 100);
  assert.equal(new Set(pairs.map(({ a, b }) => `${a}:${b}`)).size, 100);
  for (const pair of pairs) assert.equal(pair.groupsDescription, `${pair.a} grupos de ${pair.b}`);
  assert.deepEqual(progressionPairs(), pairs);
  assert.deepEqual(getAllValidPairs(), pairs.map(({ levelId, operationLabel, groupsDescription, ...pair }) => pair));
});

test('M01 excluye mundos futuros no habilitados de UI y publicación', () => {
  const future = { worldId: 'world-2', version: 'future.1', enabled: false, levels: [{ levelId: 'world-2-level-1', table: 1, a: 1, factors: [1] }] };
  const fixture = { catalogVersion: 'fixture', worlds: [...WORLD_CATALOG.worlds, future] };
  assert.equal(getEnabledWorlds(fixture).map((world) => world.worldId).join(','), 'world-1');
  assert.equal(getPublishableWorlds(fixture).map((world) => world.worldId).join(','), 'world-1');
  assert.equal(getEnabledLevels(fixture).length, 10);
  assert.equal(getLevelConfig(10).levelId, 'world-1-level-10');
  assert.equal(createInitialProgressionState().highestUnlockedLevel, 1);
});

test('M01 conserva ronda, repaso y objetivos como datos no ejecutables', () => {
  const round = createQuestionRound(10, { bValues: [1, 2, 3, 4], failedHistory: [{ a: 2, b: 9 }] });
  assert.equal(round.questions.length, 4);
  assert.equal(round.questions.filter((question) => question.source === 'actual').length, 3);
  assert.equal(round.questions.filter((question) => question.source === 'repaso').length, 1);
  assert.equal(LEVELS_CATALOG.every((level) => level.objectives.every((objective) => !('activity' in objective))), true);
});
