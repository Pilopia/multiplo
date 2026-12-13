import { AUTHORIZED_LOCALES, CONTRACT_FIXTURES, validateCatalogs } from '../../js/i18n-contract.js';
import { cloneRequest81Fixtures, PROFILE_IDS } from './request-81-persistence.js';

export const REQUEST_82_DEPENDENCY = Object.freeze({
  issue: 81,
  mergeCommit: 'ac9be6f',
  predecessorCommit: '2f91298',
  integrated: true,
  synthetic: true,
  network: 'blocked'
});

export const REQUEST_82_ROUTE_MATRIX = Object.freeze([
  Object.freeze({ scenario: 'dependencia-integrada', source: '#81', status: 'covered', evidence: 'git merge-base --is-ancestor 2f91298 HEAD' }),
  Object.freeze({ scenario: 'inicio-actividad-transicion-vestuario', source: '#80/#81', status: 'covered', evidence: 'tests/request-82-qa-e2e.test.js' }),
  Object.freeze({ scenario: 'responsive-360-tablet-escritorio', source: 'qa-accessibility-experience-regressions', status: 'covered', evidence: 'tests/request-82-qa-e2e.test.js' }),
  Object.freeze({ scenario: 'teclado-toque-foco-visible', source: 'qa-accessibility-experience-regressions', status: 'covered', evidence: 'tests/request-82-qa-e2e.test.js' }),
  Object.freeze({ scenario: 'audio-mute-ausente-invalido-rechazado-repetir', source: '#81/#82', status: 'covered', evidence: 'tests/request-82-qa.test.js, tests/request-82-qa-e2e.test.js' }),
  Object.freeze({ scenario: 'recarga-interrupcion-perfiles-recompensas', source: '#81', status: 'covered', evidence: 'tests/request-81-persistence-privacy.test.js, tests/request-82-qa-e2e.test.js' }),
  Object.freeze({ scenario: 'locales-sin-audio-nuevo', source: '#59/#82', status: 'covered', evidence: 'tests/request-82-qa.test.js' }),
  Object.freeze({ scenario: 'certificacion-audible-con-clips-reales', source: '#82', status: 'pending', evidence: 'clips reales no disponibles en el worktree' }),
  Object.freeze({ scenario: 'observacion-infantil-consentida', source: '#82', status: 'pending', evidence: 'seguimiento humano no técnico' })
]);

export const REQUEST_82_AUDIO_CASES = Object.freeze([
  Object.freeze({ name: 'silenciado', mode: 'muted', expected: 'not-played' }),
  Object.freeze({ name: 'ausente', mode: 'missing', expected: 'resource-missing' }),
  Object.freeze({ name: 'invalido', mode: 'invalid', expected: 'invalid-url' }),
  Object.freeze({ name: 'rechazado', mode: 'rejected', expected: 'play-rejected' }),
  Object.freeze({ name: 'repeticion-explicita', mode: 'repeat', expected: 'one-explicit-play' })
]);

export function createRequest82Inventory() {
  const fixtures = cloneRequest81Fixtures();
  return Object.freeze({
    routes: ['inicio', 'actividad', 'transicion', 'recuperacion', 'perfiles', 'recompensas', 'vestuario'],
    namespaces: ['guest', PROFILE_IDS.one, PROFILE_IDS.two],
    locales: [...AUTHORIZED_LOCALES],
    fixtures,
    network: { mode: 'blocked', externalRequests: [] },
    source: 'fixtures-locales-sinteticas'
  });
}

export function validateRequest82Inventory() {
  const inventory = createRequest82Inventory();
  const catalogs = validateCatalogs(CONTRACT_FIXTURES);
  const forbidden = JSON.stringify(inventory).match(/email|fullName|birthDate|audioData|1923|tsv|drive|#83|#84|#85|#11/gi);
  return {
    valid: catalogs.valid && inventory.locales.every((locale) => catalogs.completeness[locale]) && !forbidden,
    catalogs,
    inventory,
    forbidden
  };
}

export function audioDiagnostic({ audioId, locale, url = null, error, code }) {
  return Object.freeze({ url, audio_id: audioId, locale, error: String(error || code || 'unknown') });
}
