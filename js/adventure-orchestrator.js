/**
 * AI-02 adventure composition. Pure selection/evidence helpers live here;
 * persistence remains owned by session-recovery.js and existing stores.
 */
import { ACTIVITY_CATALOG, ACTIVITY_CATALOG_VERSION, createObjectiveContext, generateCatalogActivity, generateMultiplicationChoiceActivity } from './activity-catalog.js';
import {
  TABLA_1_ALL_FACTORS,
  getPendingTabla1Factors,
  getPendingTabla1ReviewFactors,
  normalizeTabla1Coverage
} from './tabla-1-coverage.js';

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

function activityContext({ table, objective, phase, seed, provenance = 'practice', b10 = true }) {
  return createObjectiveContext({ table, objective, phase, seed, provenance, b10, evaluable: provenance !== 'review' });
}

export function isAdventureActivityCompatibleWithObjective(activity, { table, objective } = {}) {
  if (!record(activity) || activity.objective !== objective || activity.table !== Number(table)) return false;
  const payload = activity.payload || {};
  if (activity.family === 'multiplicacion') return payload.a === Number(table) && payload.b >= 1 && payload.b <= 10 && payload.product === payload.a * payload.b;
  if (activity.family === 'agrupaciones') return payload.a === Number(table) && payload.b >= 1 && payload.b <= 10;
  if (activity.family === 'sumas-repetidas') return (payload.a === Number(table) && Number(table) >= 2) || (payload.b10Version === undefined && payload.b === Number(table));
  if (activity.family === 'series-conteo' || activity.family === 'patrones') return Math.abs(payload.step) === Number(table);
  if (activity.family === 'memoria-asociacion') return Array.isArray(payload.pairs) && payload.pairs.length > 0 && payload.pairs.every((pair) => pair.a === Number(table));
  return false;
}

export function isAdventureActivityEligibleForEvidence(activity, plan = {}) {
  if (!record(activity) || activity.evaluable === false || activity.provenance === 'review') return false;
  return isAdventureActivityCompatibleWithObjective(activity, plan);
}

function activity({ phase, seed, index, table, objective, previous, evidence = {}, history = [], excludedFamilies = [], b10 = true }) {
  if (phase === 'warming' && index === 0 && previous.length === 0) {
    const template = ACTIVITY_CATALOG.find((family) => family.family === 'multiplicacion').templates[0];
    const context = activityContext({ table, objective: objective || `tabla-${table}`, phase, seed: `${seed}:${index}:${table}`, b10 });
    const payload = generateMultiplicationChoiceActivity({ table: context.a, b: context.b, seed: `${seed}:${index}:${table}` });
    return Object.freeze({
      catalogVersion: ACTIVITY_CATALOG_VERSION,
      id: `${template.id}:warming:${seed}:${table}`,
      family: 'multiplicacion', templateId: template.id, grade: 'exploración visual', phase: 'calentamiento',
      seed: `${seed}:${index}:${table}`, mechanics: template.mechanics, payload,
      text: template.text, audio_id: template.audio_id, solution: payload.product,
      index, phase, objective: objective || `tabla-${table}`, table, kind: 'discovery', activityType: 'required', optional: false,
      interaction: 'multiplication-choice-v1', evaluable: true, provenance: 'practice', reason: reasonFor({ phase, review: false, support: false, challenge: false }),
      selection: Object.freeze({ seed, version: ADVENTURE_PLAN_VERSION, phase, objective: objective || `tabla-${table}`, reason: reasonFor({ phase, review: false, support: false, challenge: false }) })
    });
  }
  const candidates = enabledTemplates(previous, excludedFamilies);
  const fallback = ACTIVITY_CATALOG.flatMap((family) => family.templates.map((template) => ({ family: family.family, template }))).filter(({ family }) => !excludedFamilies.includes(family));
  const compatibleCandidates = b10 && table === 1 ? candidates.filter(({ family }) => family !== 'sumas-repetidas') : candidates;
  const compatibleFallback = b10 && table === 1 ? fallback.filter(({ family }) => family !== 'sumas-repetidas') : fallback;
  const selected = compatibleCandidates.length ? choose(`${seed}:${phase}:${index}:${objective || ''}`, compatibleCandidates) : choose(`${seed}:fallback:${phase}:${index}`, compatibleFallback);
  const oldDifficulty = Array.isArray(evidence.difficulties) && evidence.difficulties.some((item) => item?.objective === objective);
  const oldHistory = Array.isArray(history) && history.some((item) => item?.objective === objective || item?.table === table);
  // Los retos se insertan después de componer las actividades obligatorias;
  // así la selección determinista no queda reemplazada por B04/B06/B07/B10.
  const challenge = false;
  const support = oldDifficulty && phase === 'practice';
  const reviewEntry = Array.isArray(history) ? history.find((item) => Number.isInteger(item?.table) && item.table < table || item?.objective && item.objective !== objective) : null;
  const review = Boolean(reviewEntry && phase === 'warming');
  const activityTable = review ? reviewEntry.table : table;
  const activityObjective = review ? (reviewEntry.objective || `tabla-${activityTable}`) : (objective || `tabla-${table}`);
  const grade = support ? 'resolución con apoyo' : challenge ? 'autónoma' : 'exploración visual';
  const generatedPhase = phase === 'warming' ? 'calentamiento' : phase === 'closing' ? 'cierre' : 'entrenamiento';
  const context = activityContext({ table: activityTable, objective: activityObjective, phase: generatedPhase, seed: `${seed}:${index}:${table}`, provenance: review ? 'review' : 'practice', b10 });
  const generated = generateCatalogActivity({ family: selected.family, templateId: selected.template.id, grade, phase: generatedPhase, seed: `${seed}:${index}:${table}`, objectiveContext: context });
  return Object.freeze({
    ...generated, index, phase, objective: activityObjective, table: activityTable,
    kind: challenge ? 'contextual-challenge' : support ? 'guided-practice' : phase === 'warming' ? 'discovery' : phase === 'closing' ? 'consolidation' : 'practice',
    activityType: challenge ? 'optional-challenge' : 'required', optional: challenge, evaluable: !challenge && !review, provenance: review ? 'review' : 'practice', reviewObjective: review ? activityObjective : null, reason: reasonFor({ phase, review, support, challenge }),
    selection: Object.freeze({ seed, version: ADVENTURE_PLAN_VERSION, phase, objective: activityObjective, reason: reasonFor({ phase, review, support, challenge }) })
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
    , includeB10: input.includeB10 === true
    , includeTabla1Scene: input.includeTabla1Scene === true
    , includeTabla1Practice: input.includeTabla1Practice === true
    , tabla1Coverage: record(input.tabla1Coverage) ? clone(input.tabla1Coverage) : null
    , includeOptionalChallenge: input.includeOptionalChallenge === true
    , optionalChallengePolicy: input.optionalChallengePolicy || (input.includeOptionalChallenge === true ? 'force' : 'disabled')
  });
}

