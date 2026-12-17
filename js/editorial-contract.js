/** Contratos editoriales locales de #62/#71. No accede a red, TSV remoto ni audio. */
import { AUTHORIZED_LOCALES, CONTRACT_INVENTORY_KEYS } from './i18n-contract.js';
import { FOLA_APPLICATION_IDS } from './fola-catalog.js';
export const EDITORIAL_GLOSSARY_ES_419 = Object.freeze({
  brand: 'Múltiplo', mascotTechnicalId: 'Fola', freeAction: 'Jugar gratis', groups: 'grupos',
  groupMeaning: 'a grupos de b', hint: 'Pista', adultArea: 'Área para adultos', offline: 'sin conexión',
  unauthorized: 'Tu sesión ya no está disponible.', forbidden: 'Este acceso no está autorizado.',
  locked: 'El acceso está temporalmente bloqueado.', rateLimited: 'Espera un momento antes de intentar de nuevo.'
});
export const EDITORIAL_GLOSSARY_PT_BR = Object.freeze({
  brand: 'Múltiplo', mascotTechnicalId: 'Fola', freeAction: 'Jogar grátis', groups: 'grupos',
  groupMeaning: 'a grupos de b', multiplicationWord: 'vezes', tables: 'tabuada', hint: 'Dica',
  adultArea: 'Área para adultos', offline: 'sem conexão',
  unauthorized: 'Sua sessão não está mais disponível.', forbidden: 'Este acesso não está autorizado.',
  locked: 'O acesso está temporariamente bloqueado.', rateLimited: 'Espere um pouco antes de tentar novamente.'
});
export const EDITORIAL_GLOSSARY_EN_US = Object.freeze({
  brand: 'Múltiplo', mascotTechnicalId: 'Fola', freeAction: 'Play for free', groups: 'groups',
  groupMeaning: 'a groups of b', multiplicationWord: 'times', tables: 'tables', hint: 'Hint',
  adultArea: 'Grown-up area', offline: 'offline',
  unauthorized: 'Your session is no longer available.', forbidden: 'This access is not authorized.',
  locked: 'Access is temporarily locked.', rateLimited: 'Wait a moment before trying again.'
});
export const EDITORIAL_VOICE_MATRIX = Object.freeze([
  { view: 'bienvenida', event: 'welcome', key: 'adventure.welcome', audio_id: null },
  { view: 'continuidad', event: 'continue', key: 'adventure.continue', audio_id: null },
  { view: 'ayudas', event: 'hint', key: 'adventure.hint', audio_id: 'evento_ofrecer_pista' },
  { view: 'adultos', event: 'area', key: 'adult.area', audio_id: null },
  { view: 'autenticación', event: 'access-error', key: 'errors.generic', audio_id: null },
  { view: 'pwa/offline', event: 'offline', key: 'pwa.offline', audio_id: null },
  { view: 'accesibilidad', event: 'sound-toggle', key: 'accessibility.soundon', audio_id: null }
]);
export const EDITORIAL_VOICE_MATRIX_PT_BR = Object.freeze(EDITORIAL_VOICE_MATRIX.map((row) => Object.freeze({ ...row, locale: 'pt-BR' })));
export const EDITORIAL_VOICE_MATRIX_EN_US = Object.freeze(EDITORIAL_VOICE_MATRIX.map((row) => Object.freeze({ ...row, locale: 'en-US' })));
export const EDITORIAL_EVENTS = Object.freeze(['welcome', 'continue', 'hint', 'area', 'access-error', 'offline', 'sound-toggle']);

