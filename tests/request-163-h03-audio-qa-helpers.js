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
  validateStaticAudioArtifact
} from '../scripts/static-audio-artifact-packaging.mjs';
import { STAGING_API_ORIGIN, classifyNetworkRequest } from './request-162-h02-helpers.js';

export {
  EDITORIAL_AUDIO_ROOT,
  EDITORIAL_COUNT_PER_LOCALE,
  EDITORIAL_LOCALES,
  EDITORIAL_LOCALE_MANIFESTS,
  EDITORIAL_MANIFEST,
  EDITORIAL_TOTAL,
  EFFECT_AUDIO_FILES,
  STAGING_API_ORIGIN,
  buildPagesArtifact,
  classifyNetworkRequest,
  validateStaticAudioArtifact
};

export const REQUIRED_SAMPLE_CATEGORIES = Object.freeze(['entry', 'instruction', 'feedback']);
export const FOLA_WAV_PATTERN = /(?:^|\/)assets\/audio\/fola\/.*\.wav$/i;
export const NUMBER_NARRATION_PATTERN = /(?:^|\/|_)numero_[a-z0-9_-]+(?:\.mp3|\.wav)?/i;

function isSafeRelativePath(relativePath) {
  return typeof relativePath === 'string'
    && relativePath.length > 0
    && !path.isAbsolute(relativePath)
    && !relativePath.includes('\\')
    && !relativePath.split('/').includes('..');
}

export function validateServedEditorialManifests({
  rootManifest,
  localeManifests = {},
  adventureRequests = [],
  allowFixtureSubstitution = false
} = {}) {
  const diagnostics = [];
  if (allowFixtureSubstitution) {
    diagnostics.push('NO APTO: sustitución por fixture no autorizada en el gate de paquete único.');
  }
  for (const url of adventureRequests) {
    if (FOLA_WAV_PATTERN.test(String(url || ''))) {
      diagnostics.push(`NO APTO: referencia a WAV histórico de Fola en Aventura (${url}).`);
    }
  }
  if (!rootManifest || rootManifest.certified !== true || !Array.isArray(rootManifest.entries)) {
    diagnostics.push('NO APTO: manifiesto editorial raíz ausente, no certificado o sin entries.');
    return { ok: false, verdict: 'NO APTO', diagnostics, counts: {}, audioIdsByLocale: {} };
  }

  const seenKeys = new Set();
  const seenFiles = new Set();
  const counts = Object.fromEntries(EDITORIAL_LOCALES.map((locale) => [locale, 0]));
  const audioIdsByLocale = Object.fromEntries(EDITORIAL_LOCALES.map((locale) => [locale, new Set()]));

  for (const entry of rootManifest.entries) {
    const locale = entry?.locale;
    const audioId = entry?.audio_id;
    const relativePath = entry?.relative_path ?? entry?.filename;
    if (!EDITORIAL_LOCALES.includes(locale)) {
      diagnostics.push(`NO APTO: locale no autorizado en manifiesto (${locale}).`);
      continue;
    }
    if (!audioId || typeof audioId !== 'string') {
      diagnostics.push(`NO APTO: audio_id faltante en locale ${locale}.`);
      continue;
    }
    if (!isSafeRelativePath(relativePath) || relativePath !== `${locale}/${audioId}.mp3`) {
      diagnostics.push(`NO APTO: ruta relativa inválida para ${locale}/${audioId}: ${relativePath}.`);
      continue;
    }
    if (entry?.format !== 'mp3') {
      diagnostics.push(`NO APTO: formato inválido (${entry?.format}) para ${locale}/${audioId}.`);
      continue;
    }
    const key = `${locale}:${audioId}`;
    if (seenKeys.has(key)) {
      diagnostics.push(`NO APTO: audio_id duplicado (${key}).`);
      continue;
    }
    seenKeys.add(key);
    const fileKey = `${locale}:${relativePath}`;
    if (seenFiles.has(fileKey)) {
      diagnostics.push(`NO APTO: ruta duplicada (${fileKey}).`);
      continue;
    }
    seenFiles.add(fileKey);
    counts[locale] += 1;
    audioIdsByLocale[locale].add(audioId);
  }

  if (rootManifest.entries.length !== EDITORIAL_TOTAL) {
    diagnostics.push(`NO APTO: se requieren ${EDITORIAL_TOTAL} MP3 editoriales, hay ${rootManifest.entries.length}.`);
  }
  for (const locale of EDITORIAL_LOCALES) {
    if (counts[locale] !== EDITORIAL_COUNT_PER_LOCALE) {
      diagnostics.push(`NO APTO: locale ${locale} requiere ${EDITORIAL_COUNT_PER_LOCALE} MP3, hay ${counts[locale]}.`);
    }
    const locManifest = localeManifests[locale];
    if (!locManifest || locManifest.certified !== true || !Array.isArray(locManifest.entries)) {
      diagnostics.push(`NO APTO: falta manifiesto certificado por locale para ${locale}.`);
      continue;
    }
    const expectedEntries = rootManifest.entries.filter((entry) => entry.locale === locale);
    if (JSON.stringify(locManifest.entries) !== JSON.stringify(expectedEntries)) {
      diagnostics.push(`NO APTO: manifiesto por locale ${locale} no concuerda con el manifiesto raíz.`);
    }
  }

  return {
    ok: diagnostics.length === 0,
    verdict: diagnostics.length === 0 ? 'APTO' : 'NO APTO',
    diagnostics,
    total: rootManifest.entries.length,
    counts,
    effects: [...EFFECT_AUDIO_FILES],
    audioIdsByLocale
  };
}