export function validateAdventureActivity(item) {
  return Boolean(record(item) && ADVENTURE_PHASES.includes(item.phase) && typeof item.id === 'string' && typeof item.reason === 'string' && typeof item.selection?.seed === 'string' && typeof item.audio_id === 'string');
}

export function validateAdventurePlan(plan) {
  if (!record(plan) || plan.version !== ADVENTURE_PLAN_VERSION || typeof plan.sessionId !== 'string' || typeof plan.seed !== 'string' || !Array.isArray(plan.activities)) throw new TypeError('Plan de aventura inválido.');
  const counts = Object.fromEntries(ADVENTURE_PHASES.map((phase) => [phase, plan.activities.filter((item) => item.phase === phase).length]));
  // The final gift loop already contains ten required questions. Padding its
  // terminal plan would add an unrelated drill after the last apple seal.
  const appleFinal = plan.table === 1 && plan.activities.length >= 2
    && plan.activities.at(-1)?.payload?.seriesAfter === 10
    && plan.activities.every(item => item.payload?.world === 'mundo-manzana');
  if (Object.entries(counts).some(([phase, count]) => count < (appleFinal && phase === 'practice' ? 0 : ADVENTURE_PHASE_RANGES[phase].min) || count > ADVENTURE_PHASE_RANGES[phase].max)) throw new RangeError('Composición de fases fuera de rango.');
  if (plan.activities.length < (appleFinal ? 2 : 5) || plan.activities.length > 13 || plan.activities.some((item) => !validateAdventureActivity(item))) throw new TypeError('Actividades de aventura inválidas.');
  if (new Set(plan.activities.map((item) => item.id)).size !== plan.activities.length) throw new TypeError('Actividad duplicada en el ciclo.');
  return plan;
}

function createTabla1SceneActivity({ seed, objective, index = 0 }) {
  return Object.freeze({
    catalogVersion: ACTIVITY_CATALOG_VERSION,
    id: `tabla-1-scene:${seed}:1`,
    family: 'tabla-1-scene',
    templateId: 'tabla-1-scene-v1',
    grade: 'exploración visual',
    phase: 'warming',
    seed: `${seed}:0:1`,
    mechanics: Object.freeze(['repartir', 'seleccionar', 'conectar']),
    payload: Object.freeze({ version: 'tabla-1-scene.v1', table: 1, groups: 3, targetGroups: 5, transferGroups: 4 }),
    text: 'Pon una en cada canasta',
    audio_id: 'adv_groups_build_instruction',
    solution: 4,
    index,
    objective,
    table: 1,
    kind: 'discovery',
    activityType: 'required',
    optional: false,
    interaction: 'tabla-1-scene-v1',
    evaluable: true,
    provenance: 'practice',
    reason: 'tabla-1-escena-reutilizable',
    selection: Object.freeze({ seed, version: ADVENTURE_PLAN_VERSION, phase: 'warming', objective, reason: 'tabla-1-escena-reutilizable' })
  });
}

function createTabla1CommuteActivity({ seed, objective, index = 1, phase = 'practice', kind = 'practice' }) {
  return Object.freeze({
    catalogVersion: ACTIVITY_CATALOG_VERSION,
    id: `tabla-1-commute:${seed}:1`,
    family: 'tabla-1-commute',
    templateId: 'tabla-1-commute-v1',
    grade: 'exploración visual',
    phase,
    seed: `${seed}:commute:1`,
    mechanics: Object.freeze(['repartir', 'juntar', 'predecir', 'emparejar']),
    payload: Object.freeze({ version: 'tabla-1-commute.v1', table: 1, quantity: 6, transferQuantity: 4 }),
    text: 'Pon una manzana en cada plato',
    audio_id: 'adv_groups_build_instruction',
    solution: 6,
    index,
    objective,
    table: 1,
    kind,
    activityType: 'required',
    optional: false,
    interaction: 'tabla-1-commute-v1',
    evaluable: true,
    provenance: 'practice',
    reason: 'tabla-1-commute-6x1-1x6',
    selection: Object.freeze({ seed, version: ADVENTURE_PLAN_VERSION, phase, objective, reason: 'tabla-1-commute-6x1-1x6' })
  });
}

