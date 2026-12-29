/**
 * Registro y resolución local de narración editorial de Aventura (Req #158 E03).
 * Asocia cada evento de Aventura con su disparador UI, audio_id canónico,
 * locale efectivo y ruta estática relativa dentro de assets/audio/editorial/.
 * No accede a Google Drive, servicios externos ni a los WAV históricos de Fola.
 */

import { worldAudioPackFor, worldAudioRoot } from './world-audio-packs.js';

export const EDITORIAL_BASE_PATH = 'assets/audio/editorial';
export const APPLE_WORLD_AUDIO_ROOT = 'assets/audio/mundo-manzana';
export const EDITORIAL_MANIFEST_PATH = `${EDITORIAL_BASE_PATH}/manifest.json`;
export const AUTHORIZED_EDITORIAL_LOCALES = Object.freeze(['es-419', 'pt-BR', 'en-US']);

const TEMPLATE_ACTIVITY_AUDIO = Object.freeze({
  'agrupaciones-template-1': Object.freeze({
    instruction: 'adv_groups_build_instruction',
    hint: 'adv_groups_build_hint1',
    check: 'adv_groups_build_check'
  }),
  'agrupaciones-template-2': Object.freeze({
    instruction: 'adv_groups_array_instruction',
    hint: 'adv_groups_array_hint1',
    check: 'adv_groups_array_check'
  }),
  'agrupaciones-template-3': Object.freeze({
    instruction: 'adv_groups_redistribute_instruction',
    hint: 'adv_groups_redistribute_hint1',
    check: 'adv_groups_redistribute_check'
  }),
  'sumas-repetidas-template-1': Object.freeze({
    instruction: 'adv_sum_build_instruction',
    hint: 'adv_sum_build_hint1',
    check: 'adv_sum_build_check'
  }),
  'sumas-repetidas-template-2': Object.freeze({
    instruction: 'adv_sum_missing_instruction',
    hint: 'adv_sum_missing_hint1',
    check: 'adv_sum_missing_check'
  }),
  'sumas-repetidas-template-3': Object.freeze({
    instruction: 'adv_sum_match_instruction',
    hint: 'adv_sum_match_hint1',
    check: 'adv_sum_match_check'
  }),
  'series-conteo-template-1': Object.freeze({
    instruction: 'adv_series_ascending_instruction',
    hint: 'adv_series_ascending_hint1',
    check: 'adv_series_ascending_check'
  }),
  'series-conteo-template-2': Object.freeze({
    instruction: 'adv_series_gap_instruction',
    hint: 'adv_series_gap_hint1',
    check: 'adv_series_gap_check'
  }),
  'series-conteo-template-3': Object.freeze({
    instruction: 'adv_series_descending_instruction',
    hint: 'adv_series_descending_hint1',
    check: 'adv_series_descending_check'
  }),
  'patrones-template-1': Object.freeze({
    instruction: 'adv_patterns_continue_instruction',
    hint: 'adv_patterns_continue_hint1',
    check: 'adv_patterns_continue_check'
  }),
  'patrones-template-2': Object.freeze({
    instruction: 'adv_patterns_rule_instruction',
    hint: 'adv_patterns_rule_hint1',
    check: 'adv_patterns_rule_check'
  }),
  'patrones-template-3': Object.freeze({
    instruction: 'adv_patterns_gap_instruction',
    hint: 'adv_patterns_gap_hint1',
    check: 'adv_patterns_gap_check'
  }),
  'multiplicacion-template-1': Object.freeze({
    instruction: 'adv_multiply_match_instruction',
    hint: 'adv_multiply_match_hint1',
    check: 'adv_multiply_match_check'
  }),
  'multiplicacion-template-2': Object.freeze({
    instruction: 'adv_multiply_operation_instruction',
    hint: 'adv_multiply_operation_hint1',
    check: 'adv_multiply_operation_check'
  }),
  'multiplicacion-template-3': Object.freeze({
    instruction: 'adv_multiply_solve_instruction',
    hint: 'adv_multiply_solve_hint1',
    check: 'adv_multiply_solve_check'
  }),
  'memoria-asociacion-template-1': Object.freeze({
    instruction: 'adv_memory_group_sum_instruction',
    hint: 'adv_memory_group_sum_hint1',
    check: 'adv_memory_group_sum_check'
  }),
  'memoria-asociacion-template-2': Object.freeze({
    instruction: 'adv_memory_sum_product_instruction',
    hint: 'adv_memory_sum_product_hint1',
    check: 'adv_memory_sum_product_check'
  }),
  'memoria-asociacion-template-3': Object.freeze({
    instruction: 'adv_memory_operation_product_instruction',
    hint: 'adv_memory_operation_product_hint1',
    check: 'adv_memory_operation_product_check'
  }),
  'tabla-1-scene-v1': Object.freeze({
    instruction: 'adv_groups_build_instruction',
    hint: 'adv_groups_build_hint1',
    check: 'adv_groups_build_check'
  }),
  'tabla-1-commute-v1': Object.freeze({
    instruction: 'adv_groups_build_instruction',
    hint: 'adv_groups_build_hint1',
    check: 'adv_groups_build_check'
  }),
  'tabla-1-object-action-v1': Object.freeze({
    instruction: 'adv_groups_build_instruction',
    hint: 'adv_groups_build_hint1',
    check: 'adv_groups_build_check'
  })
});

