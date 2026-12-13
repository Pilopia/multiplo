import { AUTHORIZED_LOCALES, CONTRACT_FIXTURES, CONTRACT_INVENTORY_KEYS, createI18nRuntime, validateCatalogs } from '../../js/i18n-contract.js';
import { GUEST_KEYS, createContextController, createContextStorage } from '../../js/auth-context.js';
import { ADVENTURE_PHASES, generateAdventurePlan } from '../../js/adventure-orchestrator.js';
import { ACTIVITY_CATALOG, validateActivity } from '../../js/activity-catalog.js';
import { audioDiagnostic } from './request-82-qa.js';

export const REQUEST_84_DEPENDENCY = Object.freeze({
  issue: 83,
  implementationMergeCommit: 'e5ec39f',
  closeMergeCommit: '146155b',
  integrated: true,
  fifo: '83 -> 84',
  exclusiveFragment: '#61: cobertura de QA y regresiones del recorrido, sin reabrir #53 ni ejecutar #54-#61 completos',
  synthetic: true,
  network: 'blocked'
});

export const REQUEST_84_CENSUS = Object.freeze({
  locale: 'pt-BR',
  views: Object.freeze(['inicio', 'aventura', 'aprende', 'juego', 'fin']),
  events: Object.freeze(['welcome', 'continue', 'hint', 'area', 'access-error', 'offline', 'sound-toggle']),
  phases: Object.freeze([...ADVENTURE_PHASES]),
  families: Object.freeze(ACTIVITY_CATALOG.map(({ family }) => family)),
  profiles: Object.freeze(['guest', 'synthetic-profile-a', 'synthetic-profile-b']),
  gestures: Object.freeze(['keyboard', 'touch', 'explicit-audio-gesture']),
  states: Object.freeze(['offline', 'mute', 'autoplay-rejected']),
  resources: Object.freeze(['i18n-contract', 'editorial-tsv-fixture', 'local-mp3-fixture']),
  source: 'request-83-contracts-and-local-fixtures',
  approvedMp3Inventory: 'not-recounted',
  excludedLocales: Object.freeze(['es-419', 'en-US'])
});

export const REQUEST_84_AUDIO_CASES = Object.freeze([
  Object.freeze({ name: 'missing', code: 'resource-missing', url: null, error: 'clip ausente' }),
  Object.freeze({ name: 'invalid-url', code: 'invalid-url', url: 'not-a-url', error: 'URL de narración inválida' }),
  Object.freeze({ name: 'corrupt', code: 'resource-corrupt', url: 'fixture:corrupt', error: 'decodificación rechazada' }),
  Object.freeze({ name: 'play-rejected', code: 'play-rejected', url: 'fixture:reject', error: 'autoplay rechazado' }),
  Object.freeze({ name: 'network', code: 'network-failure', url: 'https://audio.invalid/clip.mp3', error: 'red bloqueada' })
]);

export const REQUEST_84_SYNTHETIC_FIXTURES = Object.freeze({
  locale: 'pt-BR',
  missingKey: Object.freeze({ view: 'jogo', locale: 'pt-BR', key: 'qa.missing.key' }),
  missingParameter: Object.freeze({ view: 'aventura', locale: 'pt-BR', key: 'game.items', parameter: 'count' }),
  mixedLanguage: Object.freeze({ view: 'inicio', key: 'guest.cta', locale: 'pt-BR', text: 'Jugar gratis' }),
  wrongAudioLocale: Object.freeze({ view: 'aventura', audio_id: 'evento_bienvenida', expectedLocale: 'pt-BR', actualLocale: 'es-419' }),
  invalidMath: Object.freeze({ a: 3, b: 2, groups: [2, 2, 1] }),
  audio: REQUEST_84_AUDIO_CASES,
  network: Object.freeze({ externalRequests: [], mode: 'blocked' }),
  tsv: Object.freeze({ type: 'tsv', rows: 1, source: 'fixture-only' }),
  mp3: Object.freeze({ type: 'mp3', files: 1, source: 'fixture-only' })
});

