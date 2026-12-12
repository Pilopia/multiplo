import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { importEditorialManifest, runPreflight, serializeManifest } from '../js/editorial-manifest-importer.js';
import { createEnglishManifestResolver, REQUEST_78_AUDIO_COUNT } from '../js/request-78-audio.js';
import { ADVENTURE_VOICE_MATRIX, validateManifestVoiceMapping } from '../js/editorial-contract.js';
import { NarrationAudioPlayer } from '../js/narration-audio-player.js';
import { resolveLocale } from '../js/i18n-contract.js';
import { REQUEST_78_APPROVED_ROWS, REQUEST_78_CONTEXT, REQUEST_78_MP3, REQUEST_78_SHA256, REQUEST_78_SHARED_AUDIO_ID, REQUEST_78_TEXT, REQUEST_78_VALID_ROW, request78Tsv } from './fixtures/request-78-audio.js';

function fixtureDir(rows = [REQUEST_78_VALID_ROW]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'multiplo-request-78-'));
  for (const row of rows) { const file = path.join(root, row.filename); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, REQUEST_78_MP3); }
  return root;
}

test('Request #78: el fixture editorial contiene exactamente 641 filas en-US y no cuenta el inventario global', () => {
  assert.equal(REQUEST_78_APPROVED_ROWS.length, REQUEST_78_AUDIO_COUNT);
  assert.ok(REQUEST_78_APPROVED_ROWS.every((row) => row.locale === 'en-US' && row.audio_id && row.text_visible && row.context && row.provenance));
  assert.equal(new Set(REQUEST_78_APPROVED_ROWS.map((row) => row.audio_id)).size, REQUEST_78_AUDIO_COUNT);
});

test('Request #78: valida ID, texto, contexto, hash, duración y ruta con diagnóstico inglés concreto', () => {
  const root = fixtureDir();
  const valid = importEditorialManifest({ tsv: request78Tsv(), audioDir: root, catalogVersion: 'req-78-fixture-v1', locales: ['en-US'], expectedRows: [{ locale: 'en-US', audio_id: REQUEST_78_VALID_ROW.audio_id, text: REQUEST_78_TEXT, context: REQUEST_78_VALID_ROW.context }] });
  assert.equal(valid.diagnostics.length, 0); assert.equal(valid.manifest.entries[0].sha256, REQUEST_78_SHA256);
  const missing = importEditorialManifest({ tsv: request78Tsv([{ ...REQUEST_78_VALID_ROW, audio_id: 'missing', filename: 'en-US/missing.mp3' }]), audioDir: root, catalogVersion: 'v1', locales: ['en-US'] });
  assert.deepEqual([missing.diagnostics[0].url, missing.diagnostics[0].locale, missing.diagnostics[0].audio_id, missing.diagnostics[0].rule], ['data:audio/mpeg;base64,synthetic-en-us', 'en-US', 'missing', 'association.missing']);
  const wrongHash = importEditorialManifest({ tsv: request78Tsv([{ ...REQUEST_78_VALID_ROW, sha256: '0'.repeat(64) }]), audioDir: root, catalogVersion: 'v1', locales: ['en-US'] });
  assert.equal(wrongHash.diagnostics[0].rule, 'hash.mismatch');
  assert.equal(valid.manifest.entries[0].duration_ms > 0, true);
});

test('Request #78: lectura editorial y audio local permanecen separados y la red queda bloqueada', async () => {
  const result = await runPreflight({ tsv: { url: 'https://editorial.invalid/en.tsv', locale: 'en-US' }, locales: ['en-US'], mp3Samples: [{ url: 'https://editorial.invalid/en.mp3', locale: 'en-US', audio_id: 'evento_bienvenida' }], probe: async () => { throw new Error('red externa bloqueada'); } });
  assert.deepEqual(result.map((item) => item.status), ['no confirmado', 'no confirmado']); assert.match(result[0].error, /bloqueada/);
});

test('Request #78: la cobertura solo es completa cuando las 641 entradas pasan validación', () => {
  const rows = REQUEST_78_APPROVED_ROWS.map((row) => ({ ...row, url: `data:audio/mpeg;base64,${row.audio_id}`, sha256: REQUEST_78_SHA256 }));
  const result = importEditorialManifest({ tsv: request78Tsv(rows), audioDir: fixtureDir(rows), catalogVersion: 'req-78-fixture-v1', locales: ['en-US'] });
  assert.equal(result.manifest.entries.length, REQUEST_78_AUDIO_COUNT); assert.equal(result.manifest.certified, true);
  const incomplete = importEditorialManifest({ tsv: request78Tsv(REQUEST_78_APPROVED_ROWS), audioDir: fixtureDir(), catalogVersion: 'v1', locales: ['en-US'] });
  assert.equal(incomplete.manifest.certified, false); assert.ok(incomplete.diagnostics.some((item) => item.locale === 'en-US'));
});