const FAMILY_DEFAULT_AUDIO = Object.freeze({
  agrupaciones: TEMPLATE_ACTIVITY_AUDIO['agrupaciones-template-1'],
  'sumas-repetidas': TEMPLATE_ACTIVITY_AUDIO['sumas-repetidas-template-1'],
  'series-conteo': TEMPLATE_ACTIVITY_AUDIO['series-conteo-template-1'],
  patrones: TEMPLATE_ACTIVITY_AUDIO['patrones-template-1'],
  multiplicacion: TEMPLATE_ACTIVITY_AUDIO['multiplicacion-template-3'],
  'memoria-asociacion': TEMPLATE_ACTIVITY_AUDIO['memoria-asociacion-template-1'],
  'tabla-1-scene': TEMPLATE_ACTIVITY_AUDIO['tabla-1-scene-v1'],
  'tabla-1-commute': TEMPLATE_ACTIVITY_AUDIO['tabla-1-commute-v1']
});

export const ADVENTURE_AUDIO_TRIGGERS = Object.freeze([
  Object.freeze({ event: 'phase:warming', category: 'phase', uiTrigger: '#btn-adventure-start / entrada a fase warming', audio_id: 'adv_warmup_01' }),
  Object.freeze({ event: 'phase:practice', category: 'phase', uiTrigger: '#btn-adventure-next / entrada a fase practice', audio_id: 'adv_training_01' }),
  Object.freeze({ event: 'phase:closing', category: 'phase', uiTrigger: '#btn-adventure-next / entrada a fase closing', audio_id: 'adv_cooldown_01' }),
  Object.freeze({ event: 'closing:end', category: 'phase', uiTrigger: '#btn-adventure-next / cierre de aventura hacia fin', audio_id: 'adv_cooldown_04' }),
  ...Object.entries(TEMPLATE_ACTIVITY_AUDIO).map(([templateId, ids]) =>
    Object.freeze({
      event: `activity:${templateId}`,
      category: 'instruction',
      uiTrigger: `renderAdventureView / cambio a actividad ${templateId}`,
      audio_id: ids.instruction
    })
  ),
  Object.freeze({ event: 'feedback:success', category: 'feedback', uiTrigger: 'answerAdventure / checkAdventure* (acierto)', audio_id: 'adv_success_01' }),
  Object.freeze({ event: 'feedback:retry', category: 'feedback', uiTrigger: 'answerAdventure / checkAdventure* (reintento)', audio_id: 'adv_retry_01' }),
  Object.freeze({ event: 'hint:activity', category: 'hint', uiTrigger: '#btn-adventure-c02-hint / [data-b10-hint] (pista)', audio_id: 'evento_ofrecer_pista' }),
  Object.freeze({ event: 'hint:alternative', category: 'hint', uiTrigger: '#btn-adventure-c02-alternative (representación alternativa)', audio_id: 'adv_retry_06' }),
  Object.freeze({ event: 'check:activity', category: 'check', uiTrigger: 'comprobación de actividad en Aventura', audio_id: 'adv_controls_01' }),
  Object.freeze({ event: 'challenge:offer', category: 'challenge', uiTrigger: 'entrada a reto opcional en Aventura', audio_id: 'adv_challenge_01' }),
  Object.freeze({ event: 'challenge:help', category: 'challenge', uiTrigger: '#btn-adventure-challenge-help (pedir ayuda en reto)', audio_id: 'adv_challenge_02' }),
  Object.freeze({ event: 'challenge:skip', category: 'challenge', uiTrigger: '#btn-adventure-skip (omitir reto opcional)', audio_id: 'adv_challenge_03' }),
  Object.freeze({ event: 'challenge:complete', category: 'challenge', uiTrigger: 'respuesta correcta en reto opcional', audio_id: 'adv_challenge_04' })
]);

