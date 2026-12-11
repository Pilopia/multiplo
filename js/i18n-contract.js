/**
 * Contrato i18n único de Múltiplo.
 *
 * Este módulo solo valida/resuelve datos locales. No conoce fetch, TSV, audio
 * ni servicios remotos; `audio_id` es una referencia declarativa opcional.
 */

export const AUTHORIZED_LOCALES = Object.freeze(['es-419', 'pt-BR', 'en-US']);
export const LEGACY_ALIASES = Object.freeze({ es: 'es-419' });
export const PARAMETER_TYPES = Object.freeze(['string', 'number', 'boolean']);
export const PLURAL_CATEGORIES = Object.freeze(['zero', 'one', 'two', 'few', 'many', 'other']);

const KEY_RE = /^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*)*$/;
const NAME_RE = /^[a-z][a-z0-9]*$/;
const SIMPLE_MARKER_RE = /\{([a-z][a-z0-9]*)\}/g;
const SOURCE_DEFAULT = 'catalogo-local';

export const CONTRACT_INVENTORY_KEYS = Object.freeze([
  'adventure.welcome', 'adventure.continue', 'adventure.hint',
  'adult.area', 'adult.chooseprofile', 'adult.familieslink',
  'pwa.install', 'pwa.offline', 'accessibility.soundon', 'accessibility.soundoff',
  'errors.generic', 'errors.network', 'offline.unavailable', 'game.questionprogress'
]);

export const BASE_CATALOG = Object.freeze([
  { key: 'adventure.welcome', locale: 'es-419', text: '¡Hola! Soy Múltiplo', context: 'inicio', parameters: {} },
  { key: 'adventure.continue', locale: 'es-419', text: 'Continuar', context: 'aventura', parameters: {} },
  { key: 'adventure.hint', locale: 'es-419', text: 'Pista para seguir pensando', context: 'juego', parameters: {}, audio_id: 'evento_ofrecer_pista' },
  { key: 'adult.area', locale: 'es-419', text: 'Área para adultos', context: 'identidad', parameters: {} },
  { key: 'adult.chooseprofile', locale: 'es-419', text: 'Elige un perfil', context: 'identidad', parameters: {} },
  { key: 'adult.familieslink', locale: 'es-419', text: 'Más información para familias', context: 'identidad', parameters: {} },
  { key: 'pwa.install', locale: 'es-419', text: 'Instalar Múltiplo', context: 'pwa', parameters: {} },
  { key: 'pwa.offline', locale: 'es-419', text: 'Puedes seguir jugando sin conexión', context: 'pwa', parameters: {} },
  { key: 'accessibility.soundon', locale: 'es-419', text: 'Silenciar sonido', context: 'accesibilidad', parameters: {} },
  { key: 'accessibility.soundoff', locale: 'es-419', text: 'Activar sonido', context: 'accesibilidad', parameters: {} },
  { key: 'errors.generic', locale: 'es-419', text: 'Algo no salió bien. Inténtalo de nuevo.', context: 'errores', parameters: {} },
  { key: 'errors.network', locale: 'es-419', text: 'No hay conexión. Puedes continuar jugando localmente.', context: 'errores', parameters: {} },
  { key: 'offline.unavailable', locale: 'es-419', text: 'Este contenido no está disponible sin conexión.', context: 'offline', parameters: {} },
  { key: 'game.questionprogress', locale: 'es-419', text: 'Pregunta {current} de {total}', context: 'juego', parameters: { current: 'number', total: 'number' } }
].map((entry) => Object.freeze(entry)));

export const CONTRACT_FIXTURES = Object.freeze({
  'es-419': BASE_CATALOG,
  'pt-BR': Object.freeze([{ key: 'adventure.welcome', locale: 'pt-BR', text: 'Olá! Eu sou Múltiplo', context: 'inicio', parameters: {} }]),
  'en-US': Object.freeze([{ key: 'adventure.welcome', locale: 'en-US', text: 'Hi! I am Múltiplo', context: 'inicio', parameters: {} }])
});

function clone(value) {
  return typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));
}

function diagnostic({ key = '<sin-clave>', locale = '<sin-locale>', rule, origin = SOURCE_DEFAULT, message }) {
  return Object.freeze({ key, locale, rule, origin, message });
}

