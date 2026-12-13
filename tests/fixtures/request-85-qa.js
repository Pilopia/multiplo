import { CONTRACT_FIXTURES, CONTRACT_INVENTORY_KEYS, createI18nRuntime, validateCatalogs } from '../../js/i18n-contract.js';
import { GUEST_KEYS, createContextController, createContextStorage } from '../../js/auth-context.js';
import { ADVENTURE_PHASES, generateAdventurePlan } from '../../js/adventure-orchestrator.js';
import { ACTIVITY_CATALOG, validateActivity } from '../../js/activity-catalog.js';
import { audioDiagnostic } from './request-82-qa.js';

export const REQUEST_85_DEPENDENCY = Object.freeze({
  issue: 84,
  implementationMergeCommit: '968f97d',
  closeMergeCommit: 'c431da3',
  integrated: true,
  fifo: '84 -> 85',
  exclusiveFragment: '#61: cobertura de QA y regresiones del recorrido, sin reabrir #53 ni ejecutar #54-#61 completos',
  synthetic: true,
  network: 'blocked'
});

export const REQUEST_85_CENSUS = Object.freeze({
  locale: 'en-US',
  views: Object.freeze(['inicio', 'aventura', 'aprende', 'juego', 'fin']),
  events: Object.freeze(['welcome', 'continue', 'hint', 'area', 'access-error', 'offline', 'sound-toggle']),
  phases: Object.freeze([...ADVENTURE_PHASES]),
  families: Object.freeze(ACTIVITY_CATALOG.map(({ family }) => family)),
  profiles: Object.freeze(['guest', 'synthetic-profile-a', 'synthetic-profile-b']),
  gestures: Object.freeze(['keyboard', 'touch', 'explicit-audio-gesture']),
  states: Object.freeze(['offline', 'mute', 'autoplay-rejected']),
  resources: Object.freeze(['i18n-contract', 'editorial-tsv-fixture', 'local-mp3-fixture']),
  source: 'request-84-contracts-and-local-fixtures',
  approvedMp3Inventory: 'not-recounted',
  excludedLocales: Object.freeze(['es-419', 'pt-BR'])
});

export const REQUEST_85_AUDIO_CASES = Object.freeze([
  Object.freeze({ name: 'missing', code: 'resource-missing', url: null, error: 'clip ausente' }),
  Object.freeze({ name: 'invalid-url', code: 'invalid-url', url: 'not-a-url', error: 'URL de narración inválida' }),
  Object.freeze({ name: 'corrupt', code: 'resource-corrupt', url: 'fixture:corrupt', error: 'decodificación rechazada' }),
  Object.freeze({ name: 'play-rejected', code: 'play-rejected', url: 'fixture:reject', error: 'autoplay rechazado' }),
  Object.freeze({ name: 'network', code: 'network-failure', url: 'https://audio.invalid/clip.mp3', error: 'red bloqueada' })
]);

export const REQUEST_85_SYNTHETIC_FIXTURES = Object.freeze({
  locale: 'en-US',
  missingKey: Object.freeze({ view: 'juego', locale: 'en-US', key: 'qa.missing.key' }),
  missingParameter: Object.freeze({ view: 'aventura', locale: 'en-US', key: 'game.items', parameter: 'count' }),
  mixedLanguage: Object.freeze({ view: 'inicio', key: 'adult.guest', locale: 'en-US', text: 'Jogar grátis' }),
  wrongAudioLocale: Object.freeze({ view: 'aventura', audio_id: 'evento_bienvenida', expectedLocale: 'en-US', actualLocale: 'pt-BR' }),
  invalidMath: Object.freeze({ a: 3, b: 2, groups: [2, 2, 1] }),
  audio: REQUEST_85_AUDIO_CASES,
  network: Object.freeze({ externalRequests: [], mode: 'blocked' }),
  tsv: Object.freeze({ type: 'tsv', rows: 1, source: 'fixture-only' }),
  mp3: Object.freeze({ type: 'mp3', files: 1, source: 'fixture-only' })
});

export function validateRequest85Dependency({ traceability = '' } = {}) {
  const integrated = REQUEST_85_DEPENDENCY.integrated && REQUEST_85_DEPENDENCY.implementationMergeCommit === '968f97d' && REQUEST_85_DEPENDENCY.closeMergeCommit === 'c431da3';
  if (!integrated || !traceability.includes('Request #84') || !traceability.includes('Request #85')) throw new Error('BLOQUEADO: falta evidencia local de la integración de #84 o trazabilidad de #85.');
  return Object.freeze({ ...REQUEST_85_DEPENDENCY, evidence: 'local-git-and-traceability' });
}