const TRIGGER_BY_EVENT = new Map(ADVENTURE_AUDIO_TRIGGERS.map((entry) => [entry.event, entry]));

export function isAdventureEditorialEvent(event) {
  if (typeof event !== 'string' || !event) return false;
  return TRIGGER_BY_EVENT.has(event)
    || event.startsWith('phase:')
    || event.startsWith('activity:')
    || event.startsWith('feedback:')
    || event.startsWith('hint:')
    || event.startsWith('check:')
    || event.startsWith('challenge:')
    || event === 'closing:end'
    || event === 'aventura';
}

export function staticEditorialAudioPath(locale, audioId) {
  if (!AUTHORIZED_EDITORIAL_LOCALES.includes(locale) || typeof audioId !== 'string' || !audioId) return null;
  return `${EDITORIAL_BASE_PATH}/${locale}/${audioId}.mp3`;
}

export function resolveActivityTemplateAudio(activity) {
  if (!activity || typeof activity !== 'object') return null;
  const variant = activity.payload?.variant;
  if (activity.family === 'patrones') {
    if (variant === 'recognize-rule') return TEMPLATE_ACTIVITY_AUDIO['patrones-template-2'];
    if (variant === 'fill-gap') return TEMPLATE_ACTIVITY_AUDIO['patrones-template-3'];
    if (variant === 'continue-pattern') return TEMPLATE_ACTIVITY_AUDIO['patrones-template-1'];
  }
  if (activity.family === 'sumas-repetidas') {
    if (variant === 'construir') return TEMPLATE_ACTIVITY_AUDIO['sumas-repetidas-template-1'];
    if (variant === 'completar') return TEMPLATE_ACTIVITY_AUDIO['sumas-repetidas-template-2'];
    if (variant === 'asociar') return TEMPLATE_ACTIVITY_AUDIO['sumas-repetidas-template-3'];
  }
  if (activity.family === 'series-conteo') {
    if (activity.payload?.direction === 'descendente') return TEMPLATE_ACTIVITY_AUDIO['series-conteo-template-3'];
  }
  if (activity.family === 'memoria-asociacion') {
    if (activity.payload?.relation === 'sum_product') return TEMPLATE_ACTIVITY_AUDIO['memoria-asociacion-template-2'];
    if (activity.payload?.relation === 'operation_product') return TEMPLATE_ACTIVITY_AUDIO['memoria-asociacion-template-3'];
    if (activity.payload?.relation === 'group_sum') return TEMPLATE_ACTIVITY_AUDIO['memoria-asociacion-template-1'];
  }
  return TEMPLATE_ACTIVITY_AUDIO[activity.templateId] || FAMILY_DEFAULT_AUDIO[activity.family] || null;
}

export function resolveActivityInstructionAudioId(activity) {
  if (!activity || typeof activity !== 'object') return null;
  if (activity.audio_id === null) return null;
  if (activity.payload?.world === 'mundo-manzana' || activity.family === 'tabla-1-object-action') {
    return typeof activity.audio_id === 'string' && activity.audio_id.trim() ? activity.audio_id.trim() : null;
  }
  return resolveActivityTemplateAudio(activity)?.instruction || null;
}

export function resolveActivitySupportAudioId(activity, kind = 'hint') {
  if (activity?.payload?.world === 'mundo-manzana' || activity?.family === 'tabla-1-object-action') {
    return kind === 'check' ? 'adv_controls_01' : 'evento_ofrecer_pista';
  }
  const mapping = resolveActivityTemplateAudio(activity);
  if (!mapping) return kind === 'check' ? 'adv_controls_01' : 'evento_ofrecer_pista';
  return kind === 'check' ? mapping.check : mapping.hint;
}

export function buildAdventureAudioCatalog(locales = AUTHORIZED_EDITORIAL_LOCALES) {
  const list = [];
  for (const locale of locales) {
    if (!AUTHORIZED_EDITORIAL_LOCALES.includes(locale)) continue;
    for (const trigger of ADVENTURE_AUDIO_TRIGGERS) {
      list.push(Object.freeze({
        ...trigger,
        locale,
        staticPath: staticEditorialAudioPath(locale, trigger.audio_id)
      }));
    }
  }
  return Object.freeze(list);
}

