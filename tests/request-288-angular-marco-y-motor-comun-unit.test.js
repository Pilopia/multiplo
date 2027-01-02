import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RoundEngine, ROUND_PHASES } from '../frontend/src/app/round-engine.js';
import { createPigOperation, PILOT_ASSETS, PILOT_REFERENCE_SHA } from '../frontend/src/app/pig-operation.js';
import { OptionalAudio } from '../frontend/src/app/audio-service.js';

test('motor común y operación separan señales, evaluación y presentación', () => {
  const op = createPigOperation(); const engine = new RoundEngine(op); const phases = [];
  engine.subscribe((snapshot) => phases.push(snapshot.phase));
  assert.deepEqual(ROUND_PHASES, ['instruction', 'repeat', 'interaction', 'correction', 'explanation', 'count', 'question', 'feedback']);
  assert.equal(engine.operation.id, 'apple-pig-1x4');
  assert.equal(engine.signal({ type: 'edit', patch: { apples: 4 } }), undefined);
  assert.equal(engine.snapshot.state.apples, 4); assert.equal(engine.snapshot.continueEnabled, true);
  assert.deepEqual(phases.slice(0, 2), ['instruction', 'instruction']);
});

test('motor no permite saltar pregunta y conserva error en la ronda', async () => {
  const engine = new RoundEngine(createPigOperation());
  for (let i = 0; i < 6; i += 1) await engine.advance();
  assert.equal(engine.phase, 'question');
  engine.signal({ type: 'incorrect' }); assert.equal(engine.phase, 'question'); assert.equal(engine.continueEnabled, false);
  assert.equal(await engine.advance(), false); engine.signal({ type: 'correct' }); assert.equal(engine.continueEnabled, true);
});

test('marco conserva continuar y volver como acciones comunes con foco', () => {
  const html = fs.readFileSync(path.join('frontend/src/app/frame.js'), 'utf8');
  assert.match(html, /data-action="back"/); assert.match(html, /data-action="continue"/); assert.match(html, /tabindex="0"/); assert.match(html, /continue-row/);
});

test('scroll distingue none y content y limita el overflow al panel central', () => {
  const css = fs.readFileSync(path.join('frontend/src/app/styles.css'), 'utf8');
  assert.match(css, /\[data-scroll-mode="none"\] \.pilot-content \{ overflow: hidden; \}/);
  assert.match(css, /\.pilot-content \{[^}]*overflow: hidden auto/); assert.match(css, /\.scroll-hint/);
  assert.match(fs.readFileSync(path.join('frontend/src/app/frame.js'), 'utf8'), /data-content-panel/);
});

test('assets y referencia SHA se limitan a 1 × 4 sin audio nuevo', () => {
  assert.equal(PILOT_REFERENCE_SHA, '8fcb76a5d64350c2e5e9919228a4e19bd8b27cf7');
  assert.deepEqual(PILOT_ASSETS, { apple: '/assets/objects/manzana.svg', pig: '/assets/objects/pig.svg', sceneAudio: '/assets/audio/cerdo.wav', correct: '/assets/audio/acierto.wav', retry: '/assets/audio/intento.wav', celebration: '/assets/audio/celebracion.wav' });
  assert.equal(createPigOperation().id, 'apple-pig-1x4'); assert.equal(createPigOperation().scrollMode, 'content');
});

test('cerdo, conteo y corrección usan el motor común', () => {
  const op = createPigOperation('pt'); assert.match(op.textFor('instruction'), /porco/); assert.match(op.textFor('count'), /um|contar/);
  const engine = new RoundEngine(op); engine.signal({ type: 'edit', patch: { apples: 2 } }); engine.signal({ type: 'incorrect' }); assert.equal(engine.snapshot.state.status, 'error');
  engine.signal({ type: 'edit', patch: { apples: 4 } }); engine.signal({ type: 'correct' }); assert.equal(engine.snapshot.continueEnabled, true);
});

test('audio opcional cancela y cae a texto sin bloquear', () => {
  const audio = new OptionalAudio({ enabled: true, AudioCtor: class { play() { return Promise.reject(new Error('blocked')); } pause() {} } });
  assert.equal(audio.play('/missing.wav', 'texto').fallbackText, 'texto'); audio.cancel();
  const muted = new OptionalAudio({ enabled: false, AudioCtor: null }); assert.deepEqual(muted.play('/anything', 'respaldo'), { played: false, fallbackText: 'respaldo' });
});

test('acceso local, datos sintéticos y README no ofrecen destinos falsos', () => {
  const readme = fs.readFileSync('README.md', 'utf8'); const app = fs.readFileSync('frontend/src/app/app.js', 'utf8');
  assert.match(readme, /127\.0\.0\.1:4200/); assert.match(readme, /datos sintéticos/); assert.match(readme, /#289/); assert.match(readme, /8fcb76a5d64350c2e5e9919228a4e19bd8b27cf7/);
  assert.doesNotMatch(app, /password|client_secret|api\.pilopia\.com|4 × 1/); assert.doesNotMatch(readme, /Staging LAN.*(https?:\/\/|credencial)/i);
});