function createTabla1ObjectActionActivity({ seed, objective, factor, index, phase, kind, basketLayout }) {
  const slotSeed = `${seed}:tabla1-action:${phase}:${index}:b${factor}`;
  return Object.freeze({
    catalogVersion: ACTIVITY_CATALOG_VERSION,
    id: `tabla-1-accion:${seed}:${phase}:${index}:1x${factor}`,
    family: 'tabla-1-object-action',
    templateId: 'tabla-1-object-action-v1',
    grade: 'exploración visual',
    phase,
    seed: slotSeed,
    mechanics: Object.freeze(['colocar', 'tocar', 'arrastrar']),
    payload: Object.freeze({
      version: 'tabla-1-object-action.v1',
      table: 1,
      factor,
      targetApples: factor,
      world: 'mundo-manzana',
      actionType: 'place',
      ...(factor === 2 || basketLayout ? { teachBaskets: true } : {}),
      ...(basketLayout ? { basketLayout } : {}),
      ...(factor >= 6 && !basketLayout ? { quest: factor } : {})
    }),
    text: factor === 1 ? 'Pon 1 manzana en el plato' : `Pon ${factor} manzanas en el plato`,
    audio_id: 'adv_groups_build_instruction',
    solution: factor,
    index,
    objective,
    table: 1,
    kind,
    activityType: 'required',
    optional: false,
    interaction: 'tabla-1-object-action-v1',
    evaluable: true,
    provenance: 'practice',
    reason: 'tabla-1-accion-objetos',
    selection: Object.freeze({ seed, version: ADVENTURE_PLAN_VERSION, phase, objective, reason: 'tabla-1-accion-objetos' })
  });
}

function createTabla1PracticeActivity({ seed, objective, factor, index, phase, kind, tabla1Stage = 'review', transposed = false }) {
  const slotSeed = `${seed}:tabla1:${phase}:${index}:b${factor}`;
  const choice = generateMultiplicationChoiceActivity({ table: transposed ? factor : 1, b: transposed ? 1 : factor, seed: slotSeed });
  const audioId = `pregunta_${String(choice.a).padStart(2, '0')}x${String(choice.b).padStart(2, '0')}`;
  return Object.freeze({
    catalogVersion: ACTIVITY_CATALOG_VERSION,
    id: `tabla-1-practica:${seed}:${phase}:${index}:${choice.a}x${choice.b}`,
    family: 'multiplicacion',
    templateId: 'multiplicacion-template-1',
    grade: 'exploración visual',
    phase,
    seed: slotSeed,
    mechanics: Object.freeze(['seleccionar']),
    payload: Object.freeze({
      ...choice,
      world: 'mundo-manzana',
      tabla1Stage,
      hideResultUntilAnswered: true,
      ...(tabla1Stage === 'learning' ? { visualLayout: ({
        4:transposed?'feedHorses':'feedPig', 5:transposed?'crossEach':'crossFive',
        6:transposed?'serveEach':'serveSix', 7:transposed?'crowEach':null,
        8:'millEach', 9:'loadCarts', 10:'giftEach'
      })[factor] ?? null } : {}),
      ...(tabla1Stage === 'learning' && factor >= 2 && factor <= 10
        && transposed ? { seriesAfter: factor, ...(factor >= 5 ? { seriesDirection: factor === 5 || hash(slotSeed) % 2 === 1 ? 'down' : 'up' } : {}) } : {})
    }),
    text: 'Elige la respuesta',
    audio_id: audioId,
    solution: choice.product,
    index,
    objective,
    table: 1,
    kind,
    activityType: 'required',
    optional: false,
    interaction: 'multiplication-choice-v1',
    evaluable: true,
    provenance: 'practice',
    reason: tabla1Stage === 'learning' ? 'tabla-1-aprendizaje-mundo-manzana' : 'tabla-1-repaso-mundo-manzana',
    selection: Object.freeze({ seed, version: ADVENTURE_PLAN_VERSION, phase, objective, reason: 'tabla-1-practica-mundo-manzana' })
  });
}