function localizedEntryText(entry, locale) {
  if (!entry) return null;
  if (locale === 'pt-BR') return entry.pt_BR || entry.text || null;
  if (locale === 'en-US') return entry.en_US || entry.text || null;
  return entry.texto_es_original || entry.text || null;
}

function isSafeRelativeFilename(filename) {
  return typeof filename === 'string'
    && filename.length > 0
    && !filename.startsWith('/')
    && !filename.includes('..')
    && !/^[a-zA-Z]+:/.test(filename);
}

export function resolveEditorialManifestEntry(manifest, { audioId, locale } = {}) {
  if (!manifest || !Array.isArray(manifest.entries) || typeof audioId !== 'string' || !audioId) return null;
  if (!AUTHORIZED_EDITORIAL_LOCALES.includes(locale)) return null;
  const entry = manifest.entries.find((item) =>
    item && item.audio_id === audioId && item.locale === locale && item.status === 'validated'
  );
  if (!entry || !isSafeRelativeFilename(entry.filename)) return null;
  const expectedFilename = `${locale}/${audioId}.mp3`;
  if (entry.filename !== expectedFilename) return null;
  return Object.freeze({
    audio_id: entry.audio_id,
    locale: entry.locale,
    staticPath: `${worldAudioPackFor(audioId) ? worldAudioRoot(worldAudioPackFor(audioId)) : EDITORIAL_BASE_PATH}/${entry.filename}`,
    text: localizedEntryText(entry, locale),
    entry
  });
}

export function resolveAdventureAudioTrigger(event, { locale = 'es-419', activity = null, manifest = null } = {}) {
  if (!AUTHORIZED_EDITORIAL_LOCALES.includes(locale)) return null;
  const normalizedEvent = event === 'aventura' ? 'phase:warming' : event;
  let trigger = TRIGGER_BY_EVENT.get(normalizedEvent) || null;
  let audioId = trigger?.audio_id || null;

  if (normalizedEvent === 'hint:activity' && activity) {
    audioId = resolveActivitySupportAudioId(activity, 'hint');
  } else if (normalizedEvent === 'check:activity' && activity) {
    audioId = resolveActivitySupportAudioId(activity, 'check');
  } else if (!trigger && typeof normalizedEvent === 'string' && normalizedEvent.startsWith('activity:') && activity) {
    audioId = resolveActivityInstructionAudioId(activity);
    if (audioId) {
      trigger = {
        event: normalizedEvent,
        category: 'instruction',
        uiTrigger: `renderAdventureView / actividad ${activity.templateId || activity.family}`,
        audio_id: audioId
      };
    }
  }

  if (!audioId) return null;
  const staticPath = staticEditorialAudioPath(locale, audioId);
  if (manifest) {
    const resolved = resolveEditorialManifestEntry(manifest, { audioId, locale });
    if (!resolved) return null;
    return Object.freeze({
      event: trigger?.event || normalizedEvent,
      category: trigger?.category || 'instruction',
      uiTrigger: trigger?.uiTrigger || normalizedEvent,
      audio_id: resolved.audio_id,
      locale: resolved.locale,
      staticPath: resolved.staticPath,
      text: resolved.text
    });
  }
  return Object.freeze({
    event: trigger?.event || normalizedEvent,
    category: trigger?.category || 'instruction',
    uiTrigger: trigger?.uiTrigger || normalizedEvent,
    audio_id: audioId,
    locale,
    staticPath,
    text: null
  });
}

export function validateAdventureAudioRegistryAgainstManifest(manifest, locales = AUTHORIZED_EDITORIAL_LOCALES) {
  const errors = [];
  const catalog = buildAdventureAudioCatalog(locales);
  for (const row of catalog) {
    const resolved = resolveEditorialManifestEntry(manifest, { audioId: row.audio_id, locale: row.locale });
    if (!resolved) {
      errors.push({ event: row.event, locale: row.locale, audio_id: row.audio_id, reason: 'missing-or-unvalidated-in-manifest' });
    } else if (resolved.staticPath !== row.staticPath) {
      errors.push({ event: row.event, locale: row.locale, audio_id: row.audio_id, reason: 'static-path-mismatch', expected: row.staticPath, actual: resolved.staticPath });
    }
  }
  return Object.freeze({
    valid: errors.length === 0,
    checked: catalog.length,
    errors: Object.freeze(errors)
  });
}