export function validateUniqueAudioPackage({
  artifactRoot,
  manifestPath = EDITORIAL_MANIFEST,
  adventureRequests = [],
  allowFixtureSubstitution = false
} = {}) {
  const diagnostics = [];
  if (allowFixtureSubstitution) {
    diagnostics.push('NO APTO: sustitución por fixture no autorizada en el paquete único.');
  }
  for (const url of adventureRequests) {
    if (FOLA_WAV_PATTERN.test(String(url || ''))) {
      diagnostics.push(`NO APTO: WAV histórico de Fola detectado en Aventura (${url}).`);
    }
  }
  if (diagnostics.length > 0) {
    return { ok: false, verdict: 'NO APTO', diagnostics, effects: [...EFFECT_AUDIO_FILES] };
  }
  try {
    const summary = validateStaticAudioArtifact({ artifactRoot, manifestPath });
    if (summary.editorialMp3 !== EDITORIAL_TOTAL) {
      diagnostics.push(`NO APTO: se esperaban ${EDITORIAL_TOTAL} MP3, encontrados ${summary.editorialMp3}.`);
    }
    for (const locale of EDITORIAL_LOCALES) {
      if (summary.counts?.[locale] !== EDITORIAL_COUNT_PER_LOCALE) {
        diagnostics.push(`NO APTO: locale ${locale} tiene ${summary.counts?.[locale] ?? 0} MP3 (esperados ${EDITORIAL_COUNT_PER_LOCALE}).`);
      }
    }
    return {
      ok: diagnostics.length === 0,
      verdict: diagnostics.length === 0 ? 'APTO' : 'NO APTO',
      diagnostics,
      ...summary
    };
  } catch (error) {
    return {
      ok: false,
      verdict: 'NO APTO',
      diagnostics: [`NO APTO: ${error.message}`],
      effects: [...EFFECT_AUDIO_FILES]
    };
  }
}

export function evaluateAudibleSample(sample, {
  expectedLocale,
  expectedCategory,
  validAudioIds = null
} = {}) {
  const diagnostics = [];
  if (!sample || typeof sample !== 'object') {
    return {
      ok: false,
      verdict: 'NO APTO',
      diagnostics: [`NO APTO: muestra ausente para ${expectedLocale}/${expectedCategory}.`]
    };
  }
  if (sample.isFixtureSubstitution) {
    diagnostics.push(`NO APTO: sustitución por fixture detectada en ${expectedLocale}/${expectedCategory}.`);
  }
  const source = String(sample.relativePath || sample.url || '');
  if (FOLA_WAV_PATTERN.test(source) || /\.wav(?:$|\?)/i.test(source)) {
    diagnostics.push(`NO APTO: uso de WAV histórico o no editorial en ${expectedLocale}/${expectedCategory}: ${source}.`);
  }
  if (sample.locale && expectedLocale && sample.locale !== expectedLocale) {
    diagnostics.push(`NO APTO: locale inesperado ${sample.locale} (esperado ${expectedLocale}) en ${expectedCategory}.`);
  }
  if (sample.status !== 200) {
    diagnostics.push(`NO APTO: respuesta HTTP ${sample.status ?? 'ausente'} en ${expectedLocale}/${expectedCategory} (${source || 'sin-ruta'}).`);
  }
  if (!sample.audio_id || (validAudioIds instanceof Set && !validAudioIds.has(sample.audio_id))) {
    diagnostics.push(`NO APTO: audio_id inválido o ausente en manifiesto (${sample.audio_id ?? 'null'}) para ${expectedLocale}/${expectedCategory}.`);
  }
  if (sample.decoded !== true) {
    diagnostics.push(`NO APTO: solicitud sin decodificación MP3 comprobable en ${expectedLocale}/${expectedCategory} (${sample.audio_id || source}).`);
  }
  if (!Number.isFinite(sample.readyState) || sample.readyState < 2 || !Number.isFinite(sample.duration) || sample.duration <= 0) {
    diagnostics.push(`NO APTO: elemento de audio sin datos reproducibles (readyState=${sample.readyState}, duration=${sample.duration}) en ${expectedLocale}/${expectedCategory}.`);
  }
  const hasPlaybackProgress = Boolean(
    sample.playingEvent
    || sample.endedEvent
    || (Number.isFinite(sample.currentTime) && sample.currentTime > 0)
    || (Number.isFinite(sample.playedRanges) && sample.playedRanges > 0)
  );
  if (sample.audible !== true || sample.playRejected || sample.error || !hasPlaybackProgress) {
    diagnostics.push(`NO APTO: solicitud HTTP 200 sin reproducción audible comprobable en ${expectedLocale}/${expectedCategory} (${sample.audio_id || source}).`);
  }

  return {
    ok: diagnostics.length === 0,
    verdict: diagnostics.length === 0 ? 'APTO' : 'NO APTO',
    diagnostics
  };
}