const ADVENTURE_ROWS = Object.freeze([
  { event: 'greeting', template: 'welcome', canonical_id: 'evento_bienvenida', key: 'adventure.welcome', text: '¡Hola! Vamos a descubrir cómo se multiplican las cosas.', context: 'aventura/inicio', status: 'associated' },
  { event: 'return', template: 'welcome-return', canonical_id: 'evento_bienvenida_regreso', key: 'adventure.welcome', text: '¡Qué alegría verte otra vez! Sigamos nuestra aventura.', context: 'aventura/regreso', status: 'associated' },
  { event: 'phase', template: 'adventure-phase', canonical_id: 'evento_comenzar_ronda', key: 'adventure.continue', text: 'Empecemos contando los objetos.', context: 'aventura/fase', status: 'associated' },
  { event: 'template', template: 'template-52-groups', canonical_id: 'evento_mostrar_grupos', key: 'game.groups', text: 'Mira cómo se forman grupos iguales.', context: 'aventura/plantilla', status: 'associated' },
  { event: 'hint', template: 'guided-hint', canonical_id: 'evento_ofrecer_pista', key: 'adventure.hint', text: 'Pista para seguir pensando.', context: 'aventura/pista', status: 'associated' },
  { event: 'correct', template: 'positive-feedback', canonical_id: 'evento_acierto_01', key: 'adventure.continue', text: '¡Muy bien!', context: 'aventura/acierto', status: 'associated' },
  { event: 'error', template: 'retry-feedback', canonical_id: 'evento_ayuda_reintentar', key: 'errors.generic', text: 'Probemos otra vez.', context: 'aventura/error', status: 'associated' },
  { event: 'strategy', template: 'repeated-sum', canonical_id: 'evento_suma_repetida', key: 'game.operation', text: 'Podemos sumar los grupos para encontrar el total.', context: 'aventura/estrategia', status: 'associated' },
  { event: 'challenge', template: 'optional-challenge', canonical_id: null, key: 'adventure.continue', text: '¡Encontramos un reto! Puedes probarlo o seguir jugando.', context: 'aventura/reto', status: 'text-only' },
  { event: 'omission', template: 'skip-challenge', canonical_id: null, key: 'adventure.continue', text: 'Puedes saltar este reto y seguir jugando.', context: 'aventura/omisión', status: 'text-only' },
  { event: 'closing', template: 'adventure-closing', canonical_id: 'evento_fin_ronda', key: 'adventure.continue', text: 'Terminamos este recorrido. ¡Nuestra aventura continúa!', context: 'aventura/cierre', status: 'associated' }
]);

const ADVENTURE_TRANSLATIONS = Object.freeze({
  'pt-BR': Object.freeze({
    greeting: 'Olá! Vamos descobrir como as coisas se multiplicam.', return: 'Que alegria ver você de novo! Vamos continuar nossa aventura.', phase: 'Vamos começar contando os objetos.', template: 'Veja como se formam grupos iguais.', hint: 'Dica para continuar pensando.', correct: 'Muito bem!', error: 'Vamos tentar outra vez.', strategy: 'Podemos somar os grupos para encontrar o total.', challenge: 'Encontramos um desafio! Você pode tentar ou continuar jogando.', omission: 'Você pode pular este desafio e continuar jogando.', closing: 'Terminamos este percurso. Nossa aventura continua!'
  }),
  'en-US': Object.freeze({
    greeting: 'Hi! Let us discover how things multiply.', return: 'It is great to see you again! Let us continue our adventure.', phase: 'Let us start by counting the objects.', template: 'Look at how equal groups are formed.', hint: 'Hint to keep thinking.', correct: 'Very good!', error: 'Let us try again.', strategy: 'We can add the groups to find the total.', challenge: 'We found a challenge! You can try it or keep playing.', omission: 'You can skip this challenge and keep playing.', closing: 'We finished this journey. Our adventure continues!'
  })
});

export const ADVENTURE_EVENT_INVENTORY = Object.freeze(ADVENTURE_ROWS.map(({ event }) => event));
export const ADVENTURE_TEMPLATES = Object.freeze(ADVENTURE_ROWS.map(({ template }) => template));
export const ADVENTURE_VOICE_MATRIX_VERSION = 'req-71-v1';
export const ADVENTURE_VOICE_MATRIX = Object.freeze(AUTHORIZED_LOCALES.flatMap((locale) => ADVENTURE_ROWS.map((row) => Object.freeze({
  ...row,
  locale,
  audio_id: row.canonical_id,
  ui_text: row.text,
  text: locale === 'es-419' ? row.text : ADVENTURE_TRANSLATIONS[locale][row.event]
}))));

export const ADVENTURE_MAPPING_EXTENSION = Object.freeze({
  version: 1,
  optional: true,
  families: Object.freeze(['achievement', 'reward']),
  rowShape: Object.freeze(['event', 'template', 'locale', 'canonical_id', 'text', 'context', 'status']),
  implemented: false
});

