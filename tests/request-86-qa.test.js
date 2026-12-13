import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AUTHORIZED_LOCALES, CONTRACT_FIXTURES, createI18nRuntime } from '../js/i18n-contract.js';
import {
  REQUEST_86_DEPENDENCIES, REQUEST_86_SYNTHETIC_PROFILE, assertRequest86LocaleResolution,
  buildRequest86Report, consolidateRequest86Verdicts, createRequest86ProfileFixture,
  profilePreferenceRoundTrip, recordRequest86Defect, recordRequest86TsvEvidence,
  verifyRequest86AudioCancellation
} from './fixtures/request-86-qa.js';

const traceability = readFileSync('docs/TRACEABILITY.md', 'utf8');

test('Request 86: #85 y sus predecesores están integrados y trazables', () => {
  assert.equal(REQUEST_86_DEPENDENCIES[85].integrated, true);
  assert.match(traceability, /Request #83/);
  assert.match(traceability, /Request #84/);
  assert.match(traceability, /Request #85/);
});

test('Request 86: fixture de perfil es sintético, aislado y locale-independent', () => {
  const fixture = createRequest86ProfileFixture();
  assert.deepEqual(fixture, REQUEST_86_SYNTHETIC_PROFILE);
  assert.equal(fixture.synthetic, true);
  assert.equal(fixture.evaluation.localeIndependent, true);
  assert.equal(fixture.namespace, '11111111-1111-4111-8111-111111111111');
});

test('Request 86: precedencia, locales autorizados, lang lógico y fallback', () => {
  assert.deepEqual(assertRequest86LocaleResolution().map(({ actual }) => actual), ['es-419', 'pt-BR', 'en-US', 'pt-BR', 'en-US']);
  const runtime = createI18nRuntime({ catalogs: CONTRACT_FIXTURES, preference: 'pt-BR' });
  assert.equal(runtime.logicalLocale(), 'pt-BR');
  assert.equal(runtime.effectiveLocale(), 'pt-BR');
  assert.equal(runtime.setLanguage('not-authorized'), false);
  assert.deepEqual(AUTHORIZED_LOCALES, ['es-419', 'pt-BR', 'en-US']);
});

test('Request 86: preferencia del perfil sobrevive y el contenido cambia sin mutar estado', () => {
  const before = createRequest86ProfileFixture();
  const roundTrip = profilePreferenceRoundTrip();
  const after = createRequest86ProfileFixture();
  assert.equal(roundTrip.preference, 'pt-BR');
  assert.equal(roundTrip.logical, 'pt-BR');
  assert.deepEqual(after.progression, before.progression);
  assert.deepEqual(after.evaluation, before.evaluation);
  assert.notEqual(createI18nRuntime({ preference: 'es-419' }).t('adventure.welcome'), createI18nRuntime({ preference: 'en-US' }).t('adventure.welcome'));
});

test('Request 86: audio controlable cancela anterior, evita solapamiento y conserva locale', async () => {
  const result = await verifyRequest86AudioCancellation();
  assert.equal(result.cancelled, true);
  assert.equal(result.noOverlap, true);
  assert.equal(result.currentLocale, 'pt-BR');
});

test('Request 86: defectos separan acceso, catálogo y TSV independiente', () => {
  const defect = recordRequest86Defect({ url: 'https://audio.invalid/clip.mp3', resourceId: 'clip-1', locale: 'en-US', error: 'red bloqueada', access: 'failed', catalog: 'present', source: 'audio' });
  const tsv = recordRequest86TsvEvidence({ url: 'https://drive.invalid/catalog.tsv', result: 'blocked', error: 'red bloqueada', catalogResult: 'available' });
  assert.equal(defect.access, 'failed');
  assert.equal(defect.catalog, 'present');
  assert.equal(tsv.independent, true);
  assert.equal(tsv.catalogResult, 'available');
});

test('Request 86: NO APTO y cobertura insuficiente se propagan sin recuento', () => {
  const report = buildRequest86Report({
    commands: ['npm run test:req86:unit'], results: ['PASS exit 0'],
    verdicts: { 'es-419': { result: 'APTO' }, 'pt-BR': { result: 'NO APTO', missing: ['fallback de audio'] } },
    tsv: recordRequest86TsvEvidence({ result: 'blocked', catalogResult: 'available' })
  });
  assert.equal(report.consolidation.global, 'NO APTO');
  assert.equal(report.approvedMp3Inventory, 'not-recounted');
  assert.equal(report.tsv.independent, true);
  const missing = consolidateRequest86Verdicts({ verdicts: { 'es-419': { result: 'APTO' } } });
  assert.equal(missing.global, 'NO APTO');
  assert.equal(missing.coverageSufficient, false);
});