function buildTabla1PracticeActivities(normalized) {
  const coverage = normalizeTabla1Coverage(normalized.tabla1Coverage, normalized.namespace);
  const reviewPending = coverage.reviewCoveredFactors.length > 0 || coverage.learnedFactors.length === 10
    ? getPendingTabla1ReviewFactors(coverage)
    : getPendingTabla1Factors(coverage);
  const pickReviewFactors = (count) => {
    const selected = [];
    if (reviewPending.length > 0) {
      const start = hash(`${normalized.seed}:tabla1-pending:${reviewPending.join(',')}`) % reviewPending.length;
      for (let i = 0; i < reviewPending.length && selected.length < count; i += 1) {
        selected.push(reviewPending[(start + i) % reviewPending.length]);
      }
    }
    const remaining = TABLA_1_ALL_FACTORS.filter((factor) => !selected.includes(factor));
    if (remaining.length > 0 && selected.length < count) {
      const start = hash(`${normalized.seed}:tabla1-fill`) % remaining.length;
      for (let i = 0; i < remaining.length && selected.length < count; i += 1) {
        selected.push(remaining[(start + i) % remaining.length]);
      }
    }
    return selected;
  };

  const activities = [];
  if (coverage.stage === 'learning') {
    const startFactor = coverage.learningFactor;
    const startStep = coverage.learningStep;
    let baseSlots = 0;
    const addAction = (factor, basketLayout) => activities.push(createTabla1ObjectActionActivity({
      seed: normalized.seed, objective: normalized.objective, factor, index: activities.length,
      phase: 'practice', kind: 'practice', basketLayout
    }));
    const addQuestion = (factor, transposed = false) => activities.push(createTabla1PracticeActivity({
      seed: normalized.seed, objective: normalized.objective, factor, index: activities.length,
      phase: 'practice', kind: 'practice', tabla1Stage: 'learning', transposed
    }));
    for (let factor = startFactor; factor <= 10 && baseSlots < 8; factor += 1) {
      const includeAction = !(factor === startFactor && startStep === 'question');
      if (factor <= 5 && includeAction && baseSlots === 7) break;
      const realSlots = (includeAction ? (factor >= 3 ? 2 : 1) : 0)
        + (baseSlots + Number(includeAction) < 8 ? (factor >= 2 ? 2 : 1) : 0);
      if (activities.length + realSlots > 11) break; // Cabe el factor completo en una sola ronda.
      if (includeAction) {
        if (factor === 6) {
          addAction(factor, 'serveSix');
          addAction(factor, 'serveEach');
        } else if (factor >= 7) {
          addAction(factor);
          addAction(factor, ({ 7:'crowEach', 8:'millEach', 9:'loadCarts', 10:'giftEach' })[factor]);
        } else if (factor === 3) {
          addAction(factor, 'threeOfOne');
          addAction(factor, 'oneOfThree');
        } else if (factor === 4) {
          addAction(factor, 'feedPig');
          addAction(factor, 'feedHorses');
        } else if (factor === 5) {
          addAction(factor, 'crossFive');
          addAction(factor, 'crossEach');
        } else {
          addAction(factor);
        }
        baseSlots += 1;
      }
      if (baseSlots < 8) {
        addQuestion(factor);
        if (factor >= 2) addQuestion(factor, true);
        baseSlots += 1;
      }
    }
    if (activities.length < 5 && activities.at(-1)?.payload?.seriesAfter !== 10) {
      const fillFactors = pickReviewFactors(5 - activities.length);
      fillFactors.forEach((factor) => {
        activities.push(createTabla1PracticeActivity({
          seed: normalized.seed,
          objective: normalized.objective,
          factor,
          index: activities.length,
          phase: 'practice',
          kind: 'practice',
          tabla1Stage: 'review'
        }));
      });
    }
    activities.forEach((act, idx) => {
      const phase = idx === 0 ? 'warming' : idx >= Math.min(activities.length - 1, 8) ? 'closing' : 'practice';
      const kind = phase === 'warming' ? 'discovery' : phase === 'closing' ? 'consolidation' : 'practice';
      activities[idx] = Object.freeze({ ...act, index: idx, phase, kind });
    });
  } else {
    const factors = pickReviewFactors(5);
    activities.push(createTabla1PracticeActivity({ seed: normalized.seed, objective: normalized.objective, factor: factors[0], index: 0, phase: 'warming', kind: 'discovery', tabla1Stage: 'review' }));
    factors.slice(1, 4).forEach((factor) => {
      activities.push(createTabla1PracticeActivity({ seed: normalized.seed, objective: normalized.objective, factor, index: activities.length, phase: 'practice', kind: 'practice', tabla1Stage: 'review' }));
    });
    activities.push(createTabla1PracticeActivity({ seed: normalized.seed, objective: normalized.objective, factor: factors[4], index: activities.length, phase: 'closing', kind: 'consolidation', tabla1Stage: 'review' }));
  }

  const deterministicChallenge = hash(`${normalized.seed}:optional-challenge:${normalized.objective}`) % 4 === 0;
  const offerOptionalChallenge = normalized.optionalChallengePolicy === 'force'
    || (normalized.optionalChallengePolicy === 'deterministic' && deterministicChallenge);
  const practiceCount = activities.filter((item) => item.phase === 'practice').length;
  if (coverage.stage === 'review' && offerOptionalChallenge && practiceCount < ADVENTURE_PHASE_RANGES.practice.max && activities.length < 13) {
    const challengeSeed = `${normalized.seed}:contextual-challenge`;
    const challenge = Object.freeze({
      ...createTabla1PracticeActivity({
        seed: challengeSeed,
        objective: normalized.objective,
        factor: reviewPending[0] || 1,
        index: activities.length - 1,
        phase: 'practice',
        kind: 'contextual-challenge',
        tabla1Stage: 'review'
      }),
      id: `tabla-1-challenge:${normalized.seed}:optional`,
      activityType: 'optional-challenge',
      optional: true,
      evaluable: false,
      reason: 'reto-contextual-opcional',
      selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'reto-contextual-opcional' })
    });
    const closingIndex = activities.findIndex((item) => item.phase === 'closing');
    activities.splice(closingIndex < 0 ? activities.length : closingIndex, 0, challenge);
    activities.forEach((act, idx) => {
      if (act.index !== idx) activities[idx] = Object.freeze({ ...act, index: idx });
    });
  }
  return activities;
}

