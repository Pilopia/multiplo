import test from 'node:test';
import assert from 'node:assert/strict';
import { NarrationAudioPlayer } from '../js/narration-audio-player.js';
import { resolveNarrationFixture } from './fixtures/narration-audio-fixtures.js';

function fakeAudioFactory(audios, { reject = false, corrupt = false } = {}) {
  return (url) => {
    const audio = { url, paused: false, playCalls: 0,
      play() { this.playCalls += 1; if (reject) return Promise.reject(new Error('autoplay blocked')); if (corrupt) queueMicrotask(() => this.onerror?.(new Error('corrupt audio'))); return Promise.resolve(); },
      pause() { this.paused = true; } };
    audios.push(audio);
    return audio;
  };
}

test('Request #69: resuelve exactamente audio_id × locale con fixture local', async () => {
  const audios = [];
  const player = new NarrationAudioPlayer({ resolver: resolveNarrationFixture, audioFactory: fakeAudioFactory(audios) });
  const pending = player.play({ audioId: 'bienvenida', locale: 'pt-BR' });
  audios[0].onended();
  const result = await pending;
  assert.equal(result.ok, true);
  assert.equal(result.audio_id, 'bienvenida');
  assert.equal(result.locale, 'pt-BR');
  assert.equal(audios[0].url, 'data:audio/wav;base64,UklGRg==');
});

test('Request #69: nueva solicitud cancela la anterior y nunca solapa voces', async () => {
  const audios = [];
  const player = new NarrationAudioPlayer({ resolver: resolveNarrationFixture, audioFactory: fakeAudioFactory(audios) });
  const first = player.play({ audioId: 'bienvenida', locale: 'es-419' });
  const second = player.play({ audioId: 'pista', locale: 'es-419' });
  assert.equal(audios.length, 2);
  assert.equal(audios[0].paused, true);
  assert.equal(player.activeRequest.audio_id, 'pista');
  audios[0].onended();
  audios[1].onended();
  assert.equal((await first).code, 'cancelled');
  assert.equal((await second).ok, true);
});

test('Request #69: evento, ruta y locale cancelan el recurso activo', async () => {
  const audios = [];
  const player = new NarrationAudioPlayer({ resolver: resolveNarrationFixture, audioFactory: fakeAudioFactory(audios) });
  const first = player.play({ audioId: 'bienvenida', locale: 'es-419' });
  assert.equal(player.cancelForEvent('answer'), true);
  assert.equal(audios[0].paused, true);
  assert.equal((await first).reason, 'answer');
  const second = player.play({ audioId: 'bienvenida', locale: 'es-419' });
  assert.equal(player.cancelForRoute('juego'), true);
  assert.equal((await second).reason, 'juego');
  const third = player.play({ audioId: 'bienvenida', locale: 'es-419' });
  assert.equal(player.cancelForLocale('pt-BR'), true);
  assert.equal((await third).reason, 'pt-BR');
});

test('Request #69: callbacks tardíos no mutan la solicitud vigente', async () => {
  const audios = [];
  const results = [];
  const player = new NarrationAudioPlayer({ resolver: resolveNarrationFixture, audioFactory: fakeAudioFactory(audios), onResult: (result) => results.push(result) });
  const first = player.play({ audioId: 'bienvenida', locale: 'es-419' });
  const second = player.play({ audioId: 'pista', locale: 'es-419' });
  audios[0].onerror(new Error('late error'));
  audios[0].onended();
  audios[1].onended();
  assert.equal((await first).code, 'cancelled');
  assert.equal((await second).ok, true);
  assert.deepEqual(results.map((item) => item.code || 'ok'), ['ok']);
});

test('Request #69: fallos de ausencia, URL, corrupción y play no bloquean el fallback', async () => {
  const rejecting = new NarrationAudioPlayer({ resolver: resolveNarrationFixture, audioFactory: fakeAudioFactory([], { reject: true }) });
  for (const [audioId, locale, code] of [['no-existe', 'es-419', 'resource-missing'], ['invalido', 'es-419', 'invalid-url'], ['bienvenida', 'en-US', 'play-rejected']]) {
    const result = await rejecting.play({ audioId, locale });
    assert.equal(result.code, code);
    assert.equal(result.textFallback, true);
    assert.equal(result.retry, false);
  }
  const audios = [];
  const corrupt = new NarrationAudioPlayer({ resolver: resolveNarrationFixture, audioFactory: fakeAudioFactory(audios, { corrupt: true }) });
  const corruptResult = await corrupt.play({ audioId: 'corrupto', locale: 'es-419' });
  assert.equal(corruptResult.code, 'resource-corrupt');
  assert.equal(corruptResult.textFallback, true);
});
