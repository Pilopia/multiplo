import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ADVENTURE_AUDIO_TRIGGERS,
  AUTHORIZED_EDITORIAL_LOCALES,
  buildAdventureAudioCatalog,
  resolveActivityInstructionAudioId,
  resolveActivitySupportAudioId,
  resolveAdventureAudioTrigger,
  resolveEditorialManifestEntry,
  validateAdventureAudioRegistryAgainstManifest
} from '../js/adventure-audio.js';
import { AUDIO_ASSETS, GUIDE_STATES, StarGuideCoordinator } from '../js/star-guide.js';

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, 'assets/audio/editorial/manifest.json');
const REAL_MANIFEST = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

function createFakeAudioFactory(played = [], options = {}) {
  return (src) => {
    const audio = {
      src,
      currentTime: 0,
      paused: false,
      onplay: null,
      onended: null,
      onerror: null,
      play() {
        played.push(src);
        if (options.rejectPlay) {
          return Promise.reject(new Error('autoplay-blocked'));
        }
        queueMicrotask(() => {
          this.onplay?.();
          if (options.triggerError) {
            this.onerror?.(new Error('corrupt-mp3'));
          } else if (!options.keepPlaying) {
            this.onended?.();
          }
        });
        return Promise.resolve();
      },
      pause() {
        this.paused = true;
      }
    };
    return audio;
  };
}

test('Request #158 E03 negativa: Aventura no usa assets/audio/fola/*.wav y sí usa el manifiesto editorial', () => {
  const played = [];
  const guide = new StarGuideCoordinator({
    storage: null,
    editorialManifest: REAL_MANIFEST,
    localeProvider: () => 'es-419',
    audioFactory: createFakeAudioFactory(played)
  });
  guide.setSoundEnabled(true);
  guide.notifyUserGesture();

  const events = [
    'phase:warming',
    'phase:practice',
    'phase:closing',
    'activity:multiplicacion-template-3',
    'feedback:success',
    'feedback:retry',
    'hint:activity',
    'challenge:offer',
    'challenge:help',
    'challenge:skip',
    'challenge:complete'
  ];

  for (const event of events) {
    guide.speakInstruction(`Texto ${event}`, { event, editorialOnly: true });
  }

  assert.equal(played.length, events.length);
  for (const src of played) {
    assert.equal(src.includes('assets/audio/fola/'), false, `No debe usar WAV histórico: ${src}`);
    assert.equal(src.endsWith('.wav'), false, `No debe usar WAV para narración de Aventura: ${src}`);
    assert.match(src, /^assets\/audio\/editorial\/es-419\/[a-z0-9_]+\.mp3$/);
  }

  const appSource = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  assert.equal(appSource.includes("event: 'aventura'"), false);
  assert.match(appSource, /editorialOnly:\s*true/);
});

test('Request #158 E03 contrato: todos los audio_id registrados existen en manifest.json y en disco para es-419, pt-BR y en-US', () => {
  const validation = validateAdventureAudioRegistryAgainstManifest(REAL_MANIFEST, AUTHORIZED_EDITORIAL_LOCALES);
  assert.equal(validation.valid, true, JSON.stringify(validation.errors));
  assert.equal(validation.checked, ADVENTURE_AUDIO_TRIGGERS.length * 3);

  const catalog = buildAdventureAudioCatalog(AUTHORIZED_EDITORIAL_LOCALES);
  for (const row of catalog) {
    const filePath = path.join(ROOT, row.staticPath);
    assert.equal(fs.existsSync(filePath), true, `Falta archivo MP3 en disco: ${row.staticPath}`);
  }
});

test('Request #158 E03 positiva: resuelve y reproduce fases, instrucciones, retroalimentación y retos en los 3 locales', () => {
  for (const locale of AUTHORIZED_EDITORIAL_LOCALES) {
    const played = [];
    let currentLocale = locale;
    const guide = new StarGuideCoordinator({
      storage: null,
      editorialManifest: REAL_MANIFEST,
      localeProvider: () => currentLocale,
      audioFactory: createFakeAudioFactory(played)
    });
    guide.setSoundEnabled(true);
    guide.notifyUserGesture();

    const sampleActivity = { family: 'agrupaciones', templateId: 'agrupaciones-template-1', payload: {} };
    const sequence = [
      { event: 'phase:warming', expectedId: 'adv_warmup_01' },
      { event: 'phase:practice', expectedId: 'adv_training_01' },
      { event: 'activity:agrupaciones-template-1', activity: sampleActivity, expectedId: 'adv_groups_build_instruction' },
      { event: 'feedback:success', expectedId: 'adv_success_01' },
      { event: 'feedback:retry', expectedId: 'adv_retry_01' },
      { event: 'hint:activity', activity: sampleActivity, expectedId: 'adv_groups_build_hint1' },
      { event: 'challenge:offer', expectedId: 'adv_challenge_01' },
      { event: 'challenge:help', expectedId: 'adv_challenge_02' },
      { event: 'challenge:skip', expectedId: 'adv_challenge_03' },
      { event: 'challenge:complete', expectedId: 'adv_challenge_04' },
      { event: 'phase:closing', expectedId: 'adv_cooldown_01' }
    ];

    for (const step of sequence) {
      const trigger = resolveAdventureAudioTrigger(step.event, {
        locale,
        activity: step.activity || null,
        manifest: REAL_MANIFEST
      });
      assert.equal(trigger?.audio_id, step.expectedId);
      assert.equal(trigger?.staticPath, `assets/audio/editorial/${locale}/${step.expectedId}.mp3`);
      guide.speakInstruction(trigger.text || step.event, {
        event: step.event,
        activity: step.activity || null,
        editorialOnly: true
      });
    }

    assert.deepEqual(
      played,
      sequence.map((step) => `assets/audio/editorial/${locale}/${step.expectedId}.mp3`)
    );
  }
});

