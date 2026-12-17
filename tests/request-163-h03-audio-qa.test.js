import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  EDITORIAL_AUDIO_ROOT,
  EDITORIAL_COUNT_PER_LOCALE,
  EDITORIAL_LOCALES,
  EDITORIAL_LOCALE_MANIFESTS,
  EDITORIAL_MANIFEST,
  EDITORIAL_TOTAL,
  EFFECT_AUDIO_FILES,
  buildPagesArtifact,
  classifyNetworkRequest,
  evaluateAudibleSample,
  evaluateFullAudioQaReport,
  evaluateLocaleAudioQaReport,
  validatePackageJsonScripts,
  validateServedEditorialManifests,
  validateUniqueAudioPackage
} from './request-163-h03-audio-qa-helpers.js';

const ROOT_DIR = process.cwd();

function makeValidSample(locale, category, audioId) {
  return {
    locale,
    category,
    audio_id: audioId,
    relativePath: `${locale}/${audioId}.mp3`,
    url: `http://127.0.0.1:4173/assets/audio/editorial/${locale}/${audioId}.mp3`,
    status: 200,
    decoded: true,
    readyState: 4,
    duration: 1.45,
    currentTime: 0.35,
    playedRanges: 1,
    playingEvent: true,
    endedEvent: false,
    playRejected: false,
    error: null,
    audible: true,
    isFixtureSubstitution: false
  };
}

function makeValidLocaleReport(locale) {
  return {
    locale,
    samples: {
      entry: makeValidSample(locale, 'entry', 'adv_warmup_01'),
      instruction: makeValidSample(locale, 'instruction', 'adv_groups_build_instruction'),
      feedback: makeValidSample(locale, 'feedback', 'adv_retry_01')
    },
    optionNarrationEvents: [],
    folaWavRequests: [],
    fixtureSubstitutions: []
  };
}

