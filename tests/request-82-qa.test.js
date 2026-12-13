import test from 'node:test';
import assert from 'node:assert/strict';
import { NarrationAudioPlayer } from '../js/narration-audio-player.js';
import { CONTRACT_FIXTURES, validateCatalogs } from '../js/i18n-contract.js';
import { createRewardStore } from '../js/achievements-rewards.js';
import { createSessionOrchestrator } from '../js/session-recovery.js';
import { audioDiagnostic, REQUEST_82_AUDIO_CASES, REQUEST_82_DEPENDENCY, REQUEST_82_ROUTE_MATRIX, validateRequest82Inventory } from './fixtures/request-82-qa.js';

const storage = (initial = {}) => { const values = new Map(Object.entries(initial)); return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) }; };

test('Request 82: dependencia, inventario sintético y matriz de cobertura quedan cerrados', () => {
  assert.equal(REQUEST_82_DEPENDENCY.integrated, true);
  assert.equal(REQUEST_82_DEPENDENCY.mergeCommit, 'ac9be6f');
  assert.equal(validateRequest82Inventory().valid, true);
  assert.deepEqual(REQUEST_82_ROUTE_MATRIX.filter((item) => item.status === 'pending').map((item) => item.scenario), ['certificacion-audible-con-clips-reales', 'observacion-infantil-consentida']);
  assert.ok(REQUEST_82_ROUTE_MATRIX.every((item) => !/#(?:83|84|85|11)\b/.test(`${item.source} ${item.evidence}`)));
});

test('Request 82: locales autorizados tienen el texto de accesibilidad sin producir audio', () => {
  const result = validateCatalogs(CONTRACT_FIXTURES);
  assert.equal(result.valid, true);
  for (const locale of ['es-419', 'pt-BR', 'en-US']) {
    const entries = CONTRACT_FIXTURES[locale];
    assert.ok(entries.some((entry) => entry.key === 'accessibility.audio.fallback'));
    assert.ok(entries.some((entry) => entry.key === 'accessibility.repeat.instruction'));
    assert.ok(entries.filter((entry) => entry.key.startsWith('accessibility.')).every((entry) => !entry.audio_id || typeof entry.audio_id === 'string'));
  }
});

test('Request 82: cada fallo de audio conserva diagnóstico, fallback textual y no reintenta', async () => {
  for (const item of REQUEST_82_AUDIO_CASES.filter(({ mode }) => mode !== 'muted' && mode !== 'repeat')) {
    const player = new NarrationAudioPlayer({
      resolver: () => item.mode === 'missing' ? null : item.mode === 'invalid' ? { url: 'not a url' } : { url: 'fixture:reject' },
      audioFactory: () => ({ play: () => Promise.reject(new Error('play rejected')), pause() {} })
    });
    const result = await player.play({ audioId: `qa-82-${item.mode}`, locale: 'es-419' });
    assert.equal(result.code, item.expected);
    assert.equal(result.textFallback, true);
    assert.equal(result.retry, false);
    assert.deepEqual(audioDiagnostic({ audioId: result.audio_id, locale: result.locale, url: result.url, error: result.error, code: result.code }), { url: result.url ?? null, audio_id: result.audio_id, locale: 'es-419', error: String(result.error || result.code) });
  }
});

test('Request 82: repetición explícita no solapa audio ni muta continuidad o recompensas', async () => {
  const audios = [];
  const player = new NarrationAudioPlayer({ resolver: () => ({ url: 'fixture:repeat' }), audioFactory: (url) => { const audio = { url, playCalls: 0, play() { this.playCalls += 1; return Promise.resolve(); }, pause() { this.paused = true; } }; audios.push(audio); return audio; } });
  const first = player.play({ audioId: 'qa-82-repeat', locale: 'es-419' }); audios[0].onended(); assert.equal((await first).ok, true);
  const second = player.play({ audioId: 'qa-82-repeat', locale: 'es-419' }); audios[1].onended(); assert.equal((await second).ok, true);
  assert.equal(audios.length, 2);
  assert.deepEqual(audios.map((audio) => audio.playCalls), [1, 1]);

  const backing = storage();
  const session = createSessionOrchestrator({ storage: backing, namespace: 'guest', uuid: () => 'qa-82-cycle' });
  session.start({ version: 1, sessionId: 'qa-82-cycle', seed: 'qa-82', table: 2, activities: Array.from({ length: 4 }, (_, index) => ({ index, a: 2, b: index + 1 })), phases: ['warming', 'practice', 'reinforcement', 'closing'] });
  session.transition('practice', { activityIndex: 1 });
  const rewards = createRewardStore({ storage: backing, namespace: 'guest' });
  const event = { id: 'qa-82-reward', type: 'cycle.completed', confirmed: true, cycleId: 'qa-82-cycle', varied: true, representations: ['groups', 'sum'] };
  assert.equal(rewards.process(event).granted.length, 1);
  assert.equal(rewards.process(event).granted.length, 0);
  assert.equal(createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().status, 'recovered');
});
