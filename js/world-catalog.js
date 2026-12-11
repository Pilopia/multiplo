/** Catálogo declarativo versionado; objetivos son metadatos, no actividades. */
import { ACTIVITY_CATALOG, ACTIVITY_CATALOG_VERSION, ACTIVITY_FAMILIES } from './activity-catalog.js';
export const WORLD_CATALOG_VERSION = 'm01.1';
const OBJECTIVES = Object.freeze([
  Object.freeze({ id: 'objective-groups', kind: 'agrupaciones', order: 1, text: 'Reconocer grupos iguales.' }),
  Object.freeze({ id: 'objective-repeated-sums', kind: 'sumas-repetidas', order: 2, text: 'Relacionar grupos con sumas repetidas.' }),
  Object.freeze({ id: 'objective-counting', kind: 'conteo', order: 3, text: 'Contar los elementos de los grupos.' }),
  Object.freeze({ id: 'objective-interval-counting', kind: 'conteo-por-intervalos', order: 4, text: 'Contar avanzando por intervalos.' }),
  Object.freeze({ id: 'objective-patterns', kind: 'patrones', order: 5, text: 'Observar patrones numéricos.' }),
  Object.freeze({ id: 'objective-series', kind: 'series', order: 6, text: 'Continuar series sencillas.' })
]);
const levels = Object.freeze(Array.from({ length: 10 }, (_, index) => {
  const table = index + 1;
  return Object.freeze({
    levelId: `world-1-level-${table}`, level: table, table, a: table,
    factors: Object.freeze(Array.from({ length: 10 }, (_, b) => b + 1)),
    objectives: OBJECTIVES,
    text: Object.freeze({ name: `Tabla del ${table}`, ariaLabel: `Tabla del ${table}` }),
    name: `Tabla del ${table}`,
    ariaLabel: `Tabla del ${table}`
  });
}));
const WORLD_1 = Object.freeze({
  worldId: 'world-1', version: WORLD_CATALOG_VERSION, enabled: true,
  text: Object.freeze({ name: 'Mundo 1', ariaLabel: 'Mundo 1' }), levels, objectives: OBJECTIVES,
  activityCatalogVersion: ACTIVITY_CATALOG_VERSION, activityFamilies: ACTIVITY_FAMILIES, activityCatalog: ACTIVITY_CATALOG
});
export const WORLD_CATALOG = Object.freeze({ catalogVersion: WORLD_CATALOG_VERSION, worlds: Object.freeze([WORLD_1]) });
export const LEVELS_CATALOG = levels;
export const OBJECTIVE_CATALOG = OBJECTIVES;
export { ACTIVITY_CATALOG, ACTIVITY_CATALOG_VERSION, ACTIVITY_FAMILIES };

function valid(catalog) {
  if (!catalog || typeof catalog !== 'object' || !Array.isArray(catalog.worlds)) throw new TypeError('Catálogo de mundos inválido.');
  return catalog;
}
export function getEnabledWorlds(catalog = WORLD_CATALOG) { return valid(catalog).worlds.filter((world) => world?.enabled === true); }
export function getEnabledLevels(catalog = WORLD_CATALOG) { return getEnabledWorlds(catalog).flatMap((world) => Array.isArray(world.levels) ? world.levels : []); }
export function getPublishableWorlds(catalog = WORLD_CATALOG) { return getEnabledWorlds(catalog); }
export function getCatalogLevel(level, catalog = WORLD_CATALOG) { return getEnabledLevels(catalog).find((item) => item.level === Number(level)) || null; }
export function getAllCatalogPairs(catalog = WORLD_CATALOG) {
  return getEnabledLevels(catalog).flatMap((config) => config.factors.map((b) => ({ level: config.level, levelId: config.levelId, a: config.a, b, product: config.a * b, operationLabel: `${config.a} × ${b}`, groupsDescription: `${config.a} grupos de ${b}` })));
}
export function getWorldActivityCatalog(catalog = WORLD_CATALOG) { return getEnabledWorlds(catalog).flatMap((world) => world.activityCatalog || []); }
export function validateWorldCatalog(catalog = WORLD_CATALOG) {
  const worlds = valid(catalog).worlds;
  if (!worlds.length) throw new Error('El catálogo debe contener un mundo.');
  worlds.forEach((world) => {
    if (!world.worldId || !world.version || !Array.isArray(world.levels)) throw new Error('Mundo inválido.');
    world.levels.forEach((level) => { if (!level.levelId || !Number.isInteger(level.table) || level.factors.length !== 10) throw new Error('Nivel inválido.'); });
  });
  return true;
}
validateWorldCatalog();