export function generateAdventurePlan(input = {}) {
  const normalized = normalizeAdventureInput(input);
  if (normalized.includeTabla1Practice && normalized.table === 1) {
    const finalizedActivities = buildTabla1PracticeActivities(normalized);
    const counts = Object.fromEntries(ADVENTURE_PHASES.map((phase) => [phase, finalizedActivities.filter((item) => item.phase === phase).length]));
    const plan = {
      version: ADVENTURE_PLAN_VERSION,
      sessionId: input.sessionId || `cycle-${normalized.seed}`,
      cycleId: input.cycleId || input.sessionId || `cycle-${normalized.seed}`,
      seed: normalized.seed,
      table: 1,
      namespace: normalized.namespace,
      objective: normalized.objective,
      catalogVersion: normalized.catalogVersion,
      phases: ADVENTURE_PHASES,
      activities: finalizedActivities,
      counts,
      orientation: '1 grupos de b',
      durationGuidance: '5–10 minutos orientativos; sin cronómetro'
    };
    validateAdventurePlan(plan);
    return Object.freeze(clone(plan));
  }
  const activities = [];
  const excludedFamilies = normalized.includeMemory ? ['memoria-asociacion'] : [];
  for (const phase of ADVENTURE_PHASES) for (let index = 0; index < normalized.counts[phase]; index += 1) activities.push(activity({ phase, seed: normalized.seed, index: activities.length, table: normalized.table, objective: normalized.objective, previous: [...normalized.previousActivities, ...activities], evidence: normalized.evidence, history: normalized.history, excludedFamilies, b10: normalized.includeB10 }));
  if (normalized.includeGrouping) {
    const existingGroupingIndex = activities.findIndex((item) => item.family === 'agrupaciones' && item.phase === 'practice');
    if (existingGroupingIndex >= 0) {
      const existing = activities[existingGroupingIndex];
      activities[existingGroupingIndex] = Object.freeze({ ...existing, kind: 'practice', activityType: 'required', optional: false, evaluable: false, reason: 'agrupacion-obligatoria', selection: Object.freeze({ ...existing.selection, reason: 'agrupacion-obligatoria' }) });
    }
  }
  if (normalized.includeGrouping && !activities.some((item) => item.family === 'agrupaciones')) {
    const index = activities.findIndex((item) => item.phase === 'practice');
    if (index >= 0) {
      const generated = generateCatalogActivity({ family: 'agrupaciones', templateId: 'agrupaciones-template-1', grade: 'exploración visual', phase: 'entrenamiento', seed: `${normalized.seed}:grouping-opportunity`, objectiveContext: activityContext({ table: normalized.table, objective: normalized.objective, phase: 'entrenamiento', seed: `${normalized.seed}:grouping-opportunity`, b10: normalized.includeB10 }) });
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', activityType: 'required', optional: false, evaluable: false, reason: 'agrupacion-obligatoria', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'agrupacion-obligatoria' }) });
    }
  }
  if (normalized.includeRepeatedSums) {
    const practiceIndexes = activities.map((item, index) => item.phase === 'practice' ? index : -1).filter((index) => index >= 0);
    const slots = practiceIndexes.length >= 4
      ? practiceIndexes.slice(0, 3)
      : practiceIndexes.filter((index) => activities[index].family !== 'agrupaciones').slice(0, 3);
    for (const [variantIndex, index] of slots.entries()) {
      let generated;
      try {
        generated = generateCatalogActivity({ family: 'sumas-repetidas', templateId: `sumas-repetidas-template-${variantIndex + 1}`, grade: 'exploración visual', phase: 'entrenamiento', seed: `${normalized.seed}:b04:${variantIndex}`, objectiveContext: activityContext({ table: normalized.table, objective: normalized.objective, phase: 'entrenamiento', seed: `${normalized.seed}:b04:${variantIndex}`, b10: false }) });
      } catch (cause) {
        if (cause instanceof RangeError && normalized.table === 1) continue;
        throw cause;
      }
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', activityType: 'required', optional: false, reason: 'b04-sumas-repetidas', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'b04-sumas-repetidas' }) });
    }
    if (normalized.includeGrouping && practiceIndexes.length >= 4 && !practiceIndexes.some((index) => activities[index].family === 'agrupaciones')) {
      const index = practiceIndexes[3];
      const generated = generateCatalogActivity({ family: 'agrupaciones', templateId: 'agrupaciones-template-1', grade: 'exploración visual', phase: 'entrenamiento', seed: `${normalized.seed}:b04-grouping`, objectiveContext: activityContext({ table: normalized.table, objective: normalized.objective, phase: 'entrenamiento', seed: `${normalized.seed}:b04-grouping`, b10: normalized.includeB10 }) });
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', activityType: 'required', optional: false, evaluable: false, reason: 'agrupacion-obligatoria', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'agrupacion-obligatoria' }) });
    }
  }
  if (normalized.includePatterns) {
    const practiceIndexes = activities.map((item, index) => item.phase === 'practice' ? index : -1).filter((index) => index >= 0);
    const slots = practiceIndexes.slice(-3);
    for (const [variantIndex, index] of slots.entries()) {
      const generated = generateCatalogActivity({ family: 'patrones', templateId: `patrones-template-${variantIndex + 1}`, grade: variantIndex === 0 ? 'exploración visual' : variantIndex === 1 ? 'resolución con apoyo' : 'autónoma', phase: 'entrenamiento', seed: `${normalized.seed}:b05:${variantIndex}`, objectiveContext: activityContext({ table: normalized.table, objective: normalized.objective, phase: 'entrenamiento', seed: `${normalized.seed}:b05:${variantIndex}` }) });
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', optional: false, reason: 'b05-patrones', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'b05-patrones' }) });
    }
  }
  if (normalized.includeMemory) {
    const practiceIndexes = activities.map((item, index) => item.phase === 'practice' ? index : -1).filter((index) => index >= 0);
    const index = practiceIndexes.at(-1);
    if (index !== undefined) {
      const generated = generateCatalogActivity({ family: 'memoria-asociacion', templateId: 'memoria-asociacion-template-1', grade: 'exploración visual', phase: 'entrenamiento', seed: `${normalized.seed}:b06`, objectiveContext: activityContext({ table: normalized.table, objective: normalized.objective, phase: 'entrenamiento', seed: `${normalized.seed}:b06` }) });
      activities[index] = Object.freeze({ ...generated, interaction: 'memory-association-v1', index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', optional: false, reason: 'b06-memoria-asociacion', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'b06-memoria-asociacion' }) });
    }
  }
  if (normalized.includeB07) {
    const practiceIndexes = activities.map((item, index) => item.phase === 'practice' ? index : -1).filter((index) => index >= 0);
    for (const [templateIndex, index] of [0, 1].map((templateIndex, slot) => [templateIndex, practiceIndexes[slot]])) {
      if (index === undefined) continue;
      const templateId = `multiplicacion-template-${templateIndex + 2}`;
      const generated = generateCatalogActivity({ family: 'multiplicacion', templateId, grade: templateIndex === 0 ? 'exploración visual' : 'resolución con apoyo', phase: 'entrenamiento', seed: `${normalized.seed}:b07:${templateIndex}`, table: normalized.table, objectiveContext: activityContext({ table: normalized.table, objective: normalized.objective, phase: 'entrenamiento', seed: `${normalized.seed}:b07:${templateIndex}` }) });
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', optional: false, reason: 'b07-representacion-multiplicacion', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'b07-representacion-multiplicacion' }) });
    }
  }
  if (normalized.includeTabla1Scene && normalized.table === 1 && activities.length > 0) {
    activities[0] = Object.freeze({
      catalogVersion: ACTIVITY_CATALOG_VERSION,
      id: `tabla-1-scene:${normalized.seed}:1`,
      family: 'tabla-1-scene',
      templateId: 'tabla-1-scene-v1',
      grade: 'exploración visual',
      phase: 'warming',
      seed: `${normalized.seed}:0:1`,
      mechanics: Object.freeze(['repartir', 'seleccionar', 'conectar']),
      payload: Object.freeze({ version: 'tabla-1-scene.v1', table: 1, groups: 3, targetGroups: 5, transferGroups: 4 }),
      text: 'Pon una en cada canasta',
      audio_id: 'adv_groups_build_instruction',
      solution: 4,
      index: 0,
      objective: normalized.objective,
      table: 1,
      kind: 'discovery',
      activityType: 'required',
      optional: false,
      interaction: 'tabla-1-scene-v1',
      evaluable: true,
      provenance: 'practice',
      reason: 'tabla-1-escena-reutilizable',
      selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'warming', objective: normalized.objective, reason: 'tabla-1-escena-reutilizable' })
    });
  }
  if (normalized.includeB10) {
    const practiceIndexes = activities.map((item, index) => item.phase === 'practice' ? index : -1).filter((index) => index >= 0);
    const b10Families = ['agrupaciones', 'sumas-repetidas', 'multiplicacion'];
    const b10Grades = ['exploración visual', 'resolución con apoyo', 'autónoma'];
    const b10Templates = ['agrupaciones-template-1', 'sumas-repetidas-template-1', 'multiplicacion-template-2'];
    for (const [slot, index] of practiceIndexes.slice(0, 3).entries()) {
      const family = b10Families[slot];
      let generated;
      try {
        generated = generateCatalogActivity({ family, templateId: b10Templates[slot], grade: b10Grades[slot], phase: 'entrenamiento', seed: `${normalized.seed}:b10:${slot}`, objectiveContext: activityContext({ table: normalized.table, objective: normalized.objective, phase: 'entrenamiento', seed: `${normalized.seed}:b10:${slot}`, b10: true }) });
      } catch (cause) {
        // En tabla 1 la suma repetida no puede conservar su objetivo dirigido.
        // Sustituir el slot por otra familia válida evita dejar una actividad
        // previa o ambigua en el plan, manteniendo selección y objetivo estables.
        if (cause instanceof RangeError && family === 'sumas-repetidas') {
          const fallbackFamilies = ['agrupaciones', 'multiplicacion'];
          const fallbackTemplates = ['agrupaciones-template-1', 'multiplicacion-template-2'];
          const fallback = fallbackFamilies.map((fallbackFamily, fallbackIndex) => {
            try {
              return generateCatalogActivity({ family: fallbackFamily, templateId: fallbackTemplates[fallbackIndex], grade: b10Grades[slot], phase: 'entrenamiento', seed: `${normalized.seed}:b10:${slot}:fallback:${fallbackIndex}`, objectiveContext: activityContext({ table: normalized.table, objective: normalized.objective, phase: 'entrenamiento', seed: `${normalized.seed}:b10:${slot}:fallback:${fallbackIndex}`, b10: true }) });
            } catch (fallbackCause) {
              if (fallbackCause instanceof RangeError) return null;
              throw fallbackCause;
            }
          }).find(Boolean);
          if (!fallback) throw cause;
          generated = fallback;
        } else {
          throw cause;
        }
      }
      activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', optional: false, reason: 'b10-grado-representacion', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'b10-grado-representacion' }) });
    }
    if (normalized.includeRepeatedSums && practiceIndexes.length >= 6) {
      for (const [variantIndex, index] of practiceIndexes.slice(3, 6).entries()) {
        const generated = generateCatalogActivity({
          family: 'sumas-repetidas', templateId: `sumas-repetidas-template-${variantIndex + 1}`, grade: 'exploración visual',
          phase: 'entrenamiento', seed: `${normalized.seed}:b04-legacy:${variantIndex}`,
          objectiveContext: activityContext({ table: normalized.table, objective: normalized.objective, phase: 'entrenamiento', seed: `${normalized.seed}:b04-legacy:${variantIndex}`, b10: false })
        });
        activities[index] = Object.freeze({ ...generated, index, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'practice', activityType: 'required', optional: false, reason: 'b04-sumas-repetidas', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'b04-sumas-repetidas' }) });
      }
    }
    if (normalized.includeTabla1Scene && normalized.table === 1 && practiceIndexes.length >= 2) {
      const firstPracticeIndex = practiceIndexes[0];
      const secondPracticeIndex = practiceIndexes[1];
      activities[firstPracticeIndex] = Object.freeze({
        catalogVersion: ACTIVITY_CATALOG_VERSION,
        id: `tabla-1-commute:${normalized.seed}:1`,
        family: 'tabla-1-commute',
        templateId: 'tabla-1-commute-v1',
        grade: 'exploración visual',
        phase: 'practice',
        seed: `${normalized.seed}:commute:1`,
        mechanics: Object.freeze(['repartir', 'juntar', 'predecir', 'emparejar']),
        payload: Object.freeze({ version: 'tabla-1-commute.v1', table: 1, quantity: 6, transferQuantity: 4 }),
        text: 'Pon una manzana en cada plato',
        audio_id: 'adv_groups_build_instruction',
        solution: 6,
        index: firstPracticeIndex,
        objective: normalized.objective,
        table: 1,
        kind: 'practice',
        activityType: 'required',
        optional: false,
        interaction: 'tabla-1-commute-v1',
        evaluable: true,
        provenance: 'practice',
        reason: 'tabla-1-commute-6x1-1x6',
        selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'tabla-1-commute-6x1-1x6' })
      });
      activities.splice(secondPracticeIndex, 1);
      activities.forEach((act, idx) => {
        if (act.index !== idx) activities[idx] = Object.freeze({ ...act, index: idx });
      });
    }
  }
  const deterministicChallenge = hash(`${normalized.seed}:optional-challenge:${normalized.objective}`) % 4 === 0;
  const offerOptionalChallenge = normalized.optionalChallengePolicy === 'force'
    || (normalized.optionalChallengePolicy === 'deterministic' && deterministicChallenge);
  const practiceCount = activities.filter((item) => item.phase === 'practice').length;
  if (offerOptionalChallenge && practiceCount < ADVENTURE_PHASE_RANGES.practice.max && activities.length < 13 && !activities.some((item) => item.kind === 'contextual-challenge')) {
    const challengeSeed = `${normalized.seed}:contextual-challenge`;
    const previousPractice = activities.filter((item) => item.phase === 'practice').at(-1) || null;
    const firstClosing = activities.find((item) => item.phase === 'closing') || null;
    const multiplicationTemplates = ACTIVITY_CATALOG.find((family) => family.family === 'multiplicacion').templates
      .filter((template) => ['multiplicacion-template-2', 'multiplicacion-template-3'].includes(template.id));
    const challengeCandidates = multiplicationTemplates.filter((template) => (
      template.id !== previousPractice?.templateId
      && template.mechanics[0] !== previousPractice?.mechanics?.[0]
      && template.id !== firstClosing?.templateId
      && template.mechanics[0] !== firstClosing?.mechanics?.[0]
    ));
    if (challengeCandidates.length) {
      const challengeTemplate = choose(`${challengeSeed}:template`, challengeCandidates);
      const generated = generateCatalogActivity({
        family: 'multiplicacion', templateId: challengeTemplate.id, grade: 'exploración visual', phase: 'entrenamiento',
        seed: challengeSeed, objectiveContext: activityContext({ table: normalized.table, objective: normalized.objective, phase: 'entrenamiento', seed: challengeSeed, b10: normalized.includeB10 })
      });
      const challenge = Object.freeze({ ...generated, phase: 'practice', objective: normalized.objective, table: normalized.table, kind: 'contextual-challenge', activityType: 'optional-challenge', optional: true, evaluable: false, reason: 'reto-contextual-opcional', selection: Object.freeze({ seed: normalized.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: normalized.objective, reason: 'reto-contextual-opcional' }) });
      const closingIndex = activities.findIndex((item) => item.phase === 'closing');
      activities.splice(closingIndex < 0 ? activities.length : closingIndex, 0, challenge);
    }
  }
  const finalizedActivities = activities.map((item, index) => Object.freeze({ ...item, index, activityType: item.activityType || (item.optional ? 'optional-challenge' : 'required'), evaluable: item.family === 'agrupaciones' && item.activityType !== 'optional-challenge' ? false : (item.evaluable ?? !item.optional), provenance: item.provenance || 'practice' }));
  const counts = Object.fromEntries(ADVENTURE_PHASES.map((phase) => [phase, finalizedActivities.filter((item) => item.phase === phase).length]));
  const plan = { version: ADVENTURE_PLAN_VERSION, sessionId: input.sessionId || `cycle-${normalized.seed}`, cycleId: input.cycleId || input.sessionId || `cycle-${normalized.seed}`, seed: normalized.seed, table: normalized.table, namespace: normalized.namespace, objective: normalized.objective, catalogVersion: normalized.catalogVersion, phases: ADVENTURE_PHASES, activities: finalizedActivities, counts, orientation: `${normalized.table} grupos de b`, durationGuidance: '5–10 minutos orientativos; sin cronómetro' };
  validateAdventurePlan(plan);
  return Object.freeze(clone(plan));
}

