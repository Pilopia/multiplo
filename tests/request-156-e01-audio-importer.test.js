import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fixtureEvidence, importEditorialManifest, runPreflight, serializeManifest } from '../js/editorial-manifest-importer.js';
import { createRequest156Fixture, expectedCatalogShape, request156Tsv, REQUEST_156_ROWS } from './fixtures/request-156-e01-audio-catalog.js';

function options(fixture, rows = fixture.rows) {
  return { tsv: request156Tsv(rows), audioDir: fixture.root, catalogVersion: 'req-156-e01-v1', enforceApprovedCounts: true };
}

test('Request #156 E01: los tres locales certifican exactamente 1.923 asociaciones deterministas', () => {
  const fixture = createRequest156Fixture();
  const result = importEditorialManifest(options(fixture));
  const shape = expectedCatalogShape();
  assert.equal(result.certified, true);
  assert.equal(result.diagnostics.length, 0);
  assert.equal(result.manifest.entries.length, shape.total);
  assert.deepEqual(Object.fromEntries(shape.locales.map((locale) => [locale, result.manifest.entries.filter((entry) => entry.locale === locale).length])), Object.fromEntries(shape.locales.map((locale) => [locale, shape.perLocale])));
  assert.equal(new Set(result.manifest.entries.map((entry) => `${entry.locale}:${entry.audio_id}`)).size, shape.total);
  assert.ok(result.manifest.entries.every((entry) => entry.bytes === shape.bytes && entry.sha256 === shape.sha256 && entry.format === shape.format && entry.filename === `${entry.locale}/${entry.audio_id}.mp3`));
});

test('Request #156 E01: una reimportación es idempotente y no sobrescribe originales', () => {
  const fixture = createRequest156Fixture();
  const before = fs.readFileSync(path.join(fixture.root, fixture.rows[0].filename));
  const first = importEditorialManifest(options(fixture));
  const second = importEditorialManifest(options(fixture));
  assert.equal(serializeManifest(first.manifest), serializeManifest(second.manifest));
  assert.deepEqual(fs.readFileSync(path.join(fixture.root, fixture.rows[0].filename)), before);
});

test('Request #156 E01: conteo parcial y cada defecto impiden certificar el lote con diagnóstico trazable', () => {
  const fixture = createRequest156Fixture();
  const partialRows = REQUEST_156_ROWS.filter((row) => !(row.locale === 'pt-BR' && row.audio_id.endsWith('-640')));
  const partial = importEditorialManifest(options(fixture, partialRows));
  assert.equal(partial.certified, false);
  assert.ok(partial.diagnostics.some((item) => item.rule === 'catalog.count_mismatch' && item.locale === 'pt-BR'));

  const cases = [
    { name: 'empty', mutate: (row) => row.locale === 'es-419' && row.audio_id === 'evento_bienvenida', setup: (root, row) => fs.writeFileSync(path.join(root, row.filename), Buffer.alloc(0)), rule: 'audio.empty' },
    { name: 'missing', mutate: (row) => row.locale === 'pt-BR' && row.audio_id === 'evento_bienvenida', setup: (root, row) => fs.rmSync(path.join(root, row.filename)), rule: 'association.missing' },
    { name: 'name', mutate: (row) => row.locale === 'en-US' && row.audio_id === 'evento_bienvenida', setup: () => {}, rowPatch: { filename: 'en-US/otro.mp3' }, rule: 'audio.name_mismatch' },
    { name: 'format', mutate: (row) => row.locale === 'es-419' && row.audio_id.endsWith('-001'), setup: (root, row) => fs.writeFileSync(path.join(root, row.filename), Buffer.from('not-mp3')), rowPatch: { sha256: '' }, rule: 'audio.invalid' }
  ];
  for (const item of cases) {
    const rows = REQUEST_156_ROWS.map((row) => item.mutate(row) ? { ...row, ...(item.rowPatch ?? {}) } : row);
    const current = createRequest156Fixture({ rows });
    const target = current.rows.find((row) => item.mutate(row));
    item.setup(current.root, target);
    const result = importEditorialManifest(options(current));
    const diagnostic = result.diagnostics.find((entry) => entry.rule === item.rule && entry.locale === target.locale && entry.audio_id === target.audio_id);
    assert.ok(diagnostic, `${item.name} debe conservar locale e ID`);
    assert.equal(diagnostic.line, REQUEST_156_ROWS.findIndex((row) => row.locale === target.locale && row.audio_id === target.audio_id) + 2);
    assert.equal(diagnostic.origin, null);
    assert.equal(result.certified, false);
  }
});