test('Request #158 E03 aislamiento y ausencia: no sustituye de locale ni usa Fola WAV si falta el MP3', () => {
  const partialManifest = {
    entries: REAL_MANIFEST.entries.filter((entry) => !(entry.locale === 'pt-BR' && entry.audio_id === 'adv_warmup_01'))
  };

  assert.equal(
    resolveEditorialManifestEntry(partialManifest, { audioId: 'adv_warmup_01', locale: 'pt-BR' }),
    null
  );
  assert.ok(
    resolveEditorialManifestEntry(partialManifest, { audioId: 'adv_warmup_01', locale: 'es-419' })
  );

  const played = [];
  const statuses = [];
  const instructions = [];
  let completedResult = null;
  const guide = new StarGuideCoordinator({
    storage: null,
    editorialManifest: partialManifest,
    localeProvider: () => 'pt-BR',
    audioFactory: createFakeAudioFactory(played),
    onInstructionChange: (text) => instructions.push(text),
    onAudioStatusChange: (status) => statuses.push(status)
  });
  guide.setSoundEnabled(true);
  guide.notifyUserGesture();

  const res = guide.speakInstruction('Texto equivalente em português', {
    event: 'phase:warming',
    editorialOnly: true,
    onComplete: (result) => { completedResult = result; }
  });

  assert.equal(res, null);
  assert.deepEqual(played, []);
  assert.equal(completedResult, 'resource-missing');
  assert.equal(guide.getLastInstruction(), 'Texto equivalente em português');
  assert.deepEqual(instructions, ['Texto equivalente em português']);
  assert.equal(statuses.length, 1);
  assert.equal(statuses[0].code, 'resource-missing');
  assert.equal(statuses[0].locale, 'pt-BR');
  assert.equal(statuses[0].audio_id, 'adv_warmup_01');
});

test('Request #158 E03 cancelación: cambio de idioma cancela reproducción activa y resolución pendiente del manifiesto', async () => {
  const played = [];
  const createdAudios = [];
  let resolveManifest;
  const pendingManifestPromise = new Promise((resolve) => { resolveManifest = resolve; });

  let locale = 'es-419';
  const guide = new StarGuideCoordinator({
    storage: null,
    editorialManifestLoader: () => pendingManifestPromise,
    localeProvider: () => locale,
    audioFactory: (src) => {
      const audio = createFakeAudioFactory(played, { keepPlaying: true })(src);
      createdAudios.push(audio);
      return audio;
    }
  });
  guide.setSoundEnabled(true);
  guide.notifyUserGesture();

  // 1. Mientras el manifiesto está cargando, cambia el idioma -> la resolución pendiente debe quedar cancelada.
  const pendingSpeak = guide.speakInstruction('Calentamiento', { event: 'phase:warming', editorialOnly: true });
  locale = 'en-US';
  guide.cancelSpeech();
  resolveManifest(REAL_MANIFEST);
  await pendingSpeak;
  assert.deepEqual(played, [], 'No debe reproducir el clip del locale anterior tras cancelar');

  // 2. Reproduciendo en en-US, cambia a pt-BR -> debe pausar el audio en curso y volver a estado NORMAL.
  guide.speakInstruction('Warm up', { event: 'phase:warming', editorialOnly: true });
  assert.equal(played.length, 1);
  assert.equal(played[0], 'assets/audio/editorial/en-US/adv_warmup_01.mp3');
  assert.equal(createdAudios[0].paused, false);

  locale = 'pt-BR';
  guide.cancelSpeech();
  assert.equal(createdAudios[0].paused, true);
  assert.equal(createdAudios[0].currentTime, 0);
  assert.equal(guide.getState(), GUIDE_STATES.NORMAL);
});

test('Request #158 E03 integración/DOM y efectos WAV: opciones numéricas sin audio y efectos separados', () => {
  const appSource = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  assert.equal(appSource.includes("event: 'numero'"), false, 'Las opciones numéricas no deben tener narración');
  assert.equal(resolveActivityInstructionAudioId({ family: 'multiplicacion', templateId: 'multiplicacion-template-3', payload: {} }), 'adv_multiply_solve_instruction');
  assert.equal(resolveActivitySupportAudioId({ family: 'patrones', templateId: 'patrones-template-2', payload: { variant: 'recognize-rule' } }, 'hint'), 'adv_patterns_rule_hint1');
  assert.equal(AUDIO_ASSETS.acierto, 'assets/audio/acierto.wav');
  assert.equal(AUDIO_ASSETS.intento, 'assets/audio/intento.wav');
  assert.equal(AUDIO_ASSETS.celebracion, 'assets/audio/celebracion.wav');
  assert.equal(AUDIO_ASSETS.clic, 'assets/audio/clic.wav');
});
