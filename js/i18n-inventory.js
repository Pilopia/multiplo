import { BASE_CATALOG, CONTRACT_INVENTORY_KEYS } from './i18n-contract.js';

const SURFACES = Object.freeze({
  adventure: ['adventure.welcome', 'adventure.continue', 'adventure.hint', 'adventure.multiplication.prompt', 'adventure.multiplication.pending', 'adventure.multiplication.retry', 'adventure.multiplication.correct', 'adventure.multiplication.options', 'adventure.support.hint.offer', 'adventure.support.hint.action', 'adventure.support.hint.aria', 'adventure.support.hint.text', 'adventure.support.hint.series', 'adventure.support.hint.patterns', 'adventure.support.hint.patterns.step', 'adventure.support.hint.memory', 'adventure.support.alternative.offer', 'adventure.support.alternative.action', 'adventure.support.alternative.aria', 'adventure.support.alternative.text', 'adventure.support.alternative.series', 'adventure.support.alternative.patterns', 'adventure.support.alternative.patterns.step', 'adventure.support.alternative.memory', 'adventure.support.keep.action', 'game.questionprogress', 'game.items', 'game.groups', 'game.operation'],
  rewards: ['rewards.status', 'rewards.persistence.warning', 'celebration.title', 'celebration.continue'],
  wardrobe: ['wardrobe.title', 'wardrobe.equip', 'wardrobe.remove', 'wardrobe.empty'],
  adults: ['adult.area', 'adult.chooseprofile', 'adult.familieslink'],
  identity: ['adult.guest', 'adult.selectprofile', 'adult.profile.selected', 'adult.profile.none', 'adult.session.expired', 'adult.access.denied', 'adult.access.locked', 'adult.access.ratelimited', 'adult.access.network'],
  pwa: ['pwa.install', 'pwa.offline'],
  accessibility: ['accessibility.soundon', 'accessibility.soundoff', 'accessibility.sound.status.on', 'accessibility.sound.status.off', 'accessibility.repeat.explanation', 'accessibility.repeat.instruction', 'accessibility.audio.fallback', 'accessibility.focus', 'wardrobe.mute'],
  errors: ['errors.generic', 'errors.network', 'errors.unauthorized', 'errors.forbidden', 'errors.locked', 'errors.ratelimited'],
  offline: ['offline.unavailable'],
  editorial: ['editorial.audio.missing']
});

const surfaceFor = (key) => Object.freeze(Object.entries(SURFACES).filter(([, keys]) => keys.includes(key)).map(([surface]) => surface));

export const MESSAGE_INVENTORY = Object.freeze(BASE_CATALOG.map((entry) => Object.freeze({
  key: entry.key,
  context: entry.context,
  parameters: Object.freeze({ ...entry.parameters }),
  surfaces: surfaceFor(entry.key),
  ...(entry.audio_id ? { audio_id: entry.audio_id } : {})
})));

export const FUTURE_SURFACES_EXCLUDED = Object.freeze([
  'portal-familiar', 'traducciones-masivas', 'nuevos-mundos', 'audios-no-aprobados'
]);

export const FAMILIES_URL = 'https://pilopia.com/familias/';

export function inventoryKeys() {
  return MESSAGE_INVENTORY.map((entry) => entry.key);
}

export function validateInventory(inventory = MESSAGE_INVENTORY) {
  const errors = [];
  const seen = new Set();
  for (const entry of inventory) {
    if (!entry?.key || seen.has(entry.key)) errors.push({ rule: 'key.unique', key: entry?.key || null });
    if (!entry?.context || !Array.isArray(entry?.surfaces) || entry.surfaces.length === 0) errors.push({ rule: 'entry.shape', key: entry?.key || null });
    seen.add(entry?.key);
  }
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}

if (new Set(inventoryKeys()).size !== CONTRACT_INVENTORY_KEYS.length) throw new Error('El inventario i18n contiene claves duplicadas o desalineadas.');