export function recordAdventureEvidence(previous = [], input = {}) {
  const activity = input.activity || null;
  const compatible = activity ? isAdventureActivityCompatibleWithObjective(activity, { table: input.table ?? activity.table, objective: input.objective ?? activity.objective }) : input.compatible !== false;
  const provenance = input.provenance || activity?.provenance || 'practice';
  const evaluable = input.evaluable !== false && activity?.evaluable !== false;
  const hintsUsed = Number.isInteger(input.hintsUsed) ? Math.max(0, input.hintsUsed) : 0;
  const representationHelped = input.representationHelped === true || (typeof input.representation === 'object' && input.representation?.helped === true);
  const assisted = input.assisted === true || hintsUsed > 0 || representationHelped;
  const attempt = Number.isInteger(input.attempt) && input.attempt > 0 ? input.attempt : 1;
  const id = input.id || `${input.cycleId || 'cycle'}:${input.activityId || activity?.id || 'activity'}:${attempt}`;
  const existing = previous.find((item) => item?.id === id);
  // Re-emitting the same submission is a no-op. A later attempt has a new
  // stable key and inherits the immutable result of attempt one.
  if (existing) return clone(previous);
  const firstAttempt = previous.find((item) => item?.cycleId === (input.cycleId || null)
    && item?.activityId === (input.activityId || activity?.id || null)
    && item?.attempt === 1);
  const firstAttemptCorrect = attempt === 1
    ? (typeof input.firstAttemptCorrect === 'boolean' ? input.firstAttemptCorrect : input.correct === true)
    : firstAttempt ? firstAttempt.firstAttemptCorrect === true : Boolean(input.firstAttemptCorrect);
  const accredited = compatible && evaluable && provenance !== 'review' && !assisted && hintsUsed === 0 && !representationHelped && firstAttemptCorrect;
  const entry = { id, activityId: input.activityId || activity?.id || null, attempt, objective: input.objective || activity?.objective || null, factor: Number.isInteger(input.factor) ? input.factor : (activity?.payload?.b ?? null), cycleId: input.cycleId || null, format: input.format || 'visual', firstAttemptCorrect, hintsUsed, representation: input.representation || null, assisted, provenance, evaluable, accredited, result: input.result || (input.correct === true ? 'correct' : 'incorrect'), occurredAtLocal: input.occurredAtLocal || new Date().toISOString() };
  return [...clone(previous), entry];
}