export class I18nContractError extends Error {
  constructor(errors) {
    super(`Contrato i18n inválido (${errors.length} error${errors.length === 1 ? '' : 'es'}).`);
    this.name = 'I18nContractError';
    this.errors = Object.freeze(errors);
  }
}

function addError(errors, entry, rule, message, origin) {
  errors.push(diagnostic({ key: entry?.key, locale: entry?.locale, rule, origin: origin || entry?.origin || SOURCE_DEFAULT, message }));
}

function validateParameters(entry, errors) {
  const parameters = entry.parameters;
  if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters)) {
    addError(errors, entry, 'parameters.object', 'parameters debe ser un objeto tipado');
    return {};
  }
  for (const [name, type] of Object.entries(parameters)) {
    if (!NAME_RE.test(name)) addError(errors, entry, 'parameter.name', `nombre de parámetro inválido: ${name}`);
    if (!PARAMETER_TYPES.includes(type)) addError(errors, entry, 'parameter.type', `tipo de parámetro inválido: ${type}`);
  }
  return parameters;
}

function markerNames(text, entry, errors) {
  const names = [];
  let remainder = text;
  let match;
  while ((match = SIMPLE_MARKER_RE.exec(text))) names.push(match[1]);
  remainder = remainder.replace(SIMPLE_MARKER_RE, '');
  if (/[{}]/.test(remainder)) addError(errors, entry, 'placeholder.grammar', 'marcador fuera de la gramática {nombre}');
  SIMPLE_MARKER_RE.lastIndex = 0;
  return names;
}

function pluralNames(text, entry, errors) {
  if (!text.startsWith('{plural:') || !text.endsWith('}')) return null;
  const body = text.slice(8, -1);
  const separator = body.indexOf('|');
  const pluralName = body.slice(0, separator);
  if (separator <= 0 || !NAME_RE.test(pluralName)) {
    addError(errors, entry, 'plural.grammar', 'nombre de plural inválido');
    return [];
  }
  const categories = [];
  const names = [pluralName];
  const branches = body.slice(separator + 1).split(';');
  for (const branch of branches) {
    const separator = branch.indexOf('=');
    if (separator <= 0) { addError(errors, entry, 'plural.grammar', 'rama de plural inválida'); continue; }
    const category = branch.slice(0, separator);
    const value = branch.slice(separator + 1);
    if (!PLURAL_CATEGORIES.includes(category)) addError(errors, entry, 'plural.category', `categoría no permitida: ${category}`);
    if (categories.includes(category)) addError(errors, entry, 'plural.unique', `categoría repetida: ${category}`);
    categories.push(category);
    if (!value) addError(errors, entry, 'plural.text', 'texto de plural inválido');
    names.push(...markerNames(value, entry, errors));
  }
  if (categories.filter((category) => category === 'other').length !== 1) addError(errors, entry, 'plural.other', 'el plural requiere exactamente una rama other');
  return names;
}

function validateText(entry, errors) {
  if (typeof entry.text !== 'string' || !entry.text) { addError(errors, entry, 'text.type', 'text debe ser texto no vacío'); return []; }
  if (entry.text.startsWith('{plural:')) {
    const names = pluralNames(entry.text, entry, errors);
    if (names === null) addError(errors, entry, 'plural.grammar', 'plural fuera de la sintaxis cerrada');
    return names || [];
  }
  if (entry.text.includes('{plural:')) addError(errors, entry, 'plural.grammar', 'el plural debe ocupar la entrada completa');
  return markerNames(entry.text, entry, errors);
}

