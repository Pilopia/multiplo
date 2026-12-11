/** Contratos editoriales locales de #62. No accede a red, TSV remoto ni audio. */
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
