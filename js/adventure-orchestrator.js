/**
 * AI-02 adventure composition. Pure selection/evidence helpers live here;
 * persistence remains owned by session-recovery.js and existing stores.
 */
import { ACTIVITY_CATALOG, ACTIVITY_CATALOG_VERSION, generateCatalogActivity, generateMultiplicationChoiceActivity } from './activity-catalog.js';

export const ADVENTURE_PLAN_VERSION = 2;
export const ADVENTURE_PHASES = Object.freeze(['warming', 'practice', 'closing']);
export const ADVENTURE_PHASE_RANGES = Object.freeze({
  warming: Object.freeze({ min: 1, max: 3 }),
  practice: Object.freeze({ min: 3, max: 7 }),
  closing: Object.freeze({ min: 1, max: 3 })
});
export const ADVENTURE_TEXT_KEYS = Object.freeze({
  warming: 'adv_warmup_01', practice: 'adv_training_01', closing: 'adv_cooldown_01',
  challenge: 'adv_challenge_01', skip: 'adv_challenge_03', fallback: 'adv_controls_01'
});

const clone = (value) => structuredClone(value);
const record = (value) => value && typeof value === 'object' && !Array.isArray(value);
const hash = (value) => { let h = 2166136261; for (const c of String(value)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const choose = (seed, values) => values[hash(seed) % values.length];
const clamp = (n, range) => Math.max(range.min, Math.min(range.max, Number.isInteger(n) ? n : range.min));

function enabledTemplates(previous = [], excludedFamilies = []) {
  const used = new Set(previous.map((item) => `${item.templateId}:${item.mechanics?.[0] || ''}`));
  return ACTIVITY_CATALOG.flatMap((family) => family.templates.map((template) => ({ family: family.family, template })))
    .filter(({ family }) => !excludedFamilies.includes(family))
    .filter(({ template }) => !used.has(`${template.id}:${template.mechanics[0]}`));
}

function reasonFor({ phase, review, support, challenge }) {
  if (support) return 'evidencia-dificultad-dos-errores';
  if (review) return 'repaso-evidencia-antigua';
  if (challenge) return 'anticipacion-segura';
  if (phase === 'warming') return 'recuperacion-conocimiento-previo';
  if (phase === 'closing') return 'consolidacion-y-cierre-positivo';
  return 'objetivo-vigente-variedad';
}

function activity({ phase, seed, index, table, objective, previous, evidence = {}, history = [], excludedFamilies = [] }) {
  if (phase === 'warming' && index === 0 && previous.length === 0) {
    const template = ACTIVITY_CATALOG.find((family) => family.family === 'multiplicacion').templates[0];
    const payload = generateMultiplicationChoiceActivity({ table, seed: `${seed}:${index}:${table}` });
    return Object.freeze({
      catalogVersion: ACTIVITY_CATALOG_VERSION,
      id: `${template.id}:warming:${seed}:${table}`,
      family: 'multiplicacion', templateId: template.id, grade: 'exploración visual', phase: 'calentamiento',
      seed: `${seed}:${index}:${table}`, mechanics: template.mechanics, payload,
      text: template.text, audio_id: template.audio_id, solution: payload.product,
      index, phase, objective: objective || `tabla-${table}`, table, kind: 'discovery', optional: false,
      interaction: 'multiplication-choice-v1', reason: reasonFor({ phase, review: false, support: false, challenge: false }),
      selection: Object.freeze({ seed, version: ADVENTURE_PLAN_VERSION, phase, objective: objective || `tabla-${table}`, reason: reasonFor({ phase, review: false, support: false, challenge: false }) })
    });
  }
  const candidates = enabledTemplates(previous, excludedFamilies);
  const fallback = ACTIVITY_CATALOG.flatMap((family) => family.templates.map((template) => ({ family: family.family, template }))).filter(({ family }) => !excludedFamilies.includes(family));
  const selected = candidates.length ? choose(`${seed}:${phase}:${index}:${objective || ''}`, candidates) : choose(`${seed}:fallback:${phase}:${index}`, fallback);
  const oldDifficulty = Array.isArray(evidence.difficulties) && evidence.difficulties.some((item) => item?.objective === objective);
  const oldHistory = Array.isArray(history) && history.some((item) => item?.objective === objective || item?.table === table);
  const challenge = phase === 'practice' && index > 0 && hash(`${seed}:challenge:${index}`) % 4 === 0;
  const support = oldDifficulty && phase === 'practice';
  const review = oldHistory && phase === 'warming';
  const grade = support ? 'resolución con apoyo' : challenge ? 'autónoma' : 'exploración visual';
  const generated = generateCatalogActivity({ family: selected.family, templateId: selected.template.id, grade, phase: phase === 'warming' ? 'calentamiento' : phase === 'closing' ? 'cierre' : 'entrenamiento', seed: `${seed}:${index}:${table}` });
  return Object.freeze({
    ...generated, index, phase, objective: objective || `tabla-${table}`, table,
    kind: challenge ? 'contextual-challenge' : support ? 'guided-practice' : phase === 'warming' ? 'discovery' : phase === 'closing' ? 'consolidation' : 'practice',
    optional: challenge, reason: reasonFor({ phase, review, support, challenge }),
    selection: Object.freeze({ seed, version: ADVENTURE_PLAN_VERSION, phase, objective: objective || `tabla-${table}`, reason: reasonFor({ phase, review, support, challenge }) })
  });
}

export function normalizeAdventureInput(input = {}) {
  if (typeof input.seed !== 'string' || !input.seed.trim()) throw new TypeError('La semilla de aventura es obligatoria.');
  const table = Number(input.table ?? 1);
  if (!Number.isInteger(table) || table < 1 || table > 10) throw new RangeError('La tabla debe estar entre 1 y 10.');
  const counts = input.counts || {};
  return Object.freeze({
    seed: input.seed.trim(), table, namespace: input.namespace || 'guest', objective: input.objective || `tabla-${table}`,
    counts: Object.freeze({ warming: clamp(counts.warming, ADVENTURE_PHASE_RANGES.warming), practice: clamp(input.includeRepeatedSums === true && counts.practice === undefined ? 4 : counts.practice, ADVENTURE_PHASE_RANGES.practice), closing: clamp(counts.closing, ADVENTURE_PHASE_RANGES.closing) }),
    evidence: record(input.evidence) ? clone(input.evidence) : {}, history: Array.isArray(input.history) ? clone(input.history) : [], previousActivities: Array.isArray(input.previousActivities) ? clone(input.previousActivities) : [],
    catalogVersion: input.catalogVersion || ACTIVITY_CATALOG_VERSION,
    includeGrouping: input.includeGrouping === true,
    includeRepeatedSums: input.includeRepeatedSums === true,
    includePatterns: input.includePatterns === true
    , includeMemory: input.includeMemory === true
    , includeB07: input.includeB07 === true
  });
}

export function validateAdventureActivity(item) {
  return Boolean(record(item) && ADVENTURE_PHASES.includes(item.phase) && typeof item.id === 'string' && typeof item.reason === 'string' && typeof item.selection?.seed === 'string' && typeof item.audio_id === 'string');
}

export function validateAdventurePlan(plan) {
  if (!record(plan) || plan.version !== ADVENTURE_PLAN_VERSION || typeof plan.sessionId !== 'string' || typeof plan.seed !== 'string' || !Array.isArray(plan.activities)) throw new TypeError('Plan de aventura inválido.');
  const counts = Object.fromEntries(ADVENTURE_PHASES.map((phase) => [phase, plan.activities.filter((item) => item.phase === phase).length]));
  if (Object.entries(counts).some(([phase, count]) => count < ADVENTURE_PHASE_RANGES[phase].min || count > ADVENTURE_PHASE_RANGES[phase].max)) throw new RangeError('Composición de fases fuera de rango.');
  if (plan.activities.length < 5 || plan.activities.length > 13 || plan.activities.some((item) => !validateAdventureActivity(item))) throw new TypeError('Actividades de aventura inválidas.');
  if (new Set(plan.activities.map((item) => item.id)).size !== plan.activities.length) throw new TypeError('Actividad duplicada en el ciclo.');
  return plan;
}

export function generateAdventurePlan(input = {}) {
  const normalized = normalizeAdventureInput(input);
  const activities = [];
  const excludedFamilies = normalized.includeMemory ? ['memoria-asociacion'] : [];
  for (const phase of ADVENTURE_PHASES) for (let index = 0; index < normalized.counts[phase]; index += 1) activities.push(activity({ phase, seed: normalized.seed, index: activities.length, table: normalized.table, objective: normalized.objective, previous: [...normalized.previousActivities, ...activities], evidence: normalized.evidence, history: normalized.history, excludedFamilies }));
  if (normalized.includeGrouping) {
    const existingGroupingIndex = activities.findIndex((item) => item.family === 'agrupaciones' && item.phase === 'practice');
    if (existingGroupingIndex >= 0) {
      const existing = activities[existingGroupingIndex];
      activities[existingGroupingIndex] = Object.freeze({ ...existing, optional: true, reason: 'oportunidad-manipulable' });
    }
  }
  if (normalized.includeGrouping && !activities.some((item) => item.family === 'agrupaciones')) {
    const index = activities.findIndex((item) => item.phase === 'practice');
    if (index >= 0) {
      const generated = generateCatalogActivity({ family: 'agrupaciones', templateId: 'agrupaciones-template-1', grade: 'exploración visual', phase: 'entrenamiento', seed: `${normalized.seed}:grouping-opportunity` });
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', optional: true, reason: 'oportunidad-manipulable', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'oportunidad-manipulable' }) });
    }
  }
  if (normalized.includeRepeatedSums) {
    const practiceIndexes = activities.map((item, index) => item.phase === 'practice' ? index : -1).filter((index) => index >= 0);
    const slots = practiceIndexes.length >= 4
      ? practiceIndexes.slice(0, 3)
      : practiceIndexes.filter((index) => activities[index].family !== 'agrupaciones').slice(0, 3);
    for (const [variantIndex, index] of slots.entries()) {
      const generated = generateCatalogActivity({ family: 'sumas-repetidas', templateId: `sumas-repetidas-template-${variantIndex + 1}`, grade: 'exploración visual', phase: 'entrenamiento', seed: `${normalized.seed}:b04:${variantIndex}` });
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', optional: true, reason: 'b04-sumas-repetidas', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'b04-sumas-repetidas' }) });
    }
    if (normalized.includeGrouping && practiceIndexes.length >= 4 && !practiceIndexes.some((index) => activities[index].family === 'agrupaciones')) {
      const index = practiceIndexes[3];
      const generated = generateCatalogActivity({ family: 'agrupaciones', templateId: 'agrupaciones-template-1', grade: 'exploración visual', phase: 'entrenamiento', seed: `${normalized.seed}:b04-grouping` });
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', optional: true, reason: 'oportunidad-manipulable', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'oportunidad-manipulable' }) });
    }
  }
  if (normalized.includePatterns) {
    const practiceIndexes = activities.map((item, index) => item.phase === 'practice' ? index : -1).filter((index) => index >= 0);
    const slots = practiceIndexes.slice(-3);
    for (const [variantIndex, index] of slots.entries()) {
      const generated = generateCatalogActivity({ family: 'patrones', templateId: `patrones-template-${variantIndex + 1}`, grade: variantIndex === 0 ? 'exploración visual' : variantIndex === 1 ? 'resolución con apoyo' : 'autónoma', phase: 'entrenamiento', seed: `${normalized.seed}:b05:${variantIndex}` });
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', optional: false, reason: 'b05-patrones', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'b05-patrones' }) });
    }
  }
  if (normalized.includeMemory) {
    const practiceIndexes = activities.map((item, index) => item.phase === 'practice' ? index : -1).filter((index) => index >= 0);
    const index = practiceIndexes.at(-1);
    if (index !== undefined) {
      const generated = generateCatalogActivity({ family: 'memoria-asociacion', templateId: 'memoria-asociacion-template-1', grade: 'exploración visual', phase: 'entrenamiento', seed: `${normalized.seed}:b06` });
      activities[index] = Object.freeze({ ...generated, interaction: 'memory-association-v1', index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', optional: false, reason: 'b06-memoria-asociacion', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'b06-memoria-asociacion' }) });
    }
  }
  if (normalized.includeB07) {
    const practiceIndexes = activities.map((item, index) => item.phase === 'practice' ? index : -1).filter((index) => index >= 0);
    for (const [templateIndex, index] of [0, 1].map((templateIndex, slot) => [templateIndex, practiceIndexes[slot]])) {
      if (index === undefined) continue;
      const templateId = `multiplicacion-template-${templateIndex + 2}`;
      const generated = generateCatalogActivity({ family: 'multiplicacion', templateId, grade: templateIndex === 0 ? 'exploración visual' : 'resolución con apoyo', phase: 'entrenamiento', seed: `${normalized.seed}:b07:${templateIndex}`, table: normalized.table });
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', optional: false, reason: 'b07-representacion-multiplicacion', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'b07-representacion-multiplicacion' }) });
    }
  }
  const plan = { version: ADVENTURE_PLAN_VERSION, sessionId: input.sessionId || `cycle-${normalized.seed}`, cycleId: input.cycleId || input.sessionId || `cycle-${normalized.seed}`, seed: normalized.seed, table: normalized.table, namespace: normalized.namespace, objective: normalized.objective, catalogVersion: normalized.catalogVersion, phases: ADVENTURE_PHASES, activities, counts: normalized.counts, orientation: `${normalized.table} grupos de b`, durationGuidance: '5–10 minutos orientativos; sin cronómetro' };
  validateAdventurePlan(plan);
  return Object.freeze(clone(plan));
}

export function recordAdventureEvidence(previous = [], input = {}) {
  const entry = { id: input.id || `${input.cycleId || 'cycle'}:${input.activityId || 'activity'}:${input.attempt || 1}`, objective: input.objective || null, factor: Number.isInteger(input.factor) ? input.factor : null, cycleId: input.cycleId || null, format: input.format || 'visual', firstAttemptCorrect: input.attempt === 1 ? input.correct === true : Boolean(input.firstAttemptCorrect), hintsUsed: Number.isInteger(input.hintsUsed) ? Math.max(0, input.hintsUsed) : 0, representation: input.representation || null, result: input.result || (input.correct === true ? 'correct' : 'incorrect'), occurredAtLocal: input.occurredAtLocal || new Date().toISOString() };
  const existing = previous.find((item) => item?.id === entry.id);
  return existing ? clone(previous) : [...clone(previous), entry];
}

export function evaluateAdventureMastery(evidence = [], objective) {
  const opportunities = evidence.filter((item) => item?.objective === objective && item.firstAttemptCorrect === true && item.hintsUsed === 0 && item.result === 'correct');
  const cycles = new Set(opportunities.map((item) => item.cycleId).filter(Boolean));
  const formats = new Set(opportunities.map((item) => item.format).filter(Boolean));
  const recent = opportunities.slice(-4);
  return Object.freeze({ eligible: recent.length >= 3 && formats.size >= 2 && cycles.size >= 2, autonomous: recent.length, formats: formats.size, cycles: cycles.size, required: { opportunities: 3, formats: 2, cycles: 2 }, pending: { opportunities: Math.max(0, 3 - recent.length), formats: Math.max(0, 2 - formats.size), cycles: Math.max(0, 2 - cycles.size) } });
}

export function chooseAdventureSupport({ consecutiveErrors = 0, helpRequested = false, seed = 'support', previousRepresentation = 'groups' } = {}) {
  const offered = helpRequested || consecutiveErrors >= 2;
  const representations = ['groups', 'sum', 'count', 'array'].filter((value) => value !== previousRepresentation);
  return Object.freeze({ offered, optional: true, phase: 'practice', kind: offered ? (consecutiveErrors >= 2 ? 'alternative-representation' : 'guided-help') : null, representation: offered ? choose(seed, representations) : previousRepresentation, reason: offered ? (consecutiveErrors >= 2 ? 'dos-errores-consecutivos' : 'solicitud-explicita') : 'sin-disparador', penalized: false });
}

export function evaluateAdventureProgression({ table = 1, grade = 1, evidence = [], prerequisitesSatisfied = true } = {}) {
  const recent = evidence.filter((item) => item?.objective && item.firstAttemptCorrect === true && item.hintsUsed === 0 && item.result === 'correct').slice(-2);
  const autonomousStreak = recent.length === 2 && recent.every((item, index) => index === 0 || item.cycleId !== recent[index - 1].cycleId) ? 2 : 0;
  const mastery = evaluateAdventureMastery(evidence, evidence.at(-1)?.objective);
  const canAdvance = prerequisitesSatisfied === true && autonomousStreak >= 2 && (mastery.eligible || evidence.length === 0);
  return Object.freeze({ canAdvance, grade: canAdvance ? Math.min(3, Number(grade) + 1) : Number(grade), table: Math.min(10, Number(table)), nextTable: canAdvance && Number(table) < 10 ? Number(table) + 1 : null, autonomousStreak, unlocksPreserved: true, starsAffectDomain: false });
}

export function audioFallback({ url = null, audio_id = null, locale = 'es', error = 'missing' } = {}) { return Object.freeze({ url, audio_id, locale, error: String(error), textFallback: true }); }
