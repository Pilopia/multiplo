import { BASE_CATALOG, CONTRACT_INVENTORY_KEYS } from './i18n-contract.js';

const SURFACES = Object.freeze({
  adventure: ['adventure.welcome', 'adventure.continue', 'adventure.hint', 'game.questionprogress'],
  adults: ['adult.area', 'adult.chooseprofile', 'adult.familieslink'],
  pwa: ['pwa.install', 'pwa.offline'],
  accessibility: ['accessibility.soundon', 'accessibility.soundoff'],
  errors: ['errors.generic', 'errors.network'],
  offline: ['offline.unavailable']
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
  'selector-de-idioma', 'portal-familiar', 'traducciones-masivas', 'nuevos-mundos', 'audios-no-aprobados'
]);

export const FAMILIES_URL = 'https://pilopia.com/familias/';

export function inventoryKeys() {
  return MESSAGE_INVENTORY.map((entry) => entry.key);
}

if (new Set(inventoryKeys()).size !== CONTRACT_INVENTORY_KEYS.length) throw new Error('El inventario i18n contiene claves duplicadas o desalineadas.');
