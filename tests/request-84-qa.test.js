import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONTRACT_FIXTURES } from '../js/i18n-contract.js';
import { REQUEST_84_CENSUS, REQUEST_84_DEPENDENCY, REQUEST_84_SYNTHETIC_FIXTURES, createRequest84BlockedNetworkMock, rejectRequest84Diagnostic, validateRequest84AudioFixtures, validateRequest84Catalog, validateRequest84Dependency, validateRequest84MathAndJourney } from './fixtures/request-84-qa.js';

const traceability = readFileSync('docs/TRACEABILITY.md', 'utf8');

test('Request 84: #83 está integrado y el alcance FIFO portugués queda trazable', () => {
  const dependency = validateRequest84Dependency({ traceability });
  assert.equal(dependency.issue, 83);
  assert.equal(dependency.implementationMergeCommit, REQUEST_84_DEPENDENCY.implementationMergeCommit);
  assert.equal(dependency.closeMergeCommit, REQUEST_84_DEPENDENCY.closeMergeCommit);
  assert.equal(dependency.exclusiveFragment, REQUEST_84_DEPENDENCY.exclusiveFragment);
  assert.deepEqual(REQUEST_84_CENSUS.excludedLocales, ['es-419', 'en-US']);
});

test('Request 84: matriz, fixtures y fuentes permanecen exclusivas de pt-BR', () => {
  assert.equal(REQUEST_84_CENSUS.locale, 'pt-BR');
  assert.ok(REQUEST_84_CENSUS.views.length && REQUEST_84_CENSUS.events.length && REQUEST_84_CENSUS.phases.length && REQUEST_84_CENSUS.families.length);
  assert.equal(REQUEST_84_SYNTHETIC_FIXTURES.tsv.type, 'tsv');
  assert.equal(REQUEST_84_SYNTHETIC_FIXTURES.mp3.type, 'mp3');
  assert.equal(REQUEST_84_CENSUS.approvedMp3Inventory, 'not-recounted');
});

test('Request 84: catálogo pt-BR, parámetros, lang y texto accesible no mezclan locales', () => {
  const result = validateRequest84Catalog(CONTRACT_FIXTURES);
  assert.equal(result.valid, true);
  assert.equal(result.lang, 'pt-BR');
  assert.equal(result.unresolved.length, 0);
  assert.throws(() => rejectRequest84Diagnostic({ view: 'inicio', key: 'guest.cta', locale: 'pt-BR', text: REQUEST_84_SYNTHETIC_FIXTURES.mixedLanguage.text, error: 'mixed-language' }), /otro locale/);
  assert.throws(() => rejectRequest84Diagnostic({ view: 'aventura', audio_id: 'evento_bienvenida', locale: 'pt-BR', actualLocale: 'es-419', error: 'cross-locale' }), /audio_id/);
});

test('Request 84: recorrido matemático, fases, familias, invitado y perfiles aislados', () => {
  const result = validateRequest84MathAndJourney();
  assert.equal(result.valid, true);
  assert.equal(result.locale, 'pt-BR');
  assert.equal(result.guest, true);
  assert.equal(result.isolatedProfiles, true);
  assert.equal(result.table11, false);
  assert.ok(result.activities > 0);
});

test('Request 84: fallos de audio conservan diagnóstico pt-BR, fallback y no reintento', () => {
  const result = validateRequest84AudioFixtures();
  assert.equal(result.valid, true);
  assert.equal(result.diagnostics.length, 5);
  assert.ok(result.diagnostics.every(({ locale, audio_id, error }) => locale === 'pt-BR' && audio_id && error));
  assert.equal(result.tsvSeparate, true);
  assert.equal(result.mp3Separate, true);
  assert.equal(result.inventory, 'not-recounted');
  assert.equal(result.produced, false);
  assert.equal(result.retries, false);
});

test('Request 84: mock local bloquea sitios públicos, API, TSV y Drive', async () => {
  const network = createRequest84BlockedNetworkMock();
  await assert.rejects(network.fetch('https://api.pilopia.com/should-not-be-called'), /external network blocked/);
  await assert.rejects(network.fetch('https://drive.google.com/should-not-be-called'), /external network blocked/);
  assert.equal(network.requests.length, 2);
  assert.throws(network.assertBlocked, /external requests observed/);
});