test('Request #156 E01: un permiso de lectura denegado impide certificar y conserva la fila de origen', () => {
  const fixture = createRequest156Fixture();
  const target = fixture.rows.find((row) => row.locale === 'pt-BR' && row.audio_id === 'evento_bienvenida');
  const originalReadFileSync = fs.readFileSync;
  fs.readFileSync = function readFileSyncWithDeniedFixture(file, ...args) {
    if (String(file) === path.join(fixture.root, target.filename)) {
      const error = new Error('permiso de lectura insuficiente.');
      error.code = 'EACCES';
      throw error;
    }
    return originalReadFileSync.call(this, file, ...args);
  };
  try {
    const result = importEditorialManifest(options(fixture));
    const diagnostic = result.diagnostics.find((entry) => entry.rule === 'audio.permission_denied' && entry.locale === target.locale && entry.audio_id === target.audio_id);
    assert.equal(result.certified, false);
    assert.ok(diagnostic);
    assert.equal(diagnostic.line, REQUEST_156_ROWS.findIndex((row) => row.locale === target.locale && row.audio_id === target.audio_id) + 2);
    assert.equal(diagnostic.origin, null);
  } finally {
    fs.readFileSync = originalReadFileSync;
  }
});

test('Request #156 E01: la certificación ignora locales y conteos solicitados por el llamador', () => {
  const fixture = createRequest156Fixture();
  const result = importEditorialManifest({ ...options(fixture), locales: ['es-419'], expectedCount: 1 });
  assert.equal(result.certified, true);
  assert.deepEqual(result.manifest.scope, ['es-419', 'pt-BR', 'en-US']);
  assert.deepEqual(result.manifest.certification, { mode: 'approved-batch', expected_per_locale: 641, expected_total: 1923 });
});

test('Request #156 E01: fixture y transporte real permanecen distinguidos', () => {
  const fixture = createRequest156Fixture();
  const result = importEditorialManifest(options(fixture));
  assert.equal(result.manifest.provenance, 'fixture');
  assert.equal(result.manifest.certification.mode, 'approved-batch');
  assert.equal(result.manifest.real_importation, undefined);
});

test('Request #156 E01: duplicado de archivo y transporte bloqueado conservan causa sin consultar destinos externos', async () => {
  const fixture = createRequest156Fixture();
  const duplicateRows = [...fixture.rows, { ...fixture.rows[0], audio_id: 'otro_id', filename: fixture.rows[0].filename }];
  const duplicate = importEditorialManifest(options(fixture, duplicateRows));
  assert.equal(duplicate.certified, false);
  assert.ok(duplicate.diagnostics.some((item) => item.rule === 'audio.file_duplicate' && item.locale === fixture.rows[0].locale && item.audio_id === 'otro_id'));
  const preflight = await runPreflight({ tsv: { url: 'https://drive.invalid/catalog.tsv', locale: null }, locales: [...new Set(fixture.rows.map((row) => row.locale))], mp3Samples: [...new Set(fixture.rows.map((row) => row.locale))].map((locale) => ({ url: `https://drive.invalid/${locale}.mp3`, locale, audio_id: 'evento_bienvenida' })), probe: async () => { throw new Error('red externa bloqueada'); } });
  const evidence = fixtureEvidence({ preflight, manifest: duplicate.manifest });
  assert.equal(evidence.provenance, 'fixture');
  assert.equal(evidence.real_importation, 'no confirmada');
  assert.equal(evidence.transport_blocked.length, 4);
});