test('Request #78: mapping inglés estricto conserva texto/contexto y no cambia ES/PT', () => {
  const root = fixtureDir(); const manifest = importEditorialManifest({ tsv: request78Tsv(), audioDir: root, catalogVersion: 'v1', locales: ['en-US'] }).manifest;
  const row = ADVENTURE_VOICE_MATRIX.find((item) => item.locale === 'en-US' && item.event === 'greeting');
  const mapped = { ...row, canonical_id: REQUEST_78_VALID_ROW.audio_id, text: REQUEST_78_TEXT, context: REQUEST_78_CONTEXT };
  assert.equal(validateManifestVoiceMapping([mapped], manifest).valid, true);
  const diagnostics = []; const resolver = createEnglishManifestResolver({ ...manifest, entries: [...manifest.entries, { ...manifest.entries[0], locale: 'es-419' }] }, { onDiagnostic: (item) => diagnostics.push(item) });
  assert.equal(resolver(REQUEST_78_SHARED_AUDIO_ID, 'en-US').locale, 'en-US'); assert.equal(resolver(REQUEST_78_SHARED_AUDIO_ID, 'es-419'), null); assert.equal(diagnostics[0].code, 'locale.unavailable');
});

test('Request #78: selección existente entrega en-US como fallback sin selector ni geolocalización paralelos', () => {
  assert.equal(resolveLocale({ preference: null, browserLanguages: ['xx'], country: 'ZZ' }), 'en-US');
});

test('Request #78: reproductor inglés cancela solicitudes previas, ignora callbacks tardíos y conserva fallback', async () => {
  const manifest = { entries: [{ locale: 'en-US', audio_id: 'one', url: 'data:audio/mpeg;base64,en', en_US: 'One', status: 'validated' }, { locale: 'en-US', audio_id: 'two', url: 'data:audio/mpeg;base64,en2', en_US: 'Two', status: 'validated' }] };
  const audios = []; const player = new NarrationAudioPlayer({ resolver: createEnglishManifestResolver(manifest), audioFactory: (url) => { const audio = { url, paused: false, play: () => Promise.resolve(), pause() { audio.paused = true; } }; audios.push(audio); return audio; } });
  const first = player.play({ audioId: 'one', locale: 'en-US' }); const second = player.play({ audioId: 'two', locale: 'en-US' });
  audios[0].onended?.(); audios[1].onended?.();
  assert.equal((await first).code, 'cancelled'); assert.equal((await second).ok, true); assert.equal(audios[0].paused, true);
  const missing = await player.play({ audioId: 'missing', locale: 'en-US' }); assert.equal(missing.textFallback, true); assert.equal(missing.retry, false);
});

test('Request #78: URL inválida, clip corrupto y play rechazado conservan texto y no reintentan', async () => {
  const manifest = { entries: [
    { locale: 'en-US', audio_id: 'invalid', url: 'not-a-url', en_US: 'Invalid clip', status: 'validated' },
    { locale: 'en-US', audio_id: 'corrupt', url: 'data:audio/mpeg;base64,corrupt', en_US: 'Corrupt clip', status: 'validated' },
    { locale: 'en-US', audio_id: 'rejected', url: 'data:audio/mpeg;base64,rejected', en_US: 'Rejected clip', status: 'validated' }
  ] };
  const player = new NarrationAudioPlayer({ resolver: createEnglishManifestResolver(manifest), audioFactory: (url) => ({ url, play() { if (url.includes('rejected')) return Promise.reject(new Error('autoplay blocked')); queueMicrotask(() => this.onerror?.(new Error('corrupt clip'))); return Promise.resolve(); }, pause() {} }) });
  assert.equal((await player.play({ audioId: 'invalid', locale: 'en-US' })).code, 'invalid-url');
  assert.equal((await player.play({ audioId: 'corrupt', locale: 'en-US' })).code, 'resource-corrupt');
  const rejected = await player.play({ audioId: 'rejected', locale: 'en-US' }); assert.equal(rejected.code, 'play-rejected'); assert.equal(rejected.textFallback, true); assert.equal(rejected.retry, false);
});

test('Request #78: importación es determinista y no altera otras rutas de idioma', () => {
  const options = { tsv: request78Tsv(), audioDir: fixtureDir(), catalogVersion: 'v1', locales: ['en-US'] };
  assert.equal(serializeManifest(importEditorialManifest(options).manifest), serializeManifest(importEditorialManifest(options).manifest));
  assert.equal(importEditorialManifest({ ...options, locales: ['es-419'] }).manifest.entries.length, 0);
});