export function evaluateLocaleAudioQaReport(localeReport, { validAudioIds = null } = {}) {
  const diagnostics = [];
  const locale = localeReport?.locale || 'desconocido';
  if (!EDITORIAL_LOCALES.includes(locale)) {
    diagnostics.push(`NO APTO: locale no autorizado (${locale}).`);
  }
  if (Array.isArray(localeReport?.folaWavRequests) && localeReport.folaWavRequests.length > 0) {
    diagnostics.push(`NO APTO: WAV histórico Fola solicitado en Aventura (${locale}): ${localeReport.folaWavRequests.join(', ')}.`);
  }
  if (Array.isArray(localeReport?.fixtureSubstitutions) && localeReport.fixtureSubstitutions.length > 0) {
    diagnostics.push(`NO APTO: sustitución por fixture en ${locale}: ${localeReport.fixtureSubstitutions.join(', ')}.`);
  }
  if (Array.isArray(localeReport?.optionNarrationEvents) && localeReport.optionNarrationEvents.length > 0) {
    diagnostics.push(`NO APTO: narración indebida en opciones de respuesta (${locale}): ${localeReport.optionNarrationEvents.join(', ')}.`);
  }

  const samples = localeReport?.samples || {};
  const sampleResults = {};
  for (const category of REQUIRED_SAMPLE_CATEGORIES) {
    const res = evaluateAudibleSample(samples[category], {
      expectedLocale: locale,
      expectedCategory: category,
      validAudioIds
    });
    sampleResults[category] = res;
    diagnostics.push(...res.diagnostics);
  }

  return {
    ok: diagnostics.length === 0,
    verdict: diagnostics.length === 0 ? 'APTO' : 'NO APTO',
    locale,
    diagnostics,
    samples: sampleResults
  };
}

export function evaluateFullAudioQaReport(report = {}) {
  const diagnostics = [];
  if (!report.packageSummary?.ok) {
    diagnostics.push(...(report.packageSummary?.diagnostics || ['NO APTO: paquete único inválido.']));
  }
  if (Array.isArray(report.externalRequests) && report.externalRequests.length > 0) {
    diagnostics.push(`NO APTO: tráfico externo detectado: ${report.externalRequests.join(', ')}.`);
  }
  const localeResults = {};
  for (const locale of EDITORIAL_LOCALES) {
    const locReport = report.locales?.[locale];
    const validIds = report.audioIdsByLocale?.[locale] || null;
    const res = evaluateLocaleAudioQaReport(locReport || { locale, samples: {} }, { validAudioIds: validIds });
    localeResults[locale] = res;
    diagnostics.push(...res.diagnostics);
  }
  return {
    ok: diagnostics.length === 0,
    verdict: diagnostics.length === 0 ? 'APTO' : 'NO APTO',
    diagnostics,
    locales: localeResults
  };
}

export function validatePackageJsonScripts(packageJson) {
  const scripts = packageJson?.scripts || {};
  const diagnostics = [];
  if (scripts['test:req163:unit'] !== 'node --test tests/request-163-h03-audio-qa.test.js') {
    diagnostics.push('script test:req163:unit ausente o distinto del contrato.');
  }
  if (scripts['test:req163:e2e'] !== 'env -u MULTIPLO_STAGING_URL node --test --test-concurrency=1 tests/request-163-h03-audio-qa-e2e.test.js') {
    diagnostics.push('script test:req163:e2e debe limpiar MULTIPLO_STAGING_URL y ejecutar tests/request-163-h03-audio-qa-e2e.test.js.');
  }
  if (scripts['test:req163:e2e:staging'] !== 'MULTIPLO_STAGING_URL=${MULTIPLO_STAGING_URL:?set MULTIPLO_STAGING_URL in CI} node --test --test-concurrency=1 tests/request-163-h03-audio-qa-e2e.test.js') {
    diagnostics.push('script test:req163:e2e:staging debe requerir MULTIPLO_STAGING_URL.');
  }
  if (!String(scripts['test:unit'] || '').includes('tests/request-163-h03-audio-qa.test.js')) {
    diagnostics.push('test:unit debe incluir tests/request-163-h03-audio-qa.test.js.');
  }
  if (!String(scripts['test:e2e'] || '').includes('tests/request-163-h03-audio-qa-e2e.test.js')) {
    diagnostics.push('test:e2e debe incluir tests/request-163-h03-audio-qa-e2e.test.js.');
  }
  if (!String(scripts['test:e2e:staging'] || '').includes('tests/request-163-h03-audio-qa-e2e.test.js')) {
    diagnostics.push('test:e2e:staging debe incluir tests/request-163-h03-audio-qa-e2e.test.js.');
  }
  return {
    ok: diagnostics.length === 0,
    diagnostics
  };
}
