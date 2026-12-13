import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONTRACT_FIXTURES } from '../js/i18n-contract.js';
import { REQUEST_83_CENSUS, REQUEST_83_DEPENDENCY, REQUEST_83_SYNTHETIC_FIXTURES, validateRequest83AudioFixtures, validateRequest83Catalogs, validateRequest83Dependency, validateRequest83MathAndJourney, createBlockedNetworkMock, rejectRequest83MixedLanguage } from './fixtures/request-83-qa.js';

const root = process.cwd();
const traceability = readFileSync(`${root}/docs/TRACEABILITY.md`, 'utf8');

test('Request 83: dependencia FIFO, fragmento de #61 y censo reutilizado quedan trazables', () => {
  const dependency = validateRequest83Dependency({ traceability });
  assert.equal(dependency.integrated, true);
  assert.equal(dependency.implementationMergeCommit, REQUEST_83_DEPENDENCY.implementationMergeCommit);
  assert.equal(dependency.closeMergeCommit, REQUEST_83_DEPENDENCY.closeMergeCommit);
  assert.match(dependency.exclusiveFragment, /#61/);
  assert.deepEqual(REQUEST_83_CENSUS.views, ['inicio', 'aventura', 'aprende', 'juego', 'fin']);
  assert.equal(REQUEST_83_CENSUS.approvedMp3Inventory, 'not-recounted');
});

test('Request 83: fixtures sintéticos cubren tres locales, faltantes y frontera de red', () => {
  assert.deepEqual(REQUEST_83_SYNTHETIC_FIXTURES.locales, ['es-419', 'pt-BR', 'en-US']);
  assert.equal(REQUEST_83_SYNTHETIC_FIXTURES.tsv.type, 'tsv');
  assert.equal(REQUEST_83_SYNTHETIC_FIXTURES.mp3.type, 'mp3');
  assert.notEqual(REQUEST_83_SYNTHETIC_FIXTURES.tsv.type, REQUEST_83_SYNTHETIC_FIXTURES.mp3.type);
  assert.equal(REQUEST_83_SYNTHETIC_FIXTURES.network.mode, 'blocked');
});

test('Request 83: claves, parámetros, lang lógico, pluralización y texto tienen cobertura simultánea', () => {
  const result = validateRequest83Catalogs(CONTRACT_FIXTURES);
  assert.equal(result.valid, true);
  assert.deepEqual(result.unresolved, []);
  assert.equal(result.keys.length, new Set(result.keys).size);
  assert.equal(result.rendered['es-419']['game.items'], '2 objetos');
  assert.equal(result.rendered['pt-BR']['game.items'], '2 objetos');
  assert.equal(result.rendered['en-US']['game.items'], '2 objects');
  assert.throws(() => rejectRequest83MixedLanguage(REQUEST_83_SYNTHETIC_FIXTURES.mixedLanguage), /texto de otro locale mezclado/);
});

test('Request 83: matemática, familias, fases, invitado y aislamiento sintético conservan el contrato', () => {
  const result = validateRequest83MathAndJourney();
  assert.equal(result.valid, true);
  assert.ok(result.mathPairs > 0);
  assert.equal(result.invalidMathRejected, true);
  assert.equal(result.table11, false);
  assert.equal(result.guest, true);
  assert.equal(result.isolatedProfiles, true);
  assert.ok(result.plans.every(({ phases, activities }) => phases.length === 3 && activities > 0));
});

test('Request 83: audio ausente/corrupto/red conserva ID, locale, error y cobertura separada', () => {
  const result = validateRequest83AudioFixtures();
  assert.equal(result.valid, true);
  assert.equal(result.diagnostics.length, 15);
  assert.ok(result.diagnostics.every(({ audio_id, locale, error }) => audio_id && ['es-419', 'pt-BR', 'en-US'].includes(locale) && error));
  assert.equal(result.tsvSeparate, true);
  assert.equal(result.mp3Separate, true);
  assert.equal(result.inventory, 'not-recounted');
  assert.equal(result.transport, 'not-tested');
});

test('Request 83: el mock externo falla cerrado y no permite navegación pública', async () => {
  const network = createBlockedNetworkMock();
  await assert.rejects(network.fetch('https://api.pilopia.com/should-not-be-called'), /external network blocked/);
  assert.equal(network.requests.length, 1);
  assert.throws(network.assertBlocked, /external requests observed/);
});
