import test from 'node:test';
import assert from 'node:assert/strict';
import { createCelebrationPayload, createCelebrationState, createCelebrationStore, CELEBRATION_COPY } from '../js/wardrobe-celebration.js';
import { createI18nRuntime } from '../js/i18n-contract.js';

const storage = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
};

test('Request #74: celebración versionada es idempotente y aislada por perfil', () => {
  const backing = storage();
  const payload = createCelebrationPayload({ eventId: 'cycle-1:achievement.first-cycle', achievementId: 'achievement.first-cycle', accessoryId: 'accessory.glasses', text: '¡Nuevo logro!' });
  const first = createCelebrationStore({ storage: backing, namespace: 'guest' });
  assert.equal(first.present(payload).presented, true);
  assert.equal(first.present(payload).duplicate, true);
  assert.equal(createCelebrationStore({ storage: backing, namespace: 'guest' }).read().last.accessoryId, 'accessory.glasses');
  assert.equal(createCelebrationStore({ storage: backing, namespace: '11111111-1111-4111-8111-111111111111' }).read().last, null);
});

test('Request #74: corrupción, cuota y almacenamiento ausente conservan fallback en memoria', () => {
  const warnings = [];
  const store = createCelebrationStore({ storage: { getItem: () => '{bad', setItem: () => { throw new Error('quota'); } }, onWarning: (key) => warnings.push(key) });
  const result = store.present({ eventId: 'synthetic', text: 'Texto visible', locale: 'es-419' });
  assert.equal(result.presented, true);
  assert.equal(store.isPersistent(), false);
  assert.ok(warnings.length > 0);
  assert.deepEqual(createCelebrationState('guest'), { version: 1, namespace: 'guest', processedEventIds: [], last: null });
});

test('Request #74: los tres locales tienen texto visible y no exponen claves', () => {
  for (const locale of Object.keys(CELEBRATION_COPY)) {
    const runtime = createI18nRuntime({ preference: locale });
    assert.ok(runtime.t('celebration.title'));
    assert.ok(runtime.t('wardrobe.equip'));
    assert.ok(!runtime.t('wardrobe.equip').includes('wardrobe.'));
  }
});
