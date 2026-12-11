import test from 'node:test';
import assert from 'node:assert/strict';
import { createI18nRuntime } from '../js/i18n-contract.js';
import { loadProgressionState, saveProgressionState } from '../js/progression.js';

function memoryStorage() {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
}

test('E2E sintético: la resolución mantiene invitado, familias, idioma y progreso local', () => {
  const storage = memoryStorage();
  const before = loadProgressionState(storage).state;
  const runtime = createI18nRuntime({ language: 'es' });
  assert.equal(runtime.t('adult.familieslink'), 'Más información para familias');
  assert.equal(runtime.resolveLocale('es'), 'es-419');
  assert.equal(runtime.locales()['pt-BR'].enabled, false);
  saveProgressionState({ ...before, highestUnlockedLevel: 2 }, storage);
  const after = loadProgressionState(storage).state;
  assert.equal(after.highestUnlockedLevel, 2);
  assert.equal(storage.getItem('multiplo_progression_v1') !== null, true);
  assert.equal(runtime.t('missing.key'), undefined);
});