test('H03 paquete único: valida 1.923 MP3 (641 por locale), manifiestos y 4 WAV de efectos separados en artefacto construido', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `req163-h03-pkg-${process.pid}-`));
  try {
    const summary = buildPagesArtifact({ root: ROOT_DIR, output: tempDir });
    assert.equal(summary.editorialMp3, EDITORIAL_TOTAL);
    assert.deepEqual(summary.counts, {
      'es-419': EDITORIAL_COUNT_PER_LOCALE,
      'pt-BR': EDITORIAL_COUNT_PER_LOCALE,
      'en-US': EDITORIAL_COUNT_PER_LOCALE
    });
    assert.deepEqual(summary.effects, [...EFFECT_AUDIO_FILES]);

    const pkgResult = validateUniqueAudioPackage({ artifactRoot: tempDir });
    assert.equal(pkgResult.ok, true, pkgResult.diagnostics.join('; '));
    assert.equal(pkgResult.verdict, 'APTO');

    const rootManifest = JSON.parse(fs.readFileSync(path.join(tempDir, EDITORIAL_MANIFEST), 'utf8'));
    const localeManifests = Object.fromEntries(
      EDITORIAL_LOCALES.map((locale) => [
        locale,
        JSON.parse(fs.readFileSync(path.join(tempDir, EDITORIAL_LOCALE_MANIFESTS[locale]), 'utf8'))
      ])
    );
    const servedValidation = validateServedEditorialManifests({ rootManifest, localeManifests });
    assert.equal(servedValidation.ok, true, servedValidation.diagnostics.join('; '));
    assert.equal(servedValidation.total, 1923);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('H03 negativa: rechaza WAV histórico de Fola en Aventura, clip ausente y sustitución por fixture', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `req163-h03-neg-${process.pid}-`));
  try {
    buildPagesArtifact({ root: ROOT_DIR, output: tempDir });

    const folaRejection = validateUniqueAudioPackage({
      artifactRoot: tempDir,
      adventureRequests: ['assets/audio/fola/adv_warmup_01.wav']
    });
    assert.equal(folaRejection.ok, false);
    assert.equal(folaRejection.verdict, 'NO APTO');
    assert.match(folaRejection.diagnostics[0], /WAV histórico de Fola/i);

    const fixtureRejection = validateUniqueAudioPackage({
      artifactRoot: tempDir,
      allowFixtureSubstitution: true
    });
    assert.equal(fixtureRejection.ok, false);
    assert.equal(fixtureRejection.verdict, 'NO APTO');

    fs.rmSync(path.join(tempDir, EDITORIAL_AUDIO_ROOT, 'pt-BR', 'adv_warmup_01.mp3'));
    const missingMp3 = validateUniqueAudioPackage({ artifactRoot: tempDir });
    assert.equal(missingMp3.ok, false);
    assert.equal(missingMp3.verdict, 'NO APTO');
    assert.match(missingMp3.diagnostics[0], /MP3 ausente/i);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('H03 negativa: HTTP 200 sin decodificación o sin reproducción audible comprobable marca locale NO APTO', () => {
  const httpOnlyNotDecoded = makeValidSample('pt-BR', 'instruction', 'adv_groups_build_instruction');
  httpOnlyNotDecoded.decoded = false;
  const decodedCheck = evaluateAudibleSample(httpOnlyNotDecoded, {
    expectedLocale: 'pt-BR',
    expectedCategory: 'instruction'
  });
  assert.equal(decodedCheck.ok, false);
  assert.equal(decodedCheck.verdict, 'NO APTO');
  assert.match(decodedCheck.diagnostics[0], /sin decodificación/i);

  const httpOnlyNotAudible = makeValidSample('en-US', 'feedback', 'adv_retry_01');
  httpOnlyNotAudible.audible = false;
  httpOnlyNotAudible.playingEvent = false;
  httpOnlyNotAudible.endedEvent = false;
  httpOnlyNotAudible.currentTime = 0;
  httpOnlyNotAudible.playedRanges = 0;
  const audibleCheck = evaluateLocaleAudioQaReport({
    locale: 'en-US',
    samples: {
      entry: makeValidSample('en-US', 'entry', 'adv_warmup_01'),
      instruction: makeValidSample('en-US', 'instruction', 'adv_groups_build_instruction'),
      feedback: httpOnlyNotAudible
    },
    optionNarrationEvents: []
  });
  assert.equal(audibleCheck.ok, false);
  assert.equal(audibleCheck.verdict, 'NO APTO');
  assert.match(audibleCheck.diagnostics.join(' | '), /sin reproducción audible comprobable/i);
});

test('H03 negativa: detecta narración indebida en opciones de respuesta', () => {
  const localeReport = makeValidLocaleReport('es-419');
  localeReport.optionNarrationEvents = ['numero_6'];
  const evaluation = evaluateLocaleAudioQaReport(localeReport);
  assert.equal(evaluation.ok, false);
  assert.equal(evaluation.verdict, 'NO APTO');
  assert.match(evaluation.diagnostics[0], /narración indebida en opciones/i);
});

test('H03 positiva: evaluación completa en los 3 locales (es-419, pt-BR, en-US) resulta APTO', () => {
  const report = evaluateFullAudioQaReport({
    packageSummary: { ok: true, diagnostics: [] },
    externalRequests: [],
    locales: {
      'es-419': makeValidLocaleReport('es-419'),
      'pt-BR': makeValidLocaleReport('pt-BR'),
      'en-US': makeValidLocaleReport('en-US')
    },
    audioIdsByLocale: {
      'es-419': new Set(['adv_warmup_01', 'adv_groups_build_instruction', 'adv_retry_01']),
      'pt-BR': new Set(['adv_warmup_01', 'adv_groups_build_instruction', 'adv_retry_01']),
      'en-US': new Set(['adv_warmup_01', 'adv_groups_build_instruction', 'adv_retry_01'])
    }
  });
  assert.equal(report.ok, true, report.diagnostics.join('; '));
  assert.equal(report.verdict, 'APTO');
  assert.equal(report.locales['es-419'].verdict, 'APTO');
  assert.equal(report.locales['pt-BR'].verdict, 'APTO');
  assert.equal(report.locales['en-US'].verdict, 'APTO');
});

test('H03 aislamiento de red: bloquea staging LAN en local, localhost en staging, GitHub Pages y api.pilopia.com', () => {
  const localStaging = classifyNetworkRequest('http://192.168.0.194:8101/index.html', {
    mode: 'local',
    baseUrl: 'http://127.0.0.1:4173'
  });
  assert.equal(localStaging.allowed, false);
  assert.equal(localStaging.forbidden, true);

  const stagingLocalhost = classifyNetworkRequest('http://127.0.0.1:4173/assets/audio/editorial/manifest.json', {
    mode: 'staging',
    baseUrl: 'http://192.168.0.194:8101'
  });
  assert.equal(stagingLocalhost.allowed, false);
  assert.equal(stagingLocalhost.forbidden, true);

  const prodApi = classifyNetworkRequest('https://api.pilopia.com/api/v1/auth/guest', {
    mode: 'local',
    baseUrl: 'http://127.0.0.1:4173'
  });
  assert.equal(prodApi.allowed, false);
  assert.equal(prodApi.forbidden, true);

  const pages = classifyNetworkRequest('https://pilopia.com/multiplo/index.html', {
    mode: 'staging',
    baseUrl: 'http://192.168.0.194:8101'
  });
  assert.equal(pages.allowed, false);
  assert.equal(pages.forbidden, true);
});

test('H03 contrato package.json: rechaza scripts incompletos y valida contrato completo', () => {
  const incomplete = validatePackageJsonScripts({ scripts: { 'test:unit': 'node --test' } });
  assert.equal(incomplete.ok, false);
  assert.ok(incomplete.diagnostics.length >= 3);

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const valid = validatePackageJsonScripts(pkg);
  assert.equal(valid.ok, true, valid.diagnostics.join('; '));
});
