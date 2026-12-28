import test from 'node:test';
import { EDITORIAL_TEST_MANIFEST } from './fixtures/editorial-audio-test-manifest.js';
import assert from 'node:assert/strict';
import {
  ADVENTURE_EVENT_INVENTORY,
  ADVENTURE_MAPPING_EXTENSION,
  ADVENTURE_VOICE_MATRIX,
  ADVENTURE_VOICE_MATRIX_VERSION,
  exportAdventureVoiceMatrix,
  recordAdventureDiscrepancy,
  recordTsvAccess,
  resolveAdventureVoice,
  validateAdventureVoiceMapping
} from '../js/editorial-contract.js';
import { ADVENTURE_MAPPING_FIXTURES, ADVENTURE_TSV_FIXTURE } from './fixtures/adventure-editorial-mapping.js';
import { StarGuideCoordinator } from '../js/star-guide.js';

test('Request #71: matriz versionada cubre los eventos observables y exporta estable', () => {
  assert.equal(ADVENTURE_VOICE_MATRIX_VERSION, 'req-71-v1');
  assert.equal(ADVENTURE_EVENT_INVENTORY.length, 11);
  assert.equal(new Set(ADVENTURE_VOICE_MATRIX.map((row) => `${row.locale}:${row.event}`)).size, 33);
  assert.equal(validateAdventureVoiceMapping(ADVENTURE_VOICE_MATRIX, { tsvRows: ADVENTURE_TSV_FIXTURE }).valid, true);
  assert.equal(exportAdventureVoiceMatrix(ADVENTURE_VOICE_MATRIX), exportAdventureVoiceMatrix([...ADVENTURE_VOICE_MATRIX].reverse()));
  assert.equal(resolveAdventureVoice('bienvenidaRegreso', 'es-419').canonical_id, 'evento_bienvenida_regreso');
  assert.equal(resolveAdventureVoice('retoTransicion', 'es-419').status, 'text-only');
});

test('Request #71: contratos y fixtures mantienen UI, TSV, locale y estado independientes', () => {
  const greeting = ADVENTURE_TSV_FIXTURE.find((row) => row.locale === 'es-419' && row.id === 'evento_bienvenida');
  const matrixRow = ADVENTURE_VOICE_MATRIX.find((row) => row.locale === 'es-419' && row.event === 'greeting');
  assert.equal(greeting.text_visible, matrixRow.text);
  assert.equal(greeting.texto_es_original, matrixRow.text);
  assert.notEqual(greeting.texto_es_tts_v4, undefined);
  assert.equal(greeting.context, matrixRow.context);
  assert.equal(greeting.locale, matrixRow.locale);
  assert.equal(ADVENTURE_MAPPING_EXTENSION.implemented, false);
  assert.deepEqual(recordAdventureDiscrepancy(matrixRow, 'TSV no accesible'), { event: 'greeting', id: 'evento_bienvenida', locale: 'es-419', text: matrixRow.text, rule: 'mapping.discrepancy', message: 'TSV no accesible' });
});

test('Request #71: discrepancias de ID, locale y texto son concretas', () => {
  for (const [fixture, rule] of [
    [ADVENTURE_MAPPING_FIXTURES.missingId, 'id.missing'],
    [ADVENTURE_MAPPING_FIXTURES.unassociatedId, 'id.unassociated'],
    [ADVENTURE_MAPPING_FIXTURES.incompatibleLocale, 'locale.incompatible'],
    [ADVENTURE_MAPPING_FIXTURES.missingText, 'text.missing']
  ]) {
    const result = validateAdventureVoiceMapping([fixture], { tsvRows: ADVENTURE_TSV_FIXTURE });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((error) => error.rule === rule && error.event === 'greeting'));
    assert.ok(result.errors.every((error) => 'event' in error && 'id' in error && 'locale' in error && 'text' in error && error.message));
  }
  const tsvFailure = validateAdventureVoiceMapping(ADVENTURE_VOICE_MATRIX, { tsvRows: [] });
  assert.equal(tsvFailure.valid, false);
  assert.ok(tsvFailure.errors.some((error) => error.rule === 'tsv.missing' && error.id === 'evento_bienvenida'));
  assert.deepEqual(recordTsvAccess({ url: 'https://editorial.invalid/adventure.tsv', locale: 'pt-BR', id: 'evento_bienvenida', error: '403 Forbidden' }), {
    url: 'https://editorial.invalid/adventure.tsv', locale: 'pt-BR', id: 'evento_bienvenida', ok: false, error: '403 Forbidden'
  });
});

test('Request #71: texto-only y audio ausente no bloquean navegación ni reintentan', () => {
  const sounds = [];
  const guide = new StarGuideCoordinator({ editorialManifest: EDITORIAL_TEST_MANIFEST, audioFactory: (url) => ({ url, play() { sounds.push(url); }, pause() {} }) });
  guide.notifyUserGesture();
  assert.equal(guide.speakInstruction('Puedes saltar este reto y seguir jugando.', { event: 'retoTransicion' }), null);
  assert.equal(guide.getLastInstruction(), 'Puedes saltar este reto y seguir jugando.');
  assert.deepEqual(sounds, []);
  assert.ok(guide.speakInstruction('¡Hola! Vamos a descubrirlo.', { event: 'bienvenida' }));
  assert.equal(sounds.length, 1, 'una asociación válida usa el catálogo editorial');
  const missingAudio = new StarGuideCoordinator({ editorialManifest: EDITORIAL_TEST_MANIFEST, audioFactory: () => null });
  missingAudio.notifyUserGesture();
  assert.equal(missingAudio.speakInstruction('¡Hola! Vamos a descubrirlo.', { event: 'bienvenida' }), null);
  assert.equal(missingAudio.getLastInstruction(), '¡Hola! Vamos a descubrirlo.');
});

test('Request #70: fallo de reproducción y recurso ausente publican fallback accesible', async () => {
  const statuses = [];
  const rejected = new StarGuideCoordinator({ editorialManifest: EDITORIAL_TEST_MANIFEST,
    audioFactory: () => ({ play: () => Promise.reject(new Error('autoplay blocked')), pause() {} }),
    onAudioStatusChange: (status) => statuses.push(status)
  });
  rejected.notifyUserGesture();
  rejected.speakInstruction('¡Hola! Vamos a descubrirlo.', { event: 'bienvenida' });
  await new Promise((resolve) => queueMicrotask(resolve));
  assert.equal(statuses.at(-1).code, 'play-rejected');

  const missingStatuses = [];
  const missing = new StarGuideCoordinator({ editorialManifest: EDITORIAL_TEST_MANIFEST, onAudioStatusChange: (status) => missingStatuses.push(status) });
  missing.notifyUserGesture();
  missing.speakInstruction('Puedes saltar este reto y seguir jugando.', { event: 'retoTransicion' });
  assert.equal(missingStatuses.at(-1).code, 'resource-missing');
});
