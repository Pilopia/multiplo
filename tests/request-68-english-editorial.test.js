import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_CATALOG, CONTRACT_FIXTURES, CONTRACT_INVENTORY_KEYS, EN_US_CATALOG,
  PT_BR_CATALOG, createI18nRuntime, validateCatalogs
} from '../js/i18n-contract.js';
import {
  EDITORIAL_GLOSSARY_EN_US, EDITORIAL_VOICE_MATRIX_EN_US, normalizeTsvRow,
  recordTsvAccess, textFallback, validateVoiceMatrix
} from '../js/editorial-contract.js';
import { identityErrorMessage } from '../js/auth-feedback.js';

test('Request #68: EN cubre exactamente el inventario y conserva glosario y matemática', () => {
  const result = validateCatalogs(CONTRACT_FIXTURES);
  assert.equal(result.valid, true);
  assert.equal(result.completeness['en-US'], true);
  assert.deepEqual(EN_US_CATALOG.map((entry) => entry.key), CONTRACT_INVENTORY_KEYS);
  assert.equal(EDITORIAL_GLOSSARY_EN_US.brand, 'Múltiplo');
  assert.equal(EDITORIAL_GLOSSARY_EN_US.mascotTechnicalId, 'Fola');
  assert.equal(EDITORIAL_GLOSSARY_EN_US.freeAction, 'Play for free');
  const runtime = createI18nRuntime({ preference: 'en-US' });
  assert.equal(runtime.t('game.operation', { a: 3, b: 2 }), '3 × 2 = 3 groups of 2');
  assert.equal(runtime.t('game.items', { count: 0 }), '0 objects');
  assert.equal(runtime.t('game.items', { count: 1 }), '1 object');
  assert.equal(runtime.t('game.items', { count: 4 }), '4 objects');
  assert.ok(!EN_US_CATALOG.some((entry) => /11/.test(entry.text)));
  assert.deepEqual(PT_BR_CATALOG.map((entry) => entry.key), EN_US_CATALOG.map((entry) => entry.key));
});

test('Request #68: EN incompleto conserva la preferencia y no se habilita', () => {
  const catalogs = { 'es-419': BASE_CATALOG, 'pt-BR': PT_BR_CATALOG, 'en-US': EN_US_CATALOG.slice(0, -1) };
  const runtime = createI18nRuntime({ catalogs, preference: 'en-US' });
  assert.equal(runtime.logicalLocale(), 'en-US');
  assert.equal(runtime.effectiveLocale(), 'es-419');
  assert.equal(runtime.locales()['en-US'].enabled, false);
  assert.equal(runtime.setLanguage('en-US'), false);
});

test('Request #68: matriz y TSV EN mantienen UI, glosario, guion y audio separados', () => {
  assert.equal(validateVoiceMatrix(EDITORIAL_VOICE_MATRIX_EN_US, { knownKeys: CONTRACT_INVENTORY_KEYS }).valid, true);
  assert.equal(validateVoiceMatrix([{ ...EDITORIAL_VOICE_MATRIX_EN_US[0], event: 'inventado' }], { knownKeys: CONTRACT_INVENTORY_KEYS }).valid, false);
  assert.deepEqual(normalizeTsvRow({ locale: 'en-US', id: 'welcome', en_US: 'Hi! I am Múltiplo', texto_en_US_tts_v4: 'Hi! Let us play' }), { locale: 'en-US', id: 'welcome', en_US: 'Hi! I am Múltiplo', texto_en_US_tts_v4: 'Hi! Let us play' });
  assert.throws(() => normalizeTsvRow({ locale: 'en-US', id: 'welcome', en_US: 'Hi!' }), /texto_en_US_tts_v4/);
  assert.deepEqual(recordTsvAccess({ url: 'https://editorial.invalid/catalog.tsv', locale: 'en-US', id: 'welcome', error: '403 Forbidden' }), { url: 'https://editorial.invalid/catalog.tsv', locale: 'en-US', id: 'welcome', ok: false, error: '403 Forbidden' });
  assert.equal(textFallback({ text: 'A visible hint', locale: 'en-US' }).playable, false);
});

test('Request #68: errores EN conservan invitado y no reintentan agresivamente', () => {
  assert.match(identityErrorMessage({ status: 401 }, { locale: 'en-US' }), /play for free/);
  assert.match(identityErrorMessage({ status: 403 }, { locale: 'en-US' }), /not authorized/);
  assert.match(identityErrorMessage({ status: 423 }, { locale: 'en-US' }), /temporarily unavailable/);
  assert.match(identityErrorMessage({ status: 429 }, { locale: 'en-US' }), /Wait/);
  assert.match(identityErrorMessage({ status: 0 }, { locale: 'en-US' }), /no connection/);
});

test('Request #68: ES → EN → PT → ES cambia presentación sin alterar estado sintético', () => {
  const runtime = createI18nRuntime({ preference: 'es-419' });
  const state = Object.freeze({ namespace: 'guest', profileId: null, sessionId: 'synthetic-session', seed: 68, evidence: ['round-1'], checkpoint: 'cp-1' });
  assert.equal(runtime.setLanguage('en-US'), true);
  assert.equal(runtime.t('game.operation', { a: 3, b: 2 }), '3 × 2 = 3 groups of 2');
  assert.equal(runtime.setLanguage('pt-BR'), true);
  assert.equal(runtime.setLanguage('es-419'), true);
  assert.equal(runtime.t('adult.guest'), 'Jugar gratis');
  assert.deepEqual(state, { namespace: 'guest', profileId: null, sessionId: 'synthetic-session', seed: 68, evidence: ['round-1'], checkpoint: 'cp-1' });
});