export function validateCatalogs(catalogs, { origin = SOURCE_DEFAULT, requiredKeys = CONTRACT_INVENTORY_KEYS } = {}) {
  const errors = [];
  if (!catalogs || typeof catalogs !== 'object' || Array.isArray(catalogs)) {
    return { valid: false, errors: [diagnostic({ rule: 'catalog.object', origin, message: 'catalogs debe ser un objeto por locale' })], entries: [] };
  }
  const entries = [];
  for (const [catalogLocale, catalog] of Object.entries(catalogs)) {
    if (!AUTHORIZED_LOCALES.includes(catalogLocale)) {
      errors.push(diagnostic({ key: '<catálogo>', locale: catalogLocale, rule: 'locale.authorized', origin, message: 'locale no autorizado' }));
      continue;
    }
    if (!Array.isArray(catalog)) {
      errors.push(diagnostic({ key: '<catálogo>', locale: catalogLocale, rule: 'catalog.array', origin, message: 'el catálogo debe ser una lista' }));
      continue;
    }
    const seen = new Set();
    for (const entry of catalog) {
      const item = entry && typeof entry === 'object' ? entry : {};
      const locale = item.locale || catalogLocale;
      const validationEntry = { ...item, locale, origin };
      if (seen.has(item.key)) addError(errors, validationEntry, 'key.duplicate', 'clave duplicada', origin);
      seen.add(item.key);
      if (locale !== catalogLocale) addError(errors, validationEntry, 'locale.match', 'locale de entrada no coincide con el catálogo', origin);
      if (typeof item.key !== 'string' || !KEY_RE.test(item.key)) addError(errors, validationEntry, 'key.grammar', 'clave fuera de la gramática segmento(.segmento)*', origin);
      if (typeof item.context !== 'string' || !item.context) addError(errors, validationEntry, 'context.required', 'contexto requerido', origin);
      const parameters = validateParameters(validationEntry, errors);
      const names = validateText(validationEntry, errors);
      for (const name of names) {
        if (!Object.hasOwn(parameters, name)) addError(errors, validationEntry, 'parameter.declared', `marcador no declarado: ${name}`, origin);
      }
      if (names.some((name) => item.text?.startsWith('{plural:')) && parameters[names[0]] !== 'number') addError(errors, validationEntry, 'plural.numeric', 'el parámetro del plural debe ser numérico', origin);
      if (item.audio_id !== undefined && (typeof item.audio_id !== 'string' || !item.audio_id)) addError(errors, validationEntry, 'audio_id.optional', 'audio_id debe ser texto no vacío', origin);
      entries.push(Object.freeze({ ...clone(item), locale }));
    }
  }
  const byLocale = Object.groupBy ? Object.groupBy(entries, (entry) => entry.locale) : entries.reduce((groups, entry) => ((groups[entry.locale] ||= []).push(entry), groups), {});
  const completeness = Object.fromEntries(AUTHORIZED_LOCALES.map((locale) => [locale, requiredKeys.every((key) => (byLocale[locale] || []).some((entry) => entry.key === key))]));
  return { valid: errors.length === 0, errors: Object.freeze(errors), entries: Object.freeze(entries), completeness: Object.freeze(completeness) };
}

export function assertValidCatalogs(catalogs, options) {
  const result = validateCatalogs(catalogs, options);
  if (!result.valid) throw new I18nContractError(result.errors);
  return result;
}

export function createI18nRuntime({ catalogs = CONTRACT_FIXTURES, language = 'es', origin = SOURCE_DEFAULT, requiredKeys = CONTRACT_INVENTORY_KEYS } = {}) {
  const validation = assertValidCatalogs(catalogs, { origin, requiredKeys });
  const byLocale = new Map(validation.entries.map((entry) => [`${entry.locale}:${entry.key}`, entry]));
  const resolvedLocale = LEGACY_ALIASES[language] || language;
  let currentLanguage = language;
  const status = Object.freeze(Object.fromEntries(AUTHORIZED_LOCALES.map((locale) => [locale, Object.freeze({
    authorized: true,
    alias: false,
    assigned: locale === 'es-419',
    complete: validation.completeness[locale] === true,
    enabled: locale === 'es-419' && validation.completeness[locale] === true
  })])));
  const resolveLocale = (requested) => LEGACY_ALIASES[requested] || requested;
  const isEnabled = (requested) => status[resolveLocale(requested)]?.enabled === true;
  const translate = (key, parameters = {}, requested = currentLanguage) => {
    const locale = resolveLocale(requested);
    const entry = isEnabled(requested) ? byLocale.get(`${locale}:${key}`) : undefined;
    if (!entry) return undefined;
    return entry.text.replace(/\{([a-z][a-z0-9]*)\}/g, (_, name) => String(parameters[name] ?? `{${name}}`));
  };
  return Object.freeze({
    language: () => currentLanguage,
    setLanguage: (next) => { if (!isEnabled(next) && next !== 'es') return false; currentLanguage = next; return true; },
    resolveLocale,
    isEnabled,
    locales: () => status,
    get: (key, requested = currentLanguage) => byLocale.get(`${resolveLocale(requested)}:${key}`),
    t: translate,
    fallback: (key, text, requested = currentLanguage) => translate(key, {}, requested) ?? text
  });
}
