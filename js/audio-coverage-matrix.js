import { AUTHORIZED_LOCALES } from './i18n-contract.js';
import { ADVENTURE_VOICE_MATRIX } from './editorial-contract.js';
import { ACTIVITY_CATALOG, ACTIVITY_PHASES } from './activity-catalog.js';
import { ACHIEVEMENT_CATALOG, ACCESSORY_CATALOG } from './achievements-rewards.js';

export const AUDIO_COVERAGE_STATES = Object.freeze(['covered', 'missing', 'extra', 'invalid', 'not-applicable']);

const freeze = (value) => Object.freeze(value);
const locales = (value) => (Array.isArray(value) && value.length ? value : AUTHORIZED_LOCALES).filter((item, index, all) => AUTHORIZED_LOCALES.includes(item) && all.indexOf(item) === index);
const key = (locale, event, id = null) => `${locale}:${event}:${id ?? ''}`;

/** Enumerates contracts already shipped; it never guesses future IDs. */
export function enumerateReachableAudioEvents({ adventure = ADVENTURE_VOICE_MATRIX, activities = ACTIVITY_CATALOG, achievements = ACHIEVEMENT_CATALOG, accessories = ACCESSORY_CATALOG } = {}) {
  const events = [];
  const seen = new Set();
  const add = (event) => { if (!event?.event || seen.has(event.event)) return; seen.add(event.event); events.push(freeze({ event: event.event, template: event.template ?? null, audio_id: event.audio_id ?? event.canonical_id ?? null, text: event.ui_text ?? event.text ?? '', context: event.context ?? null, status: event.status ?? 'associated', source: event.source ?? 'editorial-contract' })); };
  for (const row of adventure.filter((item) => item.locale === 'es-419')) add(row);
  for (const family of activities) { add({ event: `family:${family.family}`, audio_id: family.templates[0]?.audio_id ?? null, text: family.title, context: 'activity-catalog', source: 'activity-catalog' }); for (const phase of ACTIVITY_PHASES) add({ event: `phase:${phase}`, audio_id: null, text: phase, context: 'activity-catalog', status: 'text-only', source: 'activity-catalog' }); }
  for (const item of achievements) add({ event: `achievement:${item.id}`, audio_id: null, text: item.title, context: 'rewards-catalog', status: 'text-only', source: 'rewards-catalog' });
  for (const item of accessories) add({ event: `wardrobe:${item.id}`, audio_id: null, text: item.title, context: 'rewards-catalog', status: 'text-only', source: 'rewards-catalog' });
  return freeze(events);
}

function entriesFor(manifest) { return Array.isArray(manifest) ? manifest : (Array.isArray(manifest?.entries) ? manifest.entries : []); }
function pendingFor(manifest, audioId, locale, event = null) { return (Array.isArray(manifest?.pending) ? manifest.pending : []).find((item) => item.audio_id === audioId && item.locale === locale && (event === null || item.event === event)); }
function visibleTextFor(entry, locale, fallback = '') {
  if (!entry) return fallback;
  if (locale === 'pt-BR') return entry.pt_BR ?? entry.text_visible ?? entry.texto_pt_BR_tts_v4 ?? fallback;
  if (locale === 'en-US') return entry.en_US ?? entry.text_visible ?? entry.texto_en_US_tts_v4 ?? fallback;
  return entry.texto_es_original ?? entry.text_visible ?? entry.texto_es_tts_v4 ?? fallback;
}

export function buildAudioCoverageMatrix({ events = enumerateReachableAudioEvents(), manifests = {}, catalogVersion = null, locales: requestedLocales = AUTHORIZED_LOCALES } = {}) {
  const requiredLocales = locales(requestedLocales); const rows = []; const expected = new Set();
  for (const event of events) for (const locale of requiredLocales) {
    const localized = event.locale && event.locale !== locale ? null : event;
    const id = localized?.audio_id ?? null; expected.add(key(locale, event.event, id));
    const manifest = manifests[locale] ?? manifests;
    const candidates = id === null ? [] : entriesFor(manifest).filter((item) => item.locale === locale && (item.audio_id === id || item.event === event.event));
    const entry = candidates.find((item) => item.audio_id === id) ?? candidates.find((item) => item.event === event.event); const text = visibleTextFor(entry, locale, localized?.text ?? '');
    const pending = id === null ? pendingFor(manifest, null, locale, event.event) : pendingFor(manifest, id, locale);
    let state = 'not-applicable'; let error = null;
    if (id !== null) {
      if (!entry) { state = 'missing'; error = pending?.message ?? 'recurso no validado en el manifiesto local'; }
      else if (entry.status !== 'validated') { state = 'invalid'; error = `estado de manifiesto no válido: ${entry.status}`; }
      else if (entry.audio_id !== id || (entry.event && entry.event !== event.event)) { state = 'invalid'; error = 'ID o evento discrepante'; }
      else if (entry.context && event.context && entry.context !== event.context) { state = 'invalid'; error = 'contexto editorial no coincide'; }
      else state = 'covered';
    }
    rows.push(freeze({ event: event.event, locale, audio_id: id, text, context: event.context, url: entry?.url ?? pending?.url ?? null, state, error, source: event.source }));
  }
  for (const locale of requiredLocales) for (const entry of entriesFor(manifests[locale] ?? manifests)) {
    if (!entry?.locale || entry.locale !== locale) continue;
    const match = rows.some((row) => row.locale === locale && row.audio_id === entry.audio_id);
    if (!match) rows.push(freeze({ event: entry.event ?? null, locale, audio_id: entry.audio_id ?? null, text: entry.text_visible ?? '', context: entry.context ?? null, url: entry.url ?? null, state: 'extra', error: 'entrada no asociada a un evento real', source: 'manifest' }));
  }
  rows.sort((a, b) => `${a.locale}:${a.event}:${a.audio_id ?? ''}`.localeCompare(`${b.locale}:${b.event}:${b.audio_id ?? ''}`));
  return freeze({ schema_version: 'req-79-coverage-v1', catalog_version: catalogVersion, locales: requiredLocales, rows: freeze(rows), certified: false, inventory: 'separate-approved-reference' });
}

export const createAudioCoverageMatrix = buildAudioCoverageMatrix;