export const REQUEST_74_EVENT_INVENTORY = Object.freeze(['achievement-earned', 'wardrobe-open', 'accessory-equip', 'accessory-unequip', 'continue']);
const REQUEST_74_TEXT = Object.freeze({
  'es-419': Object.freeze({ 'achievement-earned': '¡Nuevo logro!', 'wardrobe-open': 'Vestuario de Múltiplo', 'accessory-equip': 'Equipar', 'accessory-unequip': 'Quitar', continue: 'Continuar' }),
  'pt-BR': Object.freeze({ 'achievement-earned': 'Nova conquista!', 'wardrobe-open': 'Guarda-roupa do Múltiplo', 'accessory-equip': 'Vestir', 'accessory-unequip': 'Tirar', continue: 'Continuar' }),
  'en-US': Object.freeze({ 'achievement-earned': 'New achievement!', 'wardrobe-open': "Múltiplo's wardrobe", 'accessory-equip': 'Equip', 'accessory-unequip': 'Remove', continue: 'Continue' })
});
export const REQUEST_74_VOICE_MATRIX = Object.freeze(AUTHORIZED_LOCALES.flatMap((locale) => REQUEST_74_EVENT_INVENTORY.map((event) => Object.freeze({
  event, locale, key: event === 'achievement-earned' ? 'celebration.title' : event === 'wardrobe-open' ? 'wardrobe.title' : event === 'accessory-equip' ? 'wardrobe.equip' : event === 'accessory-unequip' ? 'wardrobe.remove' : 'celebration.continue',
  text: REQUEST_74_TEXT[locale][event], audio_id: event === 'achievement-earned' ? 'evento_premio_estrella' : null,
  status: event === 'achievement-earned' ? 'associated' : 'text-only'
}))));
export const REQUEST_74_MAPPING_EXTENSION = Object.freeze({ version: 1, implemented: true, events: REQUEST_74_EVENT_INVENTORY, matrix: REQUEST_74_VOICE_MATRIX });

export function validateRequest74VoiceMapping(matrix = REQUEST_74_VOICE_MATRIX) {
  const errors = [];
  for (const row of Array.isArray(matrix) ? matrix : []) {
    const diagnostic = (rule, message) => errors.push({ event: row?.event || null, id: row?.audio_id || null, locale: row?.locale || null, text: row?.text || null, rule, message });
    if (!REQUEST_74_EVENT_INVENTORY.includes(row?.event)) diagnostic('event.unknown', 'evento fuera del incremento #74');
    if (!AUTHORIZED_LOCALES.includes(row?.locale)) diagnostic('locale.incompatible', 'locale no autorizado');
    if (!row?.key || !CONTRACT_INVENTORY_KEYS.includes(row.key)) diagnostic('key.unknown', 'clave i18n no inventariada');
    if (!row?.text) diagnostic('text.missing', 'texto equivalente faltante');
    if (!['associated', 'text-only'].includes(row?.status)) diagnostic('status.invalid', 'estado editorial inválido');
    if (row?.status === 'text-only' && row?.audio_id) diagnostic('id.unexpected', 'evento text-only no puede inventar audio');
  }
  for (const locale of AUTHORIZED_LOCALES) for (const event of REQUEST_74_EVENT_INVENTORY) if (!matrix.some((row) => row.locale === locale && row.event === event)) errors.push({ event, id: null, locale, text: null, rule: 'row.missing', message: 'fila requerida ausente' });
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors), rows: Object.freeze(matrix) });
}

const EVENT_ALIASES = Object.freeze({
  bienvenida: 'greeting', bienvenidaRegreso: 'return', bienvenida_regreso: 'return',
  mostrarGrupos: 'template', aventura: 'phase', comenzarRonda: 'phase',
  pista: 'hint', pistaPasoPaso: 'hint', ofrecerPista: 'hint', acierto: 'correct',
  respuestaCorrecta: 'correct', error: 'error', ayudaReintentar: 'error',
  estrategia: 'strategy', sumaRepetida: 'strategy', reto: 'challenge', retoTransicion: 'challenge',
  omision: 'omission', omitirReto: 'omission', cierre: 'closing', finRonda: 'closing'
});

function mappingDiagnostic(row, rule, message) {
  return Object.freeze({ event: row?.event ?? null, id: row?.canonical_id ?? row?.audio_id ?? null, locale: row?.locale ?? null, text: row?.text ?? null, rule, message });
}

function tsvText(row) {
  if (!row) return null;
  return row.text_visible ?? row.texto_visible ?? row.texto_es_original ?? row.pt_BR ?? row.en_US ?? null;
}

export function recordAdventureDiscrepancy(row, error) {
  return mappingDiagnostic(row, 'mapping.discrepancy', String(error));
}