export function evaluateAdventureMastery(evidence = [], objective) {
  const opportunities = evidence.filter((item) => item?.objective === objective && item.assisted !== true && item.accredited !== false && item.firstAttemptCorrect === true && item.hintsUsed === 0 && item.result === 'correct');
  const cycles = new Set(opportunities.map((item) => item.cycleId).filter(Boolean));
  const formats = new Set(opportunities.map((item) => item.format).filter(Boolean));
  const recent = opportunities.slice(-4);
  return Object.freeze({ eligible: recent.length >= 3 && formats.size >= 2 && cycles.size >= 2, autonomous: recent.length, formats: formats.size, cycles: cycles.size, required: { opportunities: 3, formats: 2, cycles: 2 }, pending: { opportunities: Math.max(0, 3 - recent.length), formats: Math.max(0, 2 - formats.size), cycles: Math.max(0, 2 - cycles.size) } });
}

export function chooseAdventureSupport({ consecutiveErrors = 0, helpRequested = false, hintUsed = false, hintDismissed = false, alternativeOffered = false, seed = 'support', previousRepresentation = 'groups' } = {}) {
  const hintOffered = !hintUsed && !hintDismissed && consecutiveErrors >= 2;
  const offerAlternative = hintUsed && !alternativeOffered && consecutiveErrors >= 3;
  const representations = ['groups', 'sum', 'count', 'array'].filter((value) => value !== previousRepresentation);
  const kind = offerAlternative ? 'alternative-representation' : hintOffered || helpRequested ? 'guided-help' : null;
  const reason = helpRequested ? 'solicitud-explicita' : offerAlternative ? 'fallo-posterior-a-pista' : hintOffered ? 'dos-errores-consecutivos' : 'sin-disparador';
  return Object.freeze({ offered: Boolean(kind), optional: true, phase: 'practice', kind, representation: kind ? choose(seed, representations) : previousRepresentation, reason, penalized: false, hintOffered, alternativeOffered: offerAlternative });
}

