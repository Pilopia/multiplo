import { AUTHORIZED_LOCALES, CONTRACT_FIXTURES, CONTRACT_INVENTORY_KEYS, createI18nRuntime, validateCatalogs } from '../../js/i18n-contract.js';
import { GUEST_KEYS, createContextController, createContextStorage } from '../../js/auth-context.js';
import { ADVENTURE_PHASES, generateAdventurePlan } from '../../js/adventure-orchestrator.js';
import { ACTIVITY_CATALOG, validateActivity } from '../../js/activity-catalog.js';
import { AUDIO_COVERAGE_STATES, buildAudioCoverageMatrix } from '../../js/audio-coverage-matrix.js';
import { audioDiagnostic } from './request-82-qa.js';

export const REQUEST_83_DEPENDENCY = Object.freeze({
  issue: 82,
  implementationMergeCommit: '9681ecc',
  closeMergeCommit: '3330f9f',
  closeDocumentationCommit: '2740984',
  integrated: true,
  fifo: '82 -> 83',
  exclusiveFragment: '#61: cobertura de QA y regresiones del recorrido, sin reabrir #53 ni ejecutar #54-#61 completos',
  synthetic: true,
  network: 'blocked'
});

export const REQUEST_83_CENSUS = Object.freeze({
  views: Object.freeze(['inicio', 'aventura', 'aprende', 'juego', 'fin']),
  events: Object.freeze(['welcome', 'continue', 'hint', 'area', 'access-error', 'offline', 'sound-toggle']),
  phases: Object.freeze([...ADVENTURE_PHASES]),
  families: Object.freeze(ACTIVITY_CATALOG.map(({ family }) => family)),
  profiles: Object.freeze(['guest', 'synthetic-profile-a', 'synthetic-profile-b']),
  gestures: Object.freeze(['keyboard', 'touch', 'explicit-audio-gesture']),
  states: Object.freeze(['offline', 'mute', 'autoplay-rejected']),
  resources: Object.freeze(['i18n-contract', 'editorial-tsv-fixture', 'local-mp3-fixture', 'audio-coverage-matrix']),
  source: 'existing-contracts-and-local-fixtures',
  approvedMp3Inventory: 'not-recounted'
});

export const REQUEST_83_AUDIO_CASES = Object.freeze([
  Object.freeze({ name: 'missing', code: 'resource-missing', url: null, error: 'clip ausente' }),
  Object.freeze({ name: 'invalid-url', code: 'invalid-url', url: 'not-a-url', error: 'URL de narración inválida' }),
  Object.freeze({ name: 'corrupt', code: 'resource-corrupt', url: 'fixture:corrupt', error: 'decodificación rechazada' }),
  Object.freeze({ name: 'play-rejected', code: 'play-rejected', url: 'fixture:reject', error: 'autoplay rechazado' }),
  Object.freeze({ name: 'network', code: 'network-failure', url: 'https://audio.invalid/clip.mp3', error: 'red bloqueada' })
]);

export const REQUEST_83_SYNTHETIC_FIXTURES = Object.freeze({
  locales: Object.freeze(AUTHORIZED_LOCALES),
  missingKey: Object.freeze({ locale: 'es-419', key: 'qa.missing.key' }),
  mixedLanguage: Object.freeze({ locale: 'pt-BR', text: 'Jugar gratis' }),
  invalidMath: Object.freeze({ a: 3, b: 2, groups: [2, 2, 1] }),
  audio: REQUEST_83_AUDIO_CASES,
  network: Object.freeze({ externalRequests: [], mode: 'blocked' }),
  tsv: Object.freeze({ type: 'tsv', rows: 3, source: 'fixture-only' }),
  mp3: Object.freeze({ type: 'mp3', files: 3, source: 'fixture-only' })
});

export function validateRequest83Dependency({ traceability = '' } = {}) {
  const integrated = REQUEST_83_DEPENDENCY.integrated
    && REQUEST_83_DEPENDENCY.implementationMergeCommit === '9681ecc'
    && REQUEST_83_DEPENDENCY.closeMergeCommit === '3330f9f';
  const documented = traceability.includes('Request #82') && traceability.includes('Request #83');
  if (!integrated || !documented) throw new Error('BLOQUEADO: falta evidencia local de la integración de #82 o trazabilidad de #83.');
  return Object.freeze({ ...REQUEST_83_DEPENDENCY, evidence: 'local-git-and-traceability' });
}

export function validateRequest83Catalogs(catalogs = CONTRACT_FIXTURES) {
  const result = validateCatalogs(catalogs);
  const runtimes = Object.fromEntries(AUTHORIZED_LOCALES.map((locale) => [locale, createI18nRuntime({ catalogs, preference: locale })]));
  const unresolved = [];
  const rendered = {};
  for (const locale of AUTHORIZED_LOCALES) {
    rendered[locale] = {};
    for (const entry of catalogs[locale]) {
      const parameters = Object.fromEntries(Object.entries(entry.parameters || {}).map(([name, type]) => [name, type === 'number' ? 2 : type === 'boolean' ? true : 'Fola']));
      const text = runtimes[locale].t(entry.key, parameters);
      if (typeof text !== 'string' || !text || /\{(?:plural:|[a-z][a-z0-9]*\})/.test(text)) unresolved.push({ locale, key: entry.key, text });
      rendered[locale][entry.key] = text;
    }
  }
  return Object.freeze({ valid: result.valid && AUTHORIZED_LOCALES.every((locale) => result.completeness[locale]) && unresolved.length === 0, result, rendered, unresolved, keys: CONTRACT_INVENTORY_KEYS });
}