export function validateAdventureVoiceMapping(matrix = ADVENTURE_VOICE_MATRIX, { tsvRows = [], requiredLocales = AUTHORIZED_LOCALES } = {}) {
  const errors = [];
  const rows = Array.isArray(matrix) ? matrix : [];
  const knownEvents = new Set(ADVENTURE_EVENT_INVENTORY);
  const knownTemplates = new Set(ADVENTURE_TEMPLATES);
  const expected = new Set();
  const tsvByKey = new Map();
  for (const raw of Array.isArray(tsvRows) ? tsvRows : []) {
    try {
      const normalized = normalizeTsvRow(raw);
      tsvByKey.set(`${normalized.locale || 'es-419'}:${normalized.id}`, { ...raw, ...normalized });
    } catch (error) {
      errors.push(recordAdventureDiscrepancy(raw, error.message));
    }
  }
  for (const row of rows) {
    const id = row?.canonical_id ?? row?.audio_id ?? null;
    const validLocale = requiredLocales.includes(row?.locale);
    const validId = id === null || (typeof id === 'string' && FOLA_APPLICATION_IDS.includes(id));
    const validStatus = row?.status === 'associated' || row?.status === 'text-only';
    if (!row?.event || !knownEvents.has(row.event)) errors.push(mappingDiagnostic(row, 'event.unknown', 'evento fuera del inventario observable'));
    if (!row?.template || !knownTemplates.has(row.template)) errors.push(mappingDiagnostic(row, 'template.unknown', 'plantilla fuera del contrato'));
    if (!row?.key || !CONTRACT_INVENTORY_KEYS.includes(row.key)) errors.push(mappingDiagnostic(row, 'key.unknown', 'clave i18n fuera del contrato'));
    if (!validLocale) errors.push(mappingDiagnostic(row, 'locale.incompatible', 'locale no exigible o incompatible'));
    if (!validId) errors.push(mappingDiagnostic(row, 'id.unassociated', 'ID canónico no asociado'));
    if (!row?.text || typeof row.text !== 'string' || !row.text.trim()) errors.push(mappingDiagnostic(row, 'text.missing', 'texto equivalente faltante'));
    if (!validStatus) errors.push(mappingDiagnostic(row, 'status.invalid', 'estado de asociación inválido'));
    if (row?.status === 'associated' && !id) errors.push(mappingDiagnostic(row, 'id.missing', 'ID canónico ausente'));
    if (row?.status === 'text-only' && id) errors.push(mappingDiagnostic(row, 'id.unexpected', 'un evento text-only no puede inventar audio'));
    if (row?.event && validLocale) expected.add(`${row.locale}:${row.event}`);
    const tsv = tsvByKey.get(`${row?.locale}:${id}`);
    if (row?.status === 'associated' && !tsv) errors.push(mappingDiagnostic(row, 'tsv.missing', 'ID/locale ausente en el fixture TSV'));
    if (tsv && tsvText(tsv) && row.text !== tsvText(tsv)) errors.push(mappingDiagnostic(row, 'text.mismatch', 'texto visible/equivalente no coincide con el fixture'));
  }
  for (const locale of requiredLocales) for (const event of ADVENTURE_EVENT_INVENTORY) if (!expected.has(`${locale}:${event}`)) errors.push(mappingDiagnostic({ event, locale }, 'row.missing', 'fila requerida ausente'));
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors), rows: Object.freeze(rows) });
}

export function exportAdventureVoiceMatrix(matrix = ADVENTURE_VOICE_MATRIX) {
  return `${JSON.stringify([...matrix].sort((a, b) => `${a.locale}:${a.event}`.localeCompare(`${b.locale}:${b.event}`)), null, 2)}\n`;
}

export function resolveAdventureVoice(event, locale = 'es-419') {
  const canonicalEvent = EVENT_ALIASES[event] || event;
  return ADVENTURE_VOICE_MATRIX.find((row) => row.locale === locale && row.event === canonicalEvent) || null;
}