export function evaluateAdventureProgression({ table = 1, grade = 1, evidence = [], prerequisitesSatisfied = true } = {}) {
  const recent = evidence.filter((item) => item?.objective && item.assisted !== true && item.accredited !== false && item.representation?.helped !== true && item.firstAttemptCorrect === true && item.hintsUsed === 0 && item.result === 'correct').slice(-2);
  const autonomousStreak = recent.length === 2 && recent.every((item, index) => index === 0 || item.cycleId !== recent[index - 1].cycleId) ? 2 : 0;
  const mastery = evaluateAdventureMastery(evidence, evidence.at(-1)?.objective);
  const canAdvance = prerequisitesSatisfied === true && autonomousStreak >= 2 && (mastery.eligible || evidence.length === 0);
  return Object.freeze({ canAdvance, grade: canAdvance ? Math.min(3, Number(grade) + 1) : Number(grade), table: Math.min(10, Number(table)), nextTable: canAdvance && Number(table) < 10 ? Number(table) + 1 : null, autonomousStreak, unlocksPreserved: true, starsAffectDomain: false });
}

export function summarizeAdventureSession(session) {
  const plan = session?.plan;
  const state = session?.state;
  const cycleId = plan?.cycleId || null;
  const activities = Array.isArray(plan?.activities) ? plan.activities : [];
  const seenRequired = new Set();
  const requiredActivities = [];
  for (const act of activities) {
    if (!act || act.optional || act.activityType === 'optional-challenge' || !act.id || seenRequired.has(act.id)) continue;
    seenRequired.add(act.id);
    requiredActivities.push(act);
  }
  const optionalIds = new Set(
    activities
      .filter((act) => act && (act.optional || act.activityType === 'optional-challenge') && act.id)
      .map((act) => act.id)
  );
  const evidence = (Array.isArray(state?.evidence) ? state.evidence : [])
    .filter((entry) => entry && (!cycleId || entry.cycleId === cycleId));
  const activityStates = state?.activityStates && typeof state.activityStates === 'object' ? state.activityStates : {};

  let completedRequired = 0;
  let firstAttemptCorrect = 0;
  let firstAttemptReliable = true;

  for (const act of requiredActivities) {
    const actEvidence = evidence.filter((entry) => entry.activityId === act.id);
    const hasCorrectEvidence = actEvidence.some((entry) => entry.result === 'correct');
    const stateConfirmed = activityStates[act.id]?.status === 'correct';
    if (!hasCorrectEvidence && !stateConfirmed) continue;
    completedRequired += 1;
    const attemptOneCorrect = actEvidence.find((entry) => entry.attempt === 1 && entry.result === 'correct');
    if (attemptOneCorrect && typeof attemptOneCorrect.firstAttemptCorrect === 'boolean') {
      if (attemptOneCorrect.firstAttemptCorrect === true) firstAttemptCorrect += 1;
    } else if (actEvidence.some((entry) => entry.attempt === 1 && entry.result === 'incorrect')) {
      // Falló en el intento 1 y luego corrigió: completado, no primer intento.
    } else if (actEvidence.some((entry) => entry.firstAttemptCorrect === false)) {
      // Marcado explícito de error previo sin intento 1 correcto.
    } else {
      firstAttemptReliable = false;
    }
  }

  let skippedOptional = 0;
  for (const optId of optionalIds) {
    const isSkipped = activityStates[optId]?.skipped === true
      || evidence.some((entry) => entry.activityId === optId && (entry.skipped === true || entry.result === 'skipped'));
    if (isSkipped) skippedOptional += 1;
  }

  const hasReliableEvidence = completedRequired > 0;
  return Object.freeze({
    mode: 'adventure',
    completedRequired,
    totalRequired: requiredActivities.length,
    firstAttemptCorrect: hasReliableEvidence && firstAttemptReliable ? firstAttemptCorrect : null,
    skippedOptional,
    hasReliableEvidence
  });
}

export function audioFallback({ url = null, audio_id = null, locale = 'es', error = 'missing' } = {}) { return Object.freeze({ url, audio_id, locale, error: String(error), textFallback: true }); }
