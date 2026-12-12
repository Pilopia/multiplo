import test from 'node:test';
import assert from 'node:assert/strict';
import { ACCESSORY_IDS, ACCESSORY_LAYER_CATALOG, composeAccessoryLayers, createAccessoryStore, getAccessoryCatalog, validateAccessoryResource } from '../js/accessory-layer-composition.js';
import { createEmptyRewardState } from '../js/achievements-rewards.js';

const UUID = '11111111-1111-4111-8111-111111111111';
const unlocked = Object.fromEntries(ACCESSORY_IDS.map((id) => [id, { accessoryId: id }]));
const backing = () => ({ values: new Map(), getItem(key) { return this.values.get(key) || null; }, setItem(key, value) { this.values.set(key, value); }, removeItem(key) { this.values.delete(key); } });

test('catálogo gráfico exacto enlaza los cinco IDs de #72 con recursos locales', () => {
  assert.deepEqual(getAccessoryCatalog().map(({ id }) => id), ACCESSORY_IDS);
  assert.deepEqual(ACCESSORY_LAYER_CATALOG.map(({ title }) => title), ['gafas', 'sombrero', 'zapatos', 'capa', 'armadura/traje']);
  for (const item of ACCESSORY_LAYER_CATALOG) {
    assert.match(item.resource, /^assets\/accessories\/[^/]+\.svg$/);
    assert.deepEqual(Object.keys(item.anchors).sort(), ['celebrando', 'hablando', 'normal', 'pensando']);
    assert.deepEqual(item.anchors.normal, { x: 0, y: 0, width: 1, height: 1 });
  }
});

test('composición determinista conserva la base y ordena las cinco capas por slot', () => {
  const first = composeAccessoryLayers({ state: 'normal', selectedAccessoryIds: [...ACCESSORY_IDS], unlockedAccessoryIds: ACCESSORY_IDS });
  const second = composeAccessoryLayers({ state: 'normal', selectedAccessoryIds: [...ACCESSORY_IDS].reverse(), unlockedAccessoryIds: ACCESSORY_IDS });
  assert.deepEqual(first.layers.map(({ id }) => id), ['accessory.cape', 'accessory.suit', 'accessory.shoes', 'accessory.glasses', 'accessory.hat']);
  assert.deepEqual(second.layers, first.layers);
  assert.equal(first.basePreserved, true);
  assert.equal(first.rejected.length, 0);
  assert.equal(first.layers.find(({ id }) => id === 'accessory.cape').order, 0);
  assert.ok(first.layers.find(({ id }) => id === 'accessory.cape').order < 1, 'la capa trasera queda detrás de la mascota base');
});

test('recurso ausente, corrupto o incompatible se omite sin sustituto ficticio', () => {
  const item = ACCESSORY_LAYER_CATALOG[0];
  assert.equal(validateAccessoryResource(item, { resourceExists: () => false }).reason, 'missing-resource');
  assert.equal(validateAccessoryResource(item, { resourceValid: () => false }).reason, 'corrupt-resource');
  assert.equal(validateAccessoryResource({ ...item, compatibleStates: ['normal'] }, { state: 'pensando' }).reason, 'incompatible-state');
  const result = composeAccessoryLayers({ selectedAccessoryIds: [item.id], unlockedAccessoryIds: [item.id], resourceExists: () => false });
  assert.deepEqual(result.layers, []); assert.equal(result.basePreserved, true); assert.equal(result.rejected[0].reason, 'missing-resource');
});

test('store rechaza bloqueados/desconocidos y aísla dos namespaces sin mutar rewards', () => {
  const storage = backing();
  const rewardsA = { ...createEmptyRewardState(UUID), accessories: { 'accessory.glasses': { accessoryId: 'accessory.glasses' } } };
  const rewardsB = { ...createEmptyRewardState('guest'), accessories: { 'accessory.hat': { accessoryId: 'accessory.hat' } } };
  const a = createAccessoryStore({ storage, namespace: UUID, rewardState: rewardsA });
  const b = createAccessoryStore({ storage, namespace: 'guest', rewardState: rewardsB });
  assert.equal(a.equip('accessory.glasses').ok, true);
  const before = a.read();
  assert.equal(a.equip('accessory.hat').reason, 'locked-accessory');
  assert.equal(a.equip('accessory.unknown').reason, 'unknown-accessory');
  assert.deepEqual(a.read(), before);
  assert.equal(b.read().selectedAccessoryIds.length, 0);
  assert.equal(b.equip('accessory.hat').ok, true);
  assert.deepEqual(a.read().selectedAccessoryIds, ['accessory.glasses']);
  assert.deepEqual(b.read().selectedAccessoryIds, ['accessory.hat']);
});

test('fallback en memoria no promete persistencia cuando storage falla', () => {
  const warnings = [];
  const store = createAccessoryStore({ storage: { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }, namespace: 'guest', rewardState: { accessories: unlocked }, onWarning: (key) => warnings.push(key) });
  assert.equal(store.isPersistent(), false);
  assert.ok(warnings.includes('rewards.persistence.warning'));
  assert.deepEqual(store.read().selectedAccessoryIds, []);
});
