import { AUTHORIZED_LOCALES, CONTRACT_FIXTURES, createI18nRuntime, createLocalePreferenceStore, resolveLocale } from '../../js/i18n-contract.js';
import { NarrationAudioPlayer } from '../../js/narration-audio-player.js';
import { REQUEST_83_DEPENDENCY } from './request-83-qa.js';
import { REQUEST_84_DEPENDENCY } from './request-84-qa.js';
import { REQUEST_85_DEPENDENCY } from './request-85-qa.js';

export const REQUEST_86_DEPENDENCIES = Object.freeze({
  83: REQUEST_83_DEPENDENCY,
  84: REQUEST_84_DEPENDENCY,
  85: REQUEST_85_DEPENDENCY
});

export const REQUEST_86_SYNTHETIC_PROFILE = Object.freeze({
  namespace: '11111111-1111-4111-8111-111111111111',
  progression: { version: 1.2, highestUnlockedLevel: 3, soundEnabled: true, tables: {} },
  evaluation: { version: 1, questionsAnswered: 4, firstAttemptCorrect: 3, localeIndependent: true },
  audio: { audioId: 'request-86-profile-prompt', textKey: 'adventure.welcome' },
  synthetic: true
});

export function createMemoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return Object.freeze({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
    snapshot: () => Object.fromEntries(values)
  });
}

export function createRequest86ProfileFixture() {
  return structuredClone(REQUEST_86_SYNTHETIC_PROFILE);
}

export function resolveRequest86Locale({ preference, browserLanguages = [] } = {}) {
  return resolveLocale({ preference, browserLanguages, supportedLocales: AUTHORIZED_LOCALES });
}

export function assertRequest86LocaleResolution() {
  const cases = [
    ['es-419', 'pt-BR', 'es-419'],
    ['pt-BR', 'en-US', 'pt-BR'],
    ['en-US', 'es-419', 'en-US'],
    ['not-authorized', 'pt-BR', 'pt-BR'],
    ['not-authorized', ['xx'], 'en-US']
  ];
  const results = cases.map(([preference, browserLanguages, expected]) => ({
    preference, browserLanguages, expected, actual: resolveRequest86Locale({ preference, browserLanguages: Array.isArray(browserLanguages) ? browserLanguages : [browserLanguages] })
  }));
  if (results.some(({ expected, actual }) => expected !== actual)) throw new Error(`resolución locale inesperada: ${JSON.stringify(results)}`);
  return Object.freeze(results);
}

export function createControllableAudioMock(events = []) {
  return (url, { audioId, locale } = {}) => {
    const audio = {
      url, audioId, locale, paused: false,
      play() { events.push({ type: 'start', audioId, locale, url }); return Promise.resolve(); },
      pause() { this.paused = true; events.push({ type: 'cancel', audioId, locale, url }); }
    };
    events.push({ type: 'created', audioId, locale, url });
    return audio;
  };
}

export async function verifyRequest86AudioCancellation() {
  const events = [];
  const player = new NarrationAudioPlayer({
    resolver: (audioId, locale) => ({ url: `fixture:${audioId}-${locale}` }),
    audioFactory: createControllableAudioMock(events)
  });
  const first = player.play({ audioId: 'old', locale: 'es-419' });
  const second = player.play({ audioId: 'new', locale: 'pt-BR' });
  const cancelled = await first;
  player.active?.audio?.onended?.();
  player.cancelForLocale('en-US');
  const current = await second;
  return Object.freeze({
    cancelled: cancelled.code === 'cancelled',
    noOverlap: events.filter(({ type }) => type === 'start').length === 2 && events.filter(({ type }) => type === 'cancel').length >= 1,
    currentLocale: current.locale,
    events
  });
}

export function consolidateRequest86Verdicts({ verdicts = {}, evidence = {} } = {}) {
  const locales = AUTHORIZED_LOCALES.map((locale) => {
    const item = verdicts[locale];
    const result = item?.result || 'NO APTO';
    const missing = item?.missing || (!item ? ['dictamen previo no localizado'] : []);
    return Object.freeze({ locale, result, missing: [...missing], limits: [...(item?.limits || [])] });
  });
  const global = locales.every(({ result, missing }) => result === 'APTO' && missing.length === 0) ? 'APTO' : 'NO APTO';
  return Object.freeze({ locales, global, evidence: { ...evidence }, coverageSufficient: global === 'APTO' });
}

export function recordRequest86Defect({ url = null, resourceId, locale, error, access = 'not-tested', catalog = 'not-tested', source = 'resource' } = {}) {
  if (!resourceId || !AUTHORIZED_LOCALES.includes(locale) || !error) throw new TypeError('defecto incompleto: ID, locale y error son obligatorios');
  return Object.freeze({ ...(url ? { url } : {}), resourceId, locale, error, access, catalog, source });
}

export function recordRequest86TsvEvidence({ url = null, result = 'not-tested', error = null, catalogResult = 'available' } = {}) {
  return Object.freeze({ type: 'tsv', ...(url ? { url } : {}), result, ...(error ? { error } : {}), catalogResult, independent: true });
}

export function buildRequest86Report({ commands = [], results = [], verdicts = {}, defects = [], tsv = recordRequest86TsvEvidence() } = {}) {
  const consolidation = consolidateRequest86Verdicts({ verdicts, evidence: { commands, results } });
  return Object.freeze({
    change: 86,
    dependencies: REQUEST_86_DEPENDENCIES,
    consolidation,
    defects: [...defects],
    tsv,
    limits: ['no deployment', 'no real child data', 'no clinical or pedagogical efficacy claim', 'approved 1,923 MP3 inventory not recounted'],
    approvedMp3Inventory: 'not-recounted',
    externalNetwork: 'blocked'
  });
}

export function profilePreferenceRoundTrip() {
  const storage = createMemoryStorage();
  const store = createLocalePreferenceStore({ storage, namespace: REQUEST_86_SYNTHETIC_PROFILE.namespace });
  store.write('pt-BR');
  const runtime = createI18nRuntime({ catalogs: CONTRACT_FIXTURES, preference: store.read() });
  return Object.freeze({ key: store.key, preference: store.read(), logical: runtime.logicalLocale(), effective: runtime.effectiveLocale(), lang: runtime.effectiveLocale() });
}