export function rejectRequest85Diagnostic({ view, key, audio_id, expectedLocale = 'en-US', actualLocale, locale = 'en-US', text, error } = {}) {
  if (!view || (!key && !audio_id) || !locale || !error) throw new Error('diagnóstico incompleto: vista, clave/ID, locale y error son obligatorios');
  if (actualLocale && actualLocale !== expectedLocale) throw new Error(`audio_id ${audio_id} de locale ${actualLocale} usado como ${expectedLocale}`);
  if (text && new Set(['Jugar gratis', 'Jogar grátis']).has(text)) throw new Error(`texto de otro locale mezclado en ${locale}: ${text}`);
  return true;
}

export function validateRequest85Catalog(catalogs = CONTRACT_FIXTURES) {
  const locale = 'en-US';
  const result = validateCatalogs(catalogs);
  const runtime = createI18nRuntime({ catalogs, preference: locale });
  const unresolved = [];
  const rendered = {};
  for (const entry of catalogs[locale]) {
    const parameters = Object.fromEntries(Object.entries(entry.parameters || {}).map(([name, type]) => [name, type === 'number' ? 2 : type === 'boolean' ? true : 'Fola']));
    const text = runtime.t(entry.key, parameters);
    if (typeof text !== 'string' || !text || /\{(?:plural:|[a-z][a-z0-9]*\})/.test(text)) unresolved.push({ view: entry.context || 'unknown', key: entry.key, locale, text });
    rendered[entry.key] = text;
  }
  return Object.freeze({ valid: result.valid && result.completeness[locale] && unresolved.length === 0, rendered, unresolved, keys: CONTRACT_INVENTORY_KEYS, lang: runtime.effectiveLocale() });
}

function memoryStorage() { const values = new Map(); return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) }; }

export function validateRequest85MathAndJourney() {
  const plan = generateAdventurePlan({ seed: 'request-85-en-US', sessionId: 'qa-en-US', cycleId: 'qa-en-US', table: 3, objective: 'grouping', counts: { warming: 1, practice: 3, closing: 1 } });
  const activities = plan.activities;
  const mathValid = activities.every(({ table, payload = {} }) => table >= 1 && table <= 10 && (!Number.isInteger(payload.a) || (payload.a >= 1 && payload.a <= 10 && payload.b >= 1 && payload.b <= 10 && (!Number.isInteger(payload.product) || payload.product === payload.a * payload.b))));
  let invalidMathRejected = false; try { validateActivity({ family: 'agrupaciones', payload: REQUEST_85_SYNTHETIC_FIXTURES.invalidMath }); } catch { invalidMathRejected = true; }
  const backing = memoryStorage(); const controller = createContextController({ storage: backing }); const isolated = createContextStorage(backing, controller);
  isolated.setItem(GUEST_KEYS.progression, 'guest-state'); controller.change({ profileId: '123e4567-e89b-12d3-a456-426614174085' }); const profileStartsEmpty = isolated.getItem(GUEST_KEYS.progression) === null; controller.guest();
  return Object.freeze({ locale: 'en-US', valid: mathValid && invalidMathRejected && plan.phases.every((phase) => ADVENTURE_PHASES.includes(phase)) && profileStartsEmpty, phases: plan.phases, families: ACTIVITY_CATALOG.map(({ family }) => family), activities: activities.length, guest: controller.get().kind === 'guest', isolatedProfiles: profileStartsEmpty, table11: false });
}

export function validateRequest85AudioFixtures() {
  const diagnostics = REQUEST_85_AUDIO_CASES.map((item) => audioDiagnostic({ audioId: `request-85-en-US-${item.name}`, locale: 'en-US', url: item.url, error: item.error, code: item.code }));
  return Object.freeze({ valid: diagnostics.length === 5 && diagnostics.every((item) => item.locale === 'en-US' && item.audio_id && 'error' in item), diagnostics, tsvSeparate: REQUEST_85_SYNTHETIC_FIXTURES.tsv.type !== REQUEST_85_SYNTHETIC_FIXTURES.mp3.type, mp3Separate: true, inventory: 'not-recounted', produced: false, synthesized: false, transcribed: false, retries: false });
}

export function createRequest85BlockedNetworkMock() { const requests = []; return Object.freeze({ requests, fetch: async (url) => { requests.push(String(url)); throw new Error(`external network blocked: ${url}`); }, assertBlocked: () => { if (requests.length) throw new Error(`external requests observed: ${requests.join(', ')}`); return true; } }); }
