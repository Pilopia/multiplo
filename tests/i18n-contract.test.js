import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTHORIZED_LOCALES,
  BASE_CATALOG,
  CONTRACT_FIXTURES,
  I18nContractError,
  assertValidCatalogs,
  createI18nRuntime,
  validateCatalogs
} from '../js/i18n-contract.js';
import { FAMILIES_URL, FUTURE_SURFACES_EXCLUDED, MESSAGE_INVENTORY, inventoryKeys } from '../js/i18n-inventory.js';
import { audioFallback } from '../js/adventure-orchestrator.js';

const entry = (overrides = {}) => ({
  key: 'game.message', locale: 'es-419', text: 'Hola {name}', context: 'juego', parameters: { name: 'string' }, ...overrides
});
const catalog = (items) => ({ 'es-419': items });

test('el contrato tipado acepta los tres locales y conserva el alias es → es-419', () => {
  const result = assertValidCatalogs(CONTRACT_FIXTURES);
  assert.deepEqual(AUTHORIZED_LOCALES, ['es-419', 'pt-BR', 'en-US']);
  assert.equal(result.valid, true);
  const runtime = createI18nRuntime();
  assert.equal(runtime.resolveLocale('es'), 'es-419');
  assert.equal(runtime.language(), 'es');
  assert.equal(runtime.t('adventure.welcome'), '¡Hola! Soy Múltiplo');
  assert.equal(runtime.locales()['pt-BR'].enabled, false);
  assert.equal(runtime.locales()['en-US'].enabled, false);
  assert.equal(runtime.setLanguage('pt-BR'), true);
  assert.equal(runtime.t('adult.guest'), 'Jogar grátis');
});

test('valida interpolación y plural cerrado con parámetro numérico', () => {
  const valid = entry({ key: 'game.items', text: '{plural:count|one={count} objeto;other={count} objetos}', parameters: { count: 'number' } });
  assert.equal(validateCatalogs(catalog([valid]), { requiredKeys: [] }).valid, true);
  const invalid = validateCatalogs(catalog([entry({ text: 'Hola {Name}' })]), { requiredKeys: [], origin: 'fixture-invalid' });
  assert.equal(invalid.valid, false);
  assert.match(invalid.errors[0].rule, /placeholder/);
  assert.equal(invalid.errors[0].locale, 'es-419');
  assert.equal(invalid.errors[0].origin, 'fixture-invalid');
});

test('rechaza gramáticas, duplicados y compatibilidad de parámetros', () => {
  const cases = [
    ['Bad.Key', 'key.grammar'],
    ['game..message', 'key.grammar'],
    ['game-message', 'key.grammar']
  ];
  for (const [key, rule] of cases) {
    const result = validateCatalogs(catalog([entry({ key, text: 'ok', parameters: {} })]), { requiredKeys: [] });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((error) => error.rule === rule));
  }
  const duplicate = validateCatalogs(catalog([entry(), entry()]), { requiredKeys: [], origin: 'duplicate-fixture' });
  assert.ok(duplicate.errors.some((error) => error.rule === 'key.duplicate' && error.key === 'game.message'));
  const badPlural = validateCatalogs(catalog([entry({ text: '{plural:count|one=uno;one=otro}', parameters: { count: 'string' } })]), { requiredKeys: [] });
  assert.ok(badPlural.errors.some((error) => error.rule === 'plural.unique'));
  assert.ok(badPlural.errors.some((error) => error.rule === 'plural.other'));
  assert.ok(badPlural.errors.some((error) => error.rule === 'plural.numeric'));
});

test('no modifica catálogos de entrada y da diagnóstico trazable', () => {
  const source = [{ ...entry(), parameters: { name: 'string' } }];
  const before = structuredClone(source);
  const result = validateCatalogs(catalog(source), { requiredKeys: [], origin: 'synthetic.json' });
  assert.equal(result.valid, true);
  assert.deepEqual(source, before);
  const missing = validateCatalogs(catalog([{ ...entry(), parameters: {} }]), { requiredKeys: [], origin: 'synthetic.json' });
  assert.ok(missing.errors.every((error) => error.key && error.locale && error.rule && error.origin));
  assert.throws(() => assertValidCatalogs(catalog([{ ...entry(), key: 'INVALID' }]), { requiredKeys: [] }), I18nContractError);
});

test('fallback textual y audio_id son declarativos, sin acceso a transporte', () => {
  const runtime = createI18nRuntime({ catalogs: { 'es-419': BASE_CATALOG } });
  assert.equal(runtime.fallback('missing.key', 'Texto equivalente'), 'Texto equivalente');
  assert.equal(runtime.get('adventure.hint').audio_id, 'evento_ofrecer_pista');
  assert.equal(typeof globalThis.fetch, 'function');
});

test('el inventario cubre superficies presentes y excluye pantallas futuras', () => {
  assert.deepEqual(new Set(inventoryKeys()), new Set(BASE_CATALOG.map((entry) => entry.key)));
  for (const entry of MESSAGE_INVENTORY) {
    assert.ok(entry.key && entry.context && Array.isArray(entry.surfaces));
    assert.ok(entry.surfaces.length > 0, `superficie ausente para ${entry.key}`);
  }
  for (const surface of ['adventure', 'adults', 'pwa', 'accessibility', 'errors', 'offline']) {
    assert.ok(MESSAGE_INVENTORY.some((entry) => entry.surfaces.includes(surface)));
  }
  assert.equal(FAMILIES_URL, 'https://pilopia.com/familias/');
  assert.ok(FUTURE_SURFACES_EXCLUDED.includes('traducciones-masivas'));
  assert.deepEqual(audioFallback({ audio_id: 'evento_ofrecer_pista', locale: 'es', error: 'missing' }).textFallback, true);
});
