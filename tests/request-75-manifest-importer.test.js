import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fixtureEvidence, importEditorialManifest, parseEditorialTsv, runPreflight, serializeManifest } from '../js/editorial-manifest-importer.js';
import { resolveValidatedManifestVoice, validateManifestVoiceMapping } from '../js/editorial-contract.js';
import { ADVENTURE_VOICE_MATRIX } from '../js/editorial-contract.js';
import { REQUEST_75_AUDIO, REQUEST_75_MP3, tsvFor } from './fixtures/request-75-manifest.js';

function fixtureDir() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'multiplo-request-75-'));
  for (const row of REQUEST_75_AUDIO) { const file = path.join(root, row.filename); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, REQUEST_75_MP3); }
  return root;
}

test('Request #75: esquema completo, locales y serialización estable', () => {
  const result = importEditorialManifest({ tsv: tsvFor(), audioDir: fixtureDir(), catalogVersion: 'catalog-synthetic-v1' });
  assert.equal(result.diagnostics.length, 0);
  assert.deepEqual(result.manifest.entries.map((entry) => `${entry.locale}:${entry.audio_id}`), ['en-US:evento_bienvenida', 'es-419:evento_bienvenida', 'pt-BR:evento_bienvenida']);
  assert.ok(result.manifest.entries.every((entry) => entry.sha256 && entry.bytes === 834 && entry.duration_ms > 0 && entry.format === 'mp3' && entry.catalog_version && entry.provenance === 'fixture' && entry.status === 'validated'));
  assert.equal(serializeManifest(result.manifest), serializeManifest(importEditorialManifest({ tsv: tsvFor(), audioDir: fixtureDir(), catalogVersion: 'catalog-synthetic-v1' }).manifest));
});

test('Request #75: no modifica originales y rechaza corrupción, hash, TSV e IDs ambiguos sin sustitutos', () => {
  const root = fixtureDir(); const file = path.join(root, REQUEST_75_AUDIO[0].filename); const before = fs.readFileSync(file);
  const corrupt = `${tsvFor().replace('es-419/evento_bienvenida.mp3', 'es-419/corrupt.mp3').replace(/[0-9a-f]{64}/, '')}`;
  fs.writeFileSync(path.join(root, 'es-419/corrupt.mp3'), Buffer.from('not mp3'));
  const rejected = importEditorialManifest({ tsv: corrupt, audioDir: root, catalogVersion: 'v1' });
  assert.ok(rejected.diagnostics.some((item) => item.rule === 'audio.invalid'));
  assert.deepEqual(fs.readFileSync(file), before); assert.equal(fs.existsSync(path.join(root, 'es-419/corrupt.mp3')), true);
  const duplicate = tsvFor([...REQUEST_75_AUDIO, REQUEST_75_AUDIO[0]]);
  assert.ok(importEditorialManifest({ tsv: duplicate, audioDir: root, catalogVersion: 'v1' }).diagnostics.some((item) => item.rule === 'audio_id.ambiguous'));
  assert.throws(() => parseEditorialTsv('locale\taudio_id\n'), /Columnas TSV faltantes/);
});

test('Request #75: preflight separado conserva error concreto y fixtures no certifican transporte real', async () => {
  const samples = ['es-419', 'pt-BR', 'en-US'].map((locale) => ({ url: `https://editorial.invalid/${locale}.mp3`, locale, audio_id: 'evento_bienvenida' }));
  const probed = [];
  const preflight = await runPreflight({ tsv: { url: 'https://editorial.invalid/catalog.tsv', locale: 'es-419' }, mp3Samples: samples, probe: async ({ type, locale }) => { probed.push(`${type}:${locale}`); throw new Error(`${type}: 403 Forbidden`); } });
  assert.deepEqual(preflight.map((item) => item.status), ['no confirmado', 'no confirmado', 'no confirmado', 'no confirmado']);
  assert.deepEqual(probed, ['tsv:es-419', 'mp3:es-419', 'mp3:pt-BR', 'mp3:en-US']);
  const manifest = importEditorialManifest({ tsv: tsvFor(), audioDir: fixtureDir(), catalogVersion: 'v1' }).manifest;
  const evidence = fixtureEvidence({ preflight, manifest });
  assert.equal(evidence.provenance, 'fixture'); assert.equal(evidence.real_importation, 'no confirmada'); assert.match(evidence.transport_blocked[0].error, /403/);
});

test('Request #75: preflight rechaza muestras MP3 incompletas por locale', async () => {
  assert.throws(
    () => runPreflight({
      tsv: { url: 'https://editorial.invalid/catalog.tsv' },
      mp3Samples: [{ url: 'https://editorial.invalid/es.mp3', locale: 'es-419', audio_id: 'evento_bienvenida' }],
      probe: async () => ({ ok: true })
    }),
    /falta al menos una muestra para: pt-BR, en-US/
  );
});

test('Request #75: el mapeo consume solo manifiesto validado y conserva texto editorial independiente', () => {
  const manifest = importEditorialManifest({ tsv: tsvFor(), audioDir: fixtureDir(), catalogVersion: 'v1' }).manifest;
  const row = ADVENTURE_VOICE_MATRIX.find((item) => item.locale === 'es-419' && item.event === 'greeting');
  assert.equal(validateManifestVoiceMapping([row], manifest).valid, true);
  assert.equal(resolveValidatedManifestVoice(manifest, row.audio_id, row.locale).texto_es_original, row.text);
  assert.equal(validateManifestVoiceMapping([{ ...row, audio_id: 'evento_inventado' }], manifest).errors[0].rule, 'manifest.missing');
});