export function validateVoiceMatrix(matrix = EDITORIAL_VOICE_MATRIX, { knownKeys = [], knownEvents = EDITORIAL_EVENTS } = {}) {
  const errors = []; const keys = new Set(knownKeys); const events = new Set(knownEvents);
  for (const row of matrix) {
    if (!row?.view || !row?.event || !row?.key) errors.push({ rule: 'row.shape', row });
    if (keys.size && !keys.has(row.key)) errors.push({ rule: 'key.unknown', key: row.key });
    if (events.size && !events.has(row.event)) errors.push({ rule: 'event.unknown', event: row.event });
    if (row.audio_id !== null && (typeof row.audio_id !== 'string' || !row.audio_id)) errors.push({ rule: 'audio_id.invalid', key: row.key });
    if (row.locale && !['es-419', 'pt-BR', 'en-US'].includes(row.locale)) errors.push({ rule: 'locale.unauthorized', locale: row.locale, key: row.key });
  }
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}
export function normalizeTsvRow(row) {
  if (!row || typeof row !== 'object') throw new TypeError('Fila TSV inválida.');
  const portuguese = row.locale === 'pt-BR' || Object.hasOwn(row, 'pt_BR') || Object.hasOwn(row, 'texto_pt_BR_tts_v4');
  const english = row.locale === 'en-US' || Object.hasOwn(row, 'en_US') || Object.hasOwn(row, 'texto_en_US_tts_v4');
  const fields = portuguese ? ['id', 'pt_BR', 'texto_pt_BR_tts_v4'] : english ? ['id', 'en_US', 'texto_en_US_tts_v4'] : ['id', 'texto_es_original', 'texto_es_tts_v4'];
  for (const field of fields) if (typeof row[field] !== 'string' || !row[field].trim()) throw new TypeError(`Campo TSV requerido: ${field}.`);
  return Object.freeze(portuguese
    ? { id: row.id, locale: 'pt-BR', pt_BR: row.pt_BR, texto_pt_BR_tts_v4: row.texto_pt_BR_tts_v4 }
    : english
      ? { id: row.id, locale: 'en-US', en_US: row.en_US, texto_en_US_tts_v4: row.texto_en_US_tts_v4 }
    : { id: row.id, texto_es_original: row.texto_es_original, texto_es_tts_v4: row.texto_es_tts_v4 });
}
export function recordTsvAccess({ url, locale = 'es-419', id = null, error = null } = {}) {
  if (typeof url !== 'string' || !url) throw new TypeError('URL TSV requerida.');
  return Object.freeze({ url, locale, id, ok: !error, error: error ? String(error) : null });
}
export function textFallback({ text, audio_id = null, locale = 'es-419', error = 'missing' } = {}) {
  return Object.freeze({ text: String(text || ''), audio_id, locale, error: String(error), playable: false });
}

/** Consume únicamente entradas locales ya validadas por el importador de #75. */
export function validateManifestVoiceMapping(matrix, manifest) {
  const entries = Array.isArray(manifest?.entries) ? manifest.entries : [];
  const byKey = new Map(entries.map((entry) => [`${entry.locale}:${entry.audio_id}`, entry]));
  const errors = [];
  for (const row of Array.isArray(matrix) ? matrix : []) {
    const id = row?.audio_id ?? row?.canonical_id;
    if (!id) continue;
    const entry = byKey.get(`${row.locale}:${id}`);
    if (!entry) errors.push(mappingDiagnostic(row, 'manifest.missing', 'audio_id/locale no está validado en el manifiesto local'));
    else if (entry.status !== 'validated') errors.push(mappingDiagnostic(row, 'manifest.unvalidated', 'la entrada local no está validada'));
    else {
      const entryText = row.locale === 'en-US'
        ? (entry.en_US ?? entry.text_visible ?? entry.texto_en_US_tts_v4)
        : row.locale === 'pt-BR'
          ? (entry.pt_BR ?? entry.text_visible ?? entry.texto_pt_BR_tts_v4)
          : (entry.texto_es_original ?? entry.text_visible ?? entry.texto_es_tts_v4);
      if (entryText && entryText !== row.text) errors.push(mappingDiagnostic(row, 'text.mismatch', `texto ${row.locale} no coincide con el texto de UI`));
      if (entry.context && row.context && entry.context !== row.context) errors.push(mappingDiagnostic(row, 'context.mismatch', 'contexto editorial no coincide con el manifiesto'));
    }
  }
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors), rows: Object.freeze(matrix || []) });
}

export function resolveValidatedManifestVoice(manifest, audio_id, locale = 'es-419') {
  const entry = manifest?.entries?.find((item) => item.locale === locale && item.audio_id === audio_id && item.status === 'validated');
  return entry ? Object.freeze({ ...entry }) : null;
}