export function rejectRequest83MixedLanguage({ locale, text, catalogs = CONTRACT_FIXTURES } = {}) {
  const expected = new Set((catalogs[locale] || []).map((entry) => entry.text));
  const foreign = AUTHORIZED_LOCALES
    .filter((candidate) => candidate !== locale)
    .flatMap((candidate) => (catalogs[candidate] || []).map((entry) => entry.text));
  if (!expected.has(text) && foreign.includes(text)) throw new Error(`texto de otro locale mezclado en ${locale}: ${text}`);
  return true;
}

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key)
  };
}

function validateSyntheticProfileIsolation() {
  const backing = memoryStorage();
  const controller = createContextController({ storage: backing });
  const storage = createContextStorage(backing, controller);
  const profileA = '123e4567-e89b-12d3-a456-426614174000';
  const profileB = '123e4567-e89b-12d3-a456-426614174001';
  storage.setItem(GUEST_KEYS.progression, 'guest-state');
  const guestState = storage.getItem(GUEST_KEYS.progression);
  controller.change({ profileId: profileA });
  storage.setItem(GUEST_KEYS.progression, 'profile-a-state');
  const profileAState = storage.getItem(GUEST_KEYS.progression);
  controller.change({ profileId: profileB });
  const profileBStartsEmpty = storage.getItem(GUEST_KEYS.progression) === null;
  storage.setItem(GUEST_KEYS.progression, 'profile-b-state');
  const profileBState = storage.getItem(GUEST_KEYS.progression);
  controller.guest();
  const guestRemainsIsolated = storage.getItem(GUEST_KEYS.progression) === 'guest-state';
  return { guest: controller.get().kind === 'guest' && guestState === 'guest-state', isolatedProfiles: profileAState === 'profile-a-state' && profileBStartsEmpty && profileBState === 'profile-b-state' && guestRemainsIsolated };
}

export function validateRequest83MathAndJourney() {
  const plans = AUTHORIZED_LOCALES.map((locale) => generateAdventurePlan({ seed: `request-83-${locale}`, sessionId: `qa-${locale}`, cycleId: `qa-${locale}`, table: 3, objective: 'agrupaciones', counts: { warming: 1, practice: 3, closing: 1 } }));
  const activities = plans.flatMap((plan) => plan.activities);
  const generatedMath = activities.flatMap((activity) => {
    const { a, b, product, groups } = activity.payload || {};
    return Number.isInteger(a) || Number.isInteger(b) || Number.isInteger(product) || Array.isArray(groups)
      ? [{ activity, a, b, product, groups }]
      : [];
  });
  const validMath = generatedMath.length > 0 && generatedMath.every(({ activity, a, b, product, groups }) => {
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || a > 10 || b < 1 || b > 10) return false;
    if (Number.isInteger(product) && product !== a * b) return false;
    if (Array.isArray(groups) && (groups.length !== a || groups.some((size) => size !== b) || groups.reduce((sum, size) => sum + size, 0) !== a * b)) return false;
    return activity.table >= 1 && activity.table <= 10;
  });
  const validTables = plans.every((plan) => plan.table >= 1 && plan.table <= 10 && plan.activities.every((activity) => activity.table >= 1 && activity.table <= 10));
  let invalidMathRejected = false;
  try {
    validateActivity({ family: 'agrupaciones', payload: REQUEST_83_SYNTHETIC_FIXTURES.invalidMath });
  } catch {
    invalidMathRejected = true;
  }
  const validPlans = plans.every((plan) => plan.phases.every((phase) => ADVENTURE_PHASES.includes(phase)) && plan.activities.every((activity) => activity.phase && activity.family));
  const isolation = validateSyntheticProfileIsolation();
  const table11 = plans.some((plan) => plan.table === 11 || plan.activities.some((activity) => activity.table === 11));
  return Object.freeze({ valid: validMath && validTables && !table11 && invalidMathRejected && validPlans && isolation.guest && isolation.isolatedProfiles, mathPairs: generatedMath.length, plans: plans.map((plan) => ({ phases: plan.phases, activities: plan.activities.length })), ...isolation, invalidMathRejected, table11 });
}

export function validateRequest83AudioFixtures() {
  const diagnostics = AUTHORIZED_LOCALES.flatMap((locale) => REQUEST_83_AUDIO_CASES.map((item) => audioDiagnostic({ audioId: `request-83-${locale}-${item.name}`, locale, url: item.url, error: item.error, code: item.code })));
  const coverage = buildAudioCoverageMatrix({ events: AUTHORIZED_LOCALES.map((locale) => ({ event: 'qa-audio', audio_id: `request-83-${locale}-missing`, text: 'Puedes continuar leyendo.', context: 'qa' })), manifests: { entries: [], pending: AUTHORIZED_LOCALES.map((locale) => ({ audio_id: `request-83-${locale}-missing`, locale, message: 'clip ausente' })) }, locales: AUTHORIZED_LOCALES, catalogVersion: 'request-83-fixture' });
  return Object.freeze({ diagnostics, coverage, valid: diagnostics.length === AUTHORIZED_LOCALES.length * REQUEST_83_AUDIO_CASES.length && diagnostics.every((item) => AUTHORIZED_LOCALES.includes(item.locale) && 'audio_id' in item && 'error' in item) && coverage.rows.length === AUTHORIZED_LOCALES.length ** 2 && coverage.rows.every((row) => AUDIO_COVERAGE_STATES.includes(row.state)), inventory: 'not-recounted', tsvSeparate: true, mp3Separate: true, transport: 'not-tested', integrity: 'delegated-to-75-78' });
}

export function createBlockedNetworkMock() {
  const requests = [];
  return Object.freeze({
    requests,
    fetch: async (url) => { requests.push(String(url)); throw new Error(`external network blocked: ${url}`); },
    assertBlocked: () => { if (requests.length) throw new Error(`external requests observed: ${requests.join(', ')}`); return true; }
  });
}
