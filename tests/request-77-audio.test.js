import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { importEditorialManifest, runPreflight, serializeManifest } from '../js/editorial-manifest-importer.js';
import { createManifestLocaleResolver } from '../js/request-77-audio.js';
import { ADVENTURE_VOICE_MATRIX, validateManifestVoiceMapping } from '../js/editorial-contract.js';
import { REQUEST_75_MP3 } from './fixtures/request-75-manifest.js';
import { REQUEST_77_APPROVED_ROWS, REQUEST_77_SHA256, REQUEST_77_VALID_ROW, request77Tsv } from './fixtures/request-77-audio.js';

function fixtureDir() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'multiplo-request-77-'));
  fs.mkdirSync(path.join(root, 'pt-BR'), { recursive: true });
  fs.writeFileSync(path.join(root, REQUEST_77_VALID_ROW.filename), REQUEST_75_MP3);
  return root;
}

test('Request #77: el fixture editorial representa exactamente 641 filas pt-BR sin MP3 ficticios', () => {
  assert.equal(REQUEST_77_APPROVED_ROWS.length, 641);
  assert.ok(REQUEST_77_APPROVED_ROWS.every((row) => row.locale === 'pt-BR' && row.audio_id && row.text_visible && row.context && row.provenance));
  assert.equal(REQUEST_77_APPROVED_ROWS.filter((row) => row.audio_id === 'evento_bienvenida').length, 1);
});

test('Request #77: valida el recurso pt-BR y conserva diagnóstico individual ante ausencia/corrupción/hash', () => {
  const root = fixtureDir();
  const valid = importEditorialManifest({ tsv: request77Tsv(), audioDir: root, catalogVersion: 'req-77-fixture-v1', locales: ['pt-BR'], expectedRows: [{ locale: 'pt-BR', audio_id: REQUEST_77_VALID_ROW.audio_id, text: REQUEST_77_VALID_ROW.pt_BR, context: REQUEST_77_VALID_ROW.context }] });
  assert.equal(valid.diagnostics.length, 0); assert.equal(valid.manifest.entries[0].sha256, REQUEST_77_SHA256); assert.equal(valid.manifest.entries[0].pt_BR, REQUEST_77_VALID_ROW.pt_BR);
  const missing = importEditorialManifest({ tsv: request77Tsv([{ ...REQUEST_77_VALID_ROW, audio_id: 'ausente', filename: 'pt-BR/ausente.mp3' }]), audioDir: root, catalogVersion: 'v1', locales: ['pt-BR'] });
  assert.equal(missing.diagnostics[0].locale, 'pt-BR'); assert.equal(missing.diagnostics[0].audio_id, 'ausente'); assert.equal(missing.diagnostics[0].rule, 'association.missing');
  fs.writeFileSync(path.join(root, 'pt-BR/corrupto.mp3'), Buffer.from('not mp3'));
  const corrupt = importEditorialManifest({ tsv: request77Tsv([{ ...REQUEST_77_VALID_ROW, audio_id: 'corrupto', filename: 'pt-BR/corrupto.mp3', sha256: '' }]), audioDir: root, catalogVersion: 'v1', locales: ['pt-BR'] });
  assert.equal(corrupt.diagnostics[0].rule, 'audio.invalid');
  const wrongHash = importEditorialManifest({ tsv: request77Tsv([{ ...REQUEST_77_VALID_ROW, sha256: '0'.repeat(64) }]), audioDir: root, catalogVersion: 'v1', locales: ['pt-BR'] });
  assert.equal(wrongHash.diagnostics[0].rule, 'hash.mismatch');
});

test('Request #77: reimportación es determinista y resolver es estricto por locale + audio_id', () => {
  const root = fixtureDir(); const options = { tsv: request77Tsv(), audioDir: root, catalogVersion: 'req-77-fixture-v1', locales: ['pt-BR'] };
  const first = importEditorialManifest(options); const second = importEditorialManifest(options);
  assert.equal(serializeManifest(first.manifest), serializeManifest(second.manifest));
  const diagnostics = []; const resolver = createManifestLocaleResolver({ entries: [
    { ...first.manifest.entries[0], locale: 'pt-BR', audio_id: 'shared', url: 'data:audio/mpeg;base64,pt' },
    { ...first.manifest.entries[0], locale: 'es-419', audio_id: 'shared', url: 'data:audio/mpeg;base64,es', texto_es_original: 'Texto español' }
  ] }, { onDiagnostic: (item) => diagnostics.push(item) });
  assert.equal(resolver('shared', 'pt-BR').url, 'data:audio/mpeg;base64,pt');
  assert.equal(resolver('shared', 'es-419').url, 'data:audio/mpeg;base64,es');
  assert.equal(resolver('shared', 'en-US'), null); assert.equal(resolver('missing', 'pt-BR'), null);
  assert.deepEqual(diagnostics.map((item) => item.code), ['locale.unavailable', 'resource-missing']);
});

test('Request #77: la matriz conserva texto pt-BR separado y consume solo el manifiesto validado', () => {
  const root = fixtureDir();
  const result = importEditorialManifest({ tsv: request77Tsv(), audioDir: root, catalogVersion: 'v1', locales: ['pt-BR'] });
  const row = ADVENTURE_VOICE_MATRIX.find((item) => item.locale === 'pt-BR' && item.event === 'greeting');
  const mapped = { ...row, audio_id: REQUEST_77_VALID_ROW.audio_id, text: REQUEST_77_VALID_ROW.pt_BR, context: REQUEST_77_VALID_ROW.context };
  assert.equal(validateManifestVoiceMapping([mapped], result.manifest).valid, true);
  assert.equal(result.manifest.entries[0].pt_BR, REQUEST_77_VALID_ROW.pt_BR);
  assert.equal(result.manifest.entries[0].texto_pt_BR_tts_v4.endsWith(' '), true);
});

test('Request #77: preflight externo bloqueado queda separado de la evidencia de fixture', async () => {
  const result = await runPreflight({ tsv: { url: 'https://editorial.invalid/pt.tsv', locale: 'pt-BR' }, locales: ['pt-BR'], mp3Samples: [{ url: 'https://editorial.invalid/pt.mp3', locale: 'pt-BR', audio_id: 'evento_bienvenida' }], probe: async () => { throw new Error('red externa bloqueada'); } });
  assert.deepEqual(result.map((item) => item.status), ['no confirmado', 'no confirmado']); assert.match(result[1].error, /bloqueada/);
});
