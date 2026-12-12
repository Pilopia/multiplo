import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fixtureEvidence, importEditorialManifest, runPreflight, serializeManifest } from '../js/editorial-manifest-importer.js';
import { createEs419ManifestResolver } from '../js/request-76-audio.js';
import { ADVENTURE_VOICE_MATRIX, validateManifestVoiceMapping } from '../js/editorial-contract.js';
import { NarrationAudioPlayer } from '../js/narration-audio-player.js';
import { REQUEST_75_MP3 } from './fixtures/request-75-manifest.js';
import { REQUEST_76_AUDIO_ID, REQUEST_76_CONTEXT, REQUEST_76_ROWS, REQUEST_76_SHA256, REQUEST_76_TEXT, request76Tsv } from './fixtures/request-76-audio.js';

function dir() { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'multiplo-request-76-')); fs.mkdirSync(path.join(root, 'es-419'), { recursive: true }); fs.writeFileSync(path.join(root, REQUEST_76_ROWS[0].filename), REQUEST_75_MP3); return root; }

test('Request #76: el slice solo procesa es-419 y no vuelve a contar el inventario total', () => {
  const result = importEditorialManifest({ tsv: request76Tsv(), audioDir: dir(), catalogVersion: 'req-76-synthetic-v1', locales: ['es-419'], expectedRows: [{ locale: 'es-419', audio_id: REQUEST_76_AUDIO_ID, text: REQUEST_76_TEXT, context: REQUEST_76_CONTEXT }] });
  assert.deepEqual(result.manifest.entries.map((entry) => `${entry.locale}:${entry.audio_id}`), ['es-419:evento_bienvenida']);
  assert.deepEqual(result.manifest.scope, ['es-419']); assert.equal(result.manifest.certified, true); assert.equal(result.diagnostics.length, 0);
});

test('Request #76: valida hash, MP3, ruta, texto/contexto y conserva pendientes individuales', () => {
  const root = dir(); const rows = [REQUEST_76_ROWS[0], { ...REQUEST_76_ROWS[0], audio_id: 'ausente', filename: 'es-419/ausente.mp3' }, { ...REQUEST_76_ROWS[0], audio_id: 'corrupto', filename: 'es-419/corrupto.mp3', sha256: '' }, { ...REQUEST_76_ROWS[0], audio_id: 'hash-malo', filename: 'es-419/evento_bienvenida.mp3', sha256: '0'.repeat(64) }, { ...REQUEST_76_ROWS[0], audio_id: 'contexto-malo', context: 'otro' }];
  fs.writeFileSync(path.join(root, 'es-419/corrupto.mp3'), Buffer.from('not mp3'));
  const result = importEditorialManifest({ tsv: request76Tsv(rows), audioDir: root, catalogVersion: 'v1', locales: ['es-419'], expectedRows: [{ locale: 'es-419', audio_id: REQUEST_76_AUDIO_ID, text: REQUEST_76_TEXT, context: REQUEST_76_CONTEXT }, { locale: 'es-419', audio_id: 'contexto-malo', text: REQUEST_76_TEXT, context: REQUEST_76_CONTEXT }] });
  assert.equal(result.manifest.certified, false); assert.ok(result.diagnostics.some((item) => item.rule === 'association.missing' && item.audio_id === 'ausente')); assert.ok(result.diagnostics.some((item) => item.rule === 'audio.invalid')); assert.ok(result.diagnostics.some((item) => item.rule === 'hash.mismatch')); assert.ok(result.diagnostics.some((item) => item.rule === 'tsv.invalid' && item.audio_id === 'contexto-malo'));
  assert.ok(result.pending.every((item) => item.status === 'pending')); assert.equal(result.manifest.entries[0].sha256, REQUEST_76_SHA256);
});

test('Request #76: manifiesto ordenado e idempotente, sin mutar originales', () => {
  const root = dir(); const before = fs.readFileSync(path.join(root, REQUEST_76_ROWS[0].filename)); const options = { tsv: request76Tsv(), audioDir: root, catalogVersion: 'v1', locales: ['es-419'] }; const first = importEditorialManifest(options); const second = importEditorialManifest(options);
  assert.equal(serializeManifest(first.manifest), serializeManifest(second.manifest)); assert.deepEqual(fs.readFileSync(path.join(root, REQUEST_76_ROWS[0].filename)), before); assert.equal(new Set(first.manifest.entries.map((entry) => `${entry.locale}:${entry.audio_id}`)).size, first.manifest.entries.length);
});

test('Request #76: preflight separado y red bloqueada no certifican transporte real', async () => {
  const preflight = await runPreflight({ tsv: { url: 'https://editorial.invalid/canon.tsv', locale: 'es-419' }, mp3Samples: [{ url: 'https://editorial.invalid/es.mp3', locale: 'es-419', audio_id: REQUEST_76_AUDIO_ID }], locales: ['es-419'], probe: async () => { throw new Error('red externa bloqueada'); } });
  assert.equal(preflight[0].type, 'tsv'); assert.equal(preflight[0].status, 'no confirmado'); assert.equal(preflight[1].status, 'no confirmado'); assert.match(preflight[0].error, /bloqueada/); assert.equal(fixtureEvidence({ preflight, manifest: null }).real_importation, 'no confirmada');
});

test('Request #76: resolver solo entrega es-419 validado y el reproductor conserva fallback/cancelación', async () => {
  const manifest = importEditorialManifest({ tsv: request76Tsv(), audioDir: dir(), catalogVersion: 'v1', locales: ['es-419'] }).manifest; const diagnostics = []; const resolver = createEs419ManifestResolver(manifest, { onDiagnostic: (item) => diagnostics.push(item) });
  assert.equal(resolver(REQUEST_76_AUDIO_ID, 'pt-BR'), null); assert.equal(resolver('ausente', 'es-419'), null); assert.equal(diagnostics.length, 2); const audios = []; const player = new NarrationAudioPlayer({ resolver, audioFactory: (url) => { const audio = { url, pause() { this.paused = true; }, play() { return Promise.resolve(); } }; audios.push(audio); return audio; } }); const missing = await player.play({ audioId: 'ausente', locale: 'es-419' }); assert.equal(missing.code, 'resource-missing'); assert.equal(missing.retry, false); const pending = player.play({ audioId: REQUEST_76_AUDIO_ID, locale: 'es-419' }); player.cancelForRoute('otra-ruta'); assert.equal((await pending).code, 'cancelled'); assert.equal(audios.length, 1);
});

test('Request #76: el manifiesto conserva la asociación editorial es-419 por ID, texto y contexto', () => {
  const manifest = importEditorialManifest({ tsv: request76Tsv(), audioDir: dir(), catalogVersion: 'v1', locales: ['es-419'] }).manifest;
  const row = ADVENTURE_VOICE_MATRIX.find((item) => item.locale === 'es-419' && item.event === 'greeting');
  const mapped = { ...row, audio_id: REQUEST_76_AUDIO_ID, text: REQUEST_76_TEXT, context: REQUEST_76_CONTEXT };
  assert.equal(validateManifestVoiceMapping([mapped], manifest).valid, true);
  assert.equal(manifest.entries[0].audio_id, mapped.audio_id); assert.equal(manifest.entries[0].context, mapped.context); assert.equal(manifest.entries[0].texto_es_original, mapped.text);
});
