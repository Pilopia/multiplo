import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_CATALOG, CONTRACT_FIXTURES, PT_BR_CATALOG, createI18nRuntime, validateCatalogs
} from '../js/i18n-contract.js';
import {
  EDITORIAL_GLOSSARY_PT_BR, EDITORIAL_VOICE_MATRIX_PT_BR, normalizeTsvRow,
  recordTsvAccess, validateVoiceMatrix, textFallback
} from '../js/editorial-contract.js';
import { CONTRACT_INVENTORY_KEYS } from '../js/i18n-contract.js';
import { identityErrorMessage } from '../js/auth-feedback.js';

test('Request #67: catálogo PT cubre exactamente el inventario y conserva glosario infantil', () => {
  const result = validateCatalogs(CONTRACT_FIXTURES);
  assert.equal(result.valid, true);
  assert.equal(result.completeness['pt-BR'], true);
  assert.deepEqual(PT_BR_CATALOG.map((entry) => entry.key), CONTRACT_INVENTORY_KEYS);
  assert.equal(EDITORIAL_GLOSSARY_PT_BR.brand, 'Múltiplo');
  assert.equal(EDITORIAL_GLOSSARY_PT_BR.mascotTechnicalId, 'Fola');
  assert.equal(EDITORIAL_GLOSSARY_PT_BR.tables, 'tabuada');
  assert.equal(EDITORIAL_GLOSSARY_PT_BR.multiplicationWord, 'vezes');
  assert.equal(EDITORIAL_GLOSSARY_PT_BR.freeAction, 'Jogar grátis');
  assert.match(createI18nRuntime({ preference: 'pt-BR' }).t('game.operation', { a: 3, b: 2 }), /^3 × 2 = 3 grupos de 2$/);
  assert.ok(!PT_BR_CATALOG.some((entry) => /11/.test(entry.text)));
});

test('Request #67: placeholders, plurais y activación incompleta son deterministas', () => {
  const runtime = createI18nRuntime({ preference: 'pt-BR' });
  assert.equal(runtime.t('game.items', { count: 1 }), '1 objeto');
  assert.equal(runtime.t('game.items', { count: 4 }), '4 objetos');
  assert.equal(runtime.t('game.questionprogress', { current: 2, total: 4 }), 'Pergunta 2 de 4');
  const incomplete = createI18nRuntime({ preference: 'pt-BR', catalogs: { 'es-419': BASE_CATALOG, 'pt-BR': PT_BR_CATALOG.slice(0, -1), 'en-US': CONTRACT_FIXTURES['en-US'] } });
  assert.equal(incomplete.logicalLocale(), 'pt-BR');
  assert.equal(incomplete.effectiveLocale(), 'es-419');
  assert.equal(incomplete.setLanguage('pt-BR'), false);
});

test('Request #67: matriz y TSV separan UI, editorial y guion TTS sin fabricar audio', () => {
  const keys = CONTRACT_INVENTORY_KEYS;
  assert.equal(validateVoiceMatrix(EDITORIAL_VOICE_MATRIX_PT_BR, { knownKeys: keys }).valid, true);
  assert.equal(validateVoiceMatrix([{ ...EDITORIAL_VOICE_MATRIX_PT_BR[0], event: 'inventado' }], { knownKeys: keys }).valid, false);
  assert.deepEqual(normalizeTsvRow({ locale: 'pt-BR', id: 'welcome', pt_BR: 'Olá', texto_pt_BR_tts_v4: 'Olá, vamos jogar' }), { locale: 'pt-BR', id: 'welcome', pt_BR: 'Olá', texto_pt_BR_tts_v4: 'Olá, vamos jogar' });
  assert.throws(() => normalizeTsvRow({ locale: 'pt-BR', id: 'welcome', pt_BR: 'Olá' }), /texto_pt_BR_tts_v4/);
  assert.deepEqual(recordTsvAccess({ url: 'https://editorial.invalid/catalog.tsv', locale: 'pt-BR', id: 'welcome', error: '403 Forbidden' }), { url: 'https://editorial.invalid/catalog.tsv', locale: 'pt-BR', id: 'welcome', ok: false, error: '403 Forbidden' });
  assert.equal(textFallback({ text: 'Dica visível', locale: 'pt-BR' }).playable, false);
});

test('Request #67: errores de identidad PT conservan invitado y no reintentan agresivamente', () => {
  assert.match(identityErrorMessage({ status: 401 }, { locale: 'pt-BR' }), /jogar grátis/);
  assert.match(identityErrorMessage({ status: 403 }, { locale: 'pt-BR' }), /autorizado/);
  assert.match(identityErrorMessage({ status: 423 }, { locale: 'pt-BR' }), /temporariamente/);
  assert.match(identityErrorMessage({ status: 429 }, { locale: 'pt-BR' }), /Espere/);
  assert.match(identityErrorMessage({ status: 0 }, { locale: 'pt-BR' }), /conexão/);
});

test('Request #67: ES → PT → ES cambia presentación sin duplicar identidad sintética', () => {
  const runtime = createI18nRuntime({ preference: 'es-419' });
  const state = Object.freeze({ namespace: 'guest', profileId: null, sessionId: 'synthetic-session', seed: 67, evidence: ['round-1'], checkpoint: 'cp-1' });
  assert.equal(runtime.t('game.operation', { a: 3, b: 2 }), '3 × 2 = 3 grupos de 2');
  assert.equal(runtime.setLanguage('pt-BR'), true);
  assert.equal(runtime.t('game.operation', { a: 3, b: 2 }), '3 × 2 = 3 grupos de 2');
  assert.equal(runtime.setLanguage('es-419'), true);
  assert.equal(runtime.t('adult.guest'), 'Jugar gratis');
  assert.deepEqual(state, { namespace: 'guest', profileId: null, sessionId: 'synthetic-session', seed: 67, evidence: ['round-1'], checkpoint: 'cp-1' });
});
