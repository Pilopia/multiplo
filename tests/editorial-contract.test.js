import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_CATALOG, CONTRACT_INVENTORY_KEYS, createI18nRuntime, validateCatalogs } from '../js/i18n-contract.js';
import { MESSAGE_INVENTORY, FUTURE_SURFACES_EXCLUDED, FAMILIES_URL, validateInventory, inventoryKeys } from '../js/i18n-inventory.js';
import { EDITORIAL_GLOSSARY_ES_419, EDITORIAL_VOICE_MATRIX, normalizeTsvRow, recordTsvAccess, textFallback, validateVoiceMatrix } from '../js/editorial-contract.js';

test('Request #62: inventario y glosario son completos, estables y sin pantallas futuras', () => {
  assert.equal(validateInventory().valid, true);
  assert.deepEqual(inventoryKeys(), CONTRACT_INVENTORY_KEYS);
  assert.equal(EDITORIAL_GLOSSARY_ES_419.brand, 'Múltiplo');
  assert.equal(EDITORIAL_GLOSSARY_ES_419.mascotTechnicalId, 'Fola');
  assert.equal(EDITORIAL_GLOSSARY_ES_419.freeAction, 'Jugar gratis');
  assert.ok(FUTURE_SURFACES_EXCLUDED.includes('nuevos-mundos'));
  assert.equal(FAMILIES_URL, 'https://pilopia.com/familias/');
  assert.ok(MESSAGE_INVENTORY.every((entry) => entry.context && entry.surfaces.length));
});

test('Request #62: variables, plural y operación conservan semántica matemática', () => {
  const runtime = createI18nRuntime({ catalogs: { 'es-419': BASE_CATALOG }, preference: 'es-419' });
  assert.equal(runtime.t('game.items', { count: 1 }), '1 objeto');
  assert.equal(runtime.t('game.items', { count: 3 }), '3 objetos');
  assert.equal(runtime.t('game.operation', { a: 3, b: 2 }), '3 × 2 = 3 grupos de 2');
  assert.equal(validateCatalogs({ 'es-419': BASE_CATALOG }).completeness['es-419'], true);
});

test('Request #62: matriz rechaza claves/eventos inventados y conserva audio opcional', () => {
  const keys = inventoryKeys();
  assert.equal(validateVoiceMatrix(EDITORIAL_VOICE_MATRIX, { knownKeys: keys }).valid, true);
  assert.equal(validateVoiceMatrix([{ view: 'x', event: 'fake', key: 'future.key', audio_id: 'inventado' }], { knownKeys: keys, knownEvents: ['welcome'] }).valid, false);
  assert.deepEqual(normalizeTsvRow({ id: 'x', texto_es_original: 'Original', texto_es_tts_v4: 'Guion' }), { id: 'x', texto_es_original: 'Original', texto_es_tts_v4: 'Guion' });
  assert.deepEqual(recordTsvAccess({ url: 'https://editorial.invalid/catalog.tsv', error: '403 Forbidden' }), { url: 'https://editorial.invalid/catalog.tsv', locale: 'es-419', id: null, ok: false, error: '403 Forbidden' });
  assert.equal(textFallback({ text: 'Texto visible' }).playable, false);
});

test('Request #62: locale incompleto no se habilita como operativo', () => {
  const runtime = createI18nRuntime({ catalogs: { 'es-419': BASE_CATALOG.slice(0, 1) }, preference: 'es-419' });
  assert.equal(runtime.locales()['es-419'].complete, false);
  assert.equal(runtime.isEnabled('es-419'), false);
  assert.equal(runtime.t('adventure.welcome'), undefined);
});
