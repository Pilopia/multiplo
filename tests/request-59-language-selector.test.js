import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTHORIZED_LOCALES, CONTRACT_FIXTURES, LOCALE_LABELS, createI18nRuntime,
  createLanguageSelectorModel, createLocalePreferenceStore, normalizeLocaleTag, resolveLocale,
  validateCatalogs
} from '../js/i18n-contract.js';

const storage = () => {
  const values = new Map();
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)) };
};

test('Request #59: resolver puro aplica precedencia, alias y fallback estable', () => {
  assert.equal(resolveLocale({ preference: 'es', browserLanguages: ['pt-BR'] }), 'es-419');
  assert.equal(resolveLocale({ browserLanguages: ['xx', 'pt_PT'] }), 'pt-BR');
  assert.equal(resolveLocale({ browserLanguages: ['xx'], country: 'BR' }), 'pt-BR');
  assert.equal(resolveLocale({ browserLanguages: ['xx'], country: '??' }), 'en-US');
  assert.equal(resolveLocale({ preference: 'bad value', browserLanguages: [null, 'pt-BR'] }), 'pt-BR');
  assert.equal(normalizeLocaleTag('ES'), 'es-419');
  assert.equal(normalizeLocaleTag('en_us'), 'en-US');
  assert.equal(normalizeLocaleTag('{malformed}'), null);
});

test('Request #59: locale lógico incompleto no sustituye la preferencia ni habilita catálogo', () => {
  const runtime = createI18nRuntime({ preference: 'pt-BR', requiredKeys: ['adventure.welcome'] });
  assert.equal(runtime.logicalLocale(), 'pt-BR');
  assert.equal(runtime.effectiveLocale(), 'pt-BR');
  assert.equal(runtime.locales()['pt-BR'].complete, true);
  const partial = createI18nRuntime({ preference: 'pt-BR', catalogs: { 'es-419': CONTRACT_FIXTURES['es-419'], 'pt-BR': CONTRACT_FIXTURES['pt-BR'].slice(0, 1), 'en-US': CONTRACT_FIXTURES['en-US'] } });
  assert.equal(partial.logicalLocale(), 'pt-BR');
  assert.equal(partial.effectiveLocale(), 'es-419');
  assert.equal(partial.locales()['pt-BR'].enabled, false);
  assert.equal(partial.setLanguage('pt-BR'), false);
});

test('Request #67: fixtures ES/PT validan forma y EN permanece incompleto', () => {
  const result = validateCatalogs(CONTRACT_FIXTURES);
  assert.equal(result.valid, true);
  assert.deepEqual(Object.keys(result.completeness), AUTHORIZED_LOCALES);
  assert.equal(result.completeness['es-419'], true);
  assert.equal(result.completeness['pt-BR'], true);
  assert.equal(result.completeness['en-US'], false);
});

test('Request #59: selector comparte endónimos, estado y evento local sin audio', () => {
  const events = [];
  const runtime = createI18nRuntime({ requiredKeys: ['adventure.welcome'], onLanguageChange: (event) => events.push(event) });
  const model = createLanguageSelectorModel({ runtime });
  assert.deepEqual(model.map((item) => item.label), Object.values(LOCALE_LABELS));
  assert.equal(model.find((item) => item.locale === 'pt-BR').disabled, false);
  assert.equal(model.find((item) => item.locale === 'en-US').disabled, false);
  assert.equal(model.find((item) => item.locale === 'pt-BR').activate(), true);
  assert.equal(events[0].effective, 'pt-BR');
  assert.equal(events[0].source, 'manual');
});

test('Request #59: preferencia versionada queda aislada por invitado/perfil y degrada a memoria', () => {
  const backing = storage();
  const guest = createLocalePreferenceStore({ storage: backing, namespace: 'guest' });
  const profile = createLocalePreferenceStore({ storage: backing, namespace: '11111111-1111-4111-8111-111111111111' });
  guest.write('es'); profile.write('pt-BR');
  assert.equal(guest.read(), 'es-419');
  assert.equal(profile.read(), 'pt-BR');
  assert.notEqual(guest.key, profile.key);
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  const memory = createLocalePreferenceStore({ storage: blocked });
  assert.equal(memory.write('en-US'), false);
  assert.equal(memory.read(), 'en-US');
});