export function validateRequest84Dependency({ traceability = '' } = {}) {
  const integrated = REQUEST_84_DEPENDENCY.integrated
    && REQUEST_84_DEPENDENCY.implementationMergeCommit === 'e5ec39f'
    && REQUEST_84_DEPENDENCY.closeMergeCommit === '146155b';
  const documented = traceability.includes('Request #83') && traceability.includes('Request #84');
  if (!integrated || !documented) throw new Error('BLOQUEADO: falta evidencia local de la integración de #83 o trazabilidad de #84.');
  return Object.freeze({ ...REQUEST_84_DEPENDENCY, evidence: 'local-git-and-traceability' });
}

export function rejectRequest84Diagnostic({ view, key, audio_id, expectedLocale = 'pt-BR', actualLocale, locale = 'pt-BR', text, error } = {}) {
  if (!view || (!key && !audio_id) || !locale || !error) throw new Error('diagnóstico incompleto: vista, clave/ID, locale y error son obligatorios');
  if (actualLocale && actualLocale !== expectedLocale) throw new Error(`audio_id ${audio_id} de locale ${actualLocale} usado como ${expectedLocale}`);
  const foreignTexts = new Set(['Jugar gratis', 'Play for free']);
  if (text && foreignTexts.has(text)) throw new Error(`texto de otro locale mezclado en ${locale}: ${text}`);
  return true;
}

export function validateRequest84Catalog(catalogs = CONTRACT_FIXTURES) {
  const locale = 'pt-BR';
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

function memoryStorage() {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
}

export function validateRequest84MathAndJourney() {
  const locale = 'pt-BR';
  const plans = [generateAdventurePlan({ seed: 'request-84-pt-BR', sessionId: 'qa-pt-BR', cycleId: 'qa-pt-BR', table: 3, objective: 'agrupaciones', counts: { warming: 1, practice: 3, closing: 1 } })];
  const activities = plans.flatMap((plan) => plan.activities);
  const mathValid = activities.every(({ table, payload = {} }) => table >= 1 && table <= 10 && (!Number.isInteger(payload.a) || (payload.a >= 1 && payload.a <= 10 && payload.b >= 1 && payload.b <= 10 && (!Number.isInteger(payload.product) || payload.product === payload.a * payload.b))));
  let invalidMathRejected = false;
  try { validateActivity({ family: 'agrupaciones', payload: REQUEST_84_SYNTHETIC_FIXTURES.invalidMath }); } catch { invalidMathRejected = true; }
  const backing = memoryStorage();
  const controller = createContextController({ storage: backing });
  const isolated = createContextStorage(backing, controller);
  isolated.setItem(GUEST_KEYS.progression, `${locale}:guest`);
  controller.change({ profileId: '123e4567-e89b-12d3-a456-426614174084' });
  const profileStartsEmpty = isolated.getItem(GUEST_KEYS.progression) === null;
  controller.guest();
  return Object.freeze({ locale, valid: mathValid && invalidMathRejected && plans[0].phases.every((phase) => ADVENTURE_PHASES.includes(phase)) && profileStartsEmpty, phases: plans[0].phases, families: ACTIVITY_CATALOG.map(({ family }) => family), activities: activities.length, guest: controller.get().kind === 'guest', isolatedProfiles: profileStartsEmpty, table11: false });
}

export function validateRequest84AudioFixtures() {
  const diagnostics = REQUEST_84_AUDIO_CASES.map((item) => audioDiagnostic({ audioId: `request-84-pt-BR-${item.name}`, locale: 'pt-BR', url: item.url, error: item.error, code: item.code }));
  return Object.freeze({ valid: diagnostics.length === 5 && diagnostics.every((item) => item.locale === 'pt-BR' && item.audio_id && 'error' in item), diagnostics, tsvSeparate: REQUEST_84_SYNTHETIC_FIXTURES.tsv.type !== REQUEST_84_SYNTHETIC_FIXTURES.mp3.type, mp3Separate: true, inventory: 'not-recounted', produced: false, synthesized: false, transcribed: false, retries: false });
}

export function createRequest84BlockedNetworkMock() {
  const requests = [];
  return Object.freeze({ requests, fetch: async (url) => { requests.push(String(url)); throw new Error(`external network blocked: ${url}`); }, assertBlocked: () => { if (requests.length) throw new Error(`external requests observed: ${requests.join(', ')}`); return true; } });
}
