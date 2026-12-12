/**
 * AI-05 local achievement and cosmetic reward engine.
 *
 * This module consumes confirmed adventure-cycle events only. It deliberately
 * does not import progression, learning-history, metrics, audio, or network
 * code: those domains remain the source of truth for their own state.
 */

export const REWARDS_SCHEMA_VERSION = 1;
export const REWARDS_STORAGE_PREFIX = 'multiplo_rewards_v1_';
export const REWARD_PERSISTENCE_WARNING_KEY = 'rewards.persistence.warning';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const clone = (value) => typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));
const isRecord = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const unique = (values) => [...new Set((Array.isArray(values) ? values : []).filter((value) => typeof value === 'string' && value))];

const REWARD_REPRESENTATIONS = new Set(['groups', 'sum', 'count', 'array']);

/**
 * Deriva evidencia del ciclo desde decisiones y estados ya confirmados por la
 * ronda/orquestador. No traduce modalidades editoriales a representaciones.
 */
export function deriveCycleRewardEvidence({ questions = [], session = null } = {}) {
  const safeQuestions = Array.isArray(questions) ? questions : [];
  const representations = new Set();
  const addRepresentation = (value) => {
    if (REWARD_REPRESENTATIONS.has(value)) representations.add(value);
  };
  for (const question of safeQuestions) {
    addRepresentation(question?.adaptive?.representation);
    addRepresentation(question?.adaptiveSupport?.representation);
    addRepresentation(question?.support?.reinforcement?.representation?.strategy);
    addRepresentation(question?.firstErrorFeedback?.correct?.strategy);
  }

  const activities = Array.isArray(session?.plan?.activities) ? session.plan.activities : [];
  const patternActivities = activities.filter((activity) => activity?.family === 'patrones');
  const objectives = new Set(activities.map((activity) => activity?.objective).filter(Boolean));
  for (const question of safeQuestions) {
    const objective = Number.isInteger(question?.a) && Number.isInteger(question?.b)
      ? `${question.a}x${question.b}` : null;
    if (objective) objectives.add(objective);
  }

  const reinforcement = safeQuestions.some((question) => (
    question?.support?.reinforcement
    && question?.support?.returnedFromReinforcement === true
  ));

  return Object.freeze({
    representations: [...representations],
    reinforcement,
    pattern: patternActivities.length > 0,
    varied: objectives.size > 1 || representations.size > 1
  });
}

export const ACHIEVEMENT_CATALOG = Object.freeze([
  Object.freeze({ id: 'achievement.first-cycle', condition: 'first-cycle', accessoryId: 'accessory.glasses', accessory: 'gafas', title: 'Primer ciclo' }),
  Object.freeze({ id: 'achievement.three-representations', condition: 'three-representations', accessoryId: 'accessory.hat', accessory: 'sombrero', title: 'Tres representaciones' }),
  Object.freeze({ id: 'achievement.reinforcement-after-difficulty', condition: 'reinforcement-after-difficulty', accessoryId: 'accessory.shoes', accessory: 'zapatos', title: 'Refuerzo tras dificultad' }),
  Object.freeze({ id: 'achievement.patterns-two-cycles', condition: 'patterns-two-cycles', accessoryId: 'accessory.cape', accessory: 'capa', title: 'Patrones en dos ciclos' }),
  Object.freeze({ id: 'achievement.five-varied-cycles', condition: 'five-varied-cycles', accessoryId: 'accessory.suit', accessory: 'armadura/traje', title: 'Cinco ciclos variados' })
]);

export const ACCESSORY_CATALOG = Object.freeze([
  Object.freeze({ id: 'accessory.glasses', slot: 'face', title: 'gafas' }),
  Object.freeze({ id: 'accessory.hat', slot: 'head', title: 'sombrero' }),
  Object.freeze({ id: 'accessory.shoes', slot: 'feet', title: 'zapatos' }),
  Object.freeze({ id: 'accessory.cape', slot: 'back', title: 'capa' }),
  Object.freeze({ id: 'accessory.suit', slot: 'body', title: 'armadura/traje' })
]);

export const REWARD_CATALOG = Object.freeze({ version: 'rewards-1', achievements: ACHIEVEMENT_CATALOG, accessories: ACCESSORY_CATALOG });

function namespaceKey(namespace) {
  if (namespace === 'guest') return 'guest';
  if (!UUID_RE.test(String(namespace))) throw new TypeError('El namespace de recompensas debe ser guest o UUID.');
  return `profile:${namespace}`;
}

function emptyState(namespace = 'guest') {
  return {
    version: REWARDS_SCHEMA_VERSION,
    catalogVersion: REWARD_CATALOG.version,
    namespace,
    achievements: {},
    badges: [],
    accessories: {},
    cosmeticStars: [],
    processedEventKeys: [],
    conditionEvidence: { cycleIds: [], representations: [], patternCycleIds: [], variedCycleIds: [], firstCycleId: null, reinforcementEventIds: [] }
  };
}

export function createEmptyRewardState(namespace = 'guest') { return clone(emptyState(namespace)); }

export function migrateRewardState(input, namespace = 'guest') {
  const base = emptyState(namespace);
  if (!isRecord(input) || input.version !== REWARDS_SCHEMA_VERSION) return base;
  const migrated = { ...base, ...clone(input), namespace };
  migrated.achievements = isRecord(input.achievements) ? { ...input.achievements } : {};
  migrated.badges = unique(input.badges);
  migrated.accessories = isRecord(input.accessories) ? { ...input.accessories } : {};
  migrated.cosmeticStars = Array.isArray(input.cosmeticStars) ? clone(input.cosmeticStars) : [];
  migrated.processedEventKeys = unique(input.processedEventKeys);
  migrated.conditionEvidence = { ...base.conditionEvidence, ...(isRecord(input.conditionEvidence) ? clone(input.conditionEvidence) : {}) };
  for (const key of ['cycleIds', 'representations', 'patternCycleIds', 'variedCycleIds', 'reinforcementEventIds']) migrated.conditionEvidence[key] = unique(migrated.conditionEvidence[key]);
  return migrated;
}

function eventKey(event) {
  const key = event?.id ?? event?.eventId ?? event?.idempotencyKey;
  return typeof key === 'string' && key.trim() ? key.trim() : null;
}

function confirmed(event) { return event?.confirmed === true || event?.status === 'confirmed' || event?.state === 'confirmed'; }
function eventType(event) { return String(event?.type ?? event?.eventType ?? '').toLowerCase().replace(/[_\.]+/g, '-'); }
function cycleId(event) { return event?.cycleId ?? event?.payload?.cycleId ?? null; }

export function evaluateRewardConditions(state, event) {
  const evidence = state?.conditionEvidence || emptyState().conditionEvidence;
  const type = eventType(event);
  const id = eventKey(event);
  const cycle = cycleId(event);
  const representations = unique(event?.representations ?? event?.payload?.representations ?? (event?.representation ? [event.representation] : []));
  const firstCycle = type === 'cycle-completed' || type === 'cycle-finished' || type === 'session-finished';
  const reinforcement = ['reinforcement-completed', 'reinforcement-after-difficulty', 'refuerzo-tras-dificultad'].includes(type)
    || (type === 'cycle-completed' && event?.afterDifficulty === true);
  const pattern = ['pattern-cycle-completed', 'patterns-cycle-completed', 'patrones-ciclo-completado'].includes(type)
    || (type === 'cycle-completed' && event?.patternCycle === true);
  const varied = (type === 'cycle-completed' || type === 'cycle-finished') && event?.varied === true;
  return {
    'achievement.first-cycle': firstCycle && !state.achievements['achievement.first-cycle'],
    'achievement.three-representations': new Set(evidence.representations).size >= 3 && !state.achievements['achievement.three-representations'],
    'achievement.reinforcement-after-difficulty': reinforcement && !state.achievements['achievement.reinforcement-after-difficulty'],
    'achievement.patterns-two-cycles': pattern && new Set(evidence.patternCycleIds).size >= 2 && !state.achievements['achievement.patterns-two-cycles'],
    'achievement.five-varied-cycles': varied && new Set(evidence.variedCycleIds).size >= 5 && !state.achievements['achievement.five-varied-cycles']
  };
}

function updateEvidence(state, event) {
  const evidence = state.conditionEvidence;
  const type = eventType(event); const cycle = cycleId(event);
  const representations = unique(event?.representations ?? event?.payload?.representations ?? (event?.representation ? [event.representation] : []));
  if ((type === 'cycle-completed' || type === 'cycle-finished' || type === 'session-finished') && cycle && !evidence.cycleIds.includes(cycle)) evidence.cycleIds.push(cycle);
  for (const representation of representations) if (!evidence.representations.includes(representation)) evidence.representations.push(representation);
  if (['pattern-cycle-completed', 'patterns-cycle-completed', 'patrones-ciclo-completado'].includes(type) && cycle && !evidence.patternCycleIds.includes(cycle)) evidence.patternCycleIds.push(cycle);
  if ((type === 'cycle-completed' || type === 'cycle-finished') && event?.patternCycle === true && cycle && !evidence.patternCycleIds.includes(cycle)) evidence.patternCycleIds.push(cycle);
  if ((type === 'cycle-completed' || type === 'cycle-finished') && event?.varied === true && cycle && !evidence.variedCycleIds.includes(cycle)) evidence.variedCycleIds.push(cycle);
  if (eventType(event) === 'reinforcement-completed' || eventType(event) === 'reinforcement-after-difficulty' || eventType(event) === 'refuerzo-tras-dificultad') if (eventKey(event) && !evidence.reinforcementEventIds.includes(eventKey(event))) evidence.reinforcementEventIds.push(eventKey(event));
  if (!evidence.firstCycleId && (type === 'cycle-completed' || type === 'cycle-finished' || type === 'session-finished')) evidence.firstCycleId = cycle;
}

export function processRewardEvent(state, event, { now = () => new Date().toISOString() } = {}) {
  const next = migrateRewardState(state, state?.namespace || 'guest');
  const key = eventKey(event);
  if (!key || !confirmed(event)) return { state: next, granted: [], ignored: 'unconfirmed-or-missing-id' };
  if (next.processedEventKeys.includes(key)) return { state: next, granted: [], ignored: 'duplicate-event' };
  updateEvidence(next, event);
  const conditions = evaluateRewardConditions(next, event);
  const granted = [];
  for (const achievement of ACHIEVEMENT_CATALOG) {
    if (!conditions[achievement.id] || next.achievements[achievement.id]) continue;
    const record = { achievementId: achievement.id, accessoryId: achievement.accessoryId, grantedAt: now(), eventId: key };
    next.achievements[achievement.id] = record;
    next.badges.push(achievement.id);
    next.accessories[achievement.accessoryId] = record;
    granted.push(clone(record));
  }
  next.processedEventKeys.push(key);
  return { state: next, granted, ignored: null };
}

export function addCosmeticStars(state, stars, { source = 'cycle', now = () => new Date().toISOString() } = {}) {
  const next = migrateRewardState(state, state?.namespace || 'guest');
  const count = Math.max(0, Number.isInteger(stars) ? stars : 0);
  for (let index = 0; index < count; index += 1) next.cosmeticStars.push({ id: `${source}:${next.cosmeticStars.length + 1}`, source, grantedAt: now() });
  return next;
}

export function createRewardStore({ storage = globalThis.localStorage, namespace = 'guest', onWarning = () => {} } = {}) {
  const key = `${REWARDS_STORAGE_PREFIX}${namespaceKey(namespace)}`;
  let memory = emptyState(namespace);
  let persistent = typeof storage?.getItem === 'function' && typeof storage?.setItem === 'function';
  const warnPersistence = () => onWarning(REWARD_PERSISTENCE_WARNING_KEY);
  if (!persistent) warnPersistence();
  const read = () => {
    try {
      if (!persistent) return clone(memory);
      if (typeof storage?.getItem !== 'function') return clone(memory);
      const raw = storage?.getItem?.(key);
      if (!raw) return migrateRewardState(memory, namespace);
      memory = migrateRewardState(JSON.parse(raw), namespace); return clone(memory);
    } catch (_) { persistent = false; warnPersistence(); return clone(memory); }
  };
  const write = (next) => {
    memory = migrateRewardState(next, namespace);
    if (!persistent || typeof storage?.setItem !== 'function') { persistent = false; return false; }
    try { storage.setItem(key, JSON.stringify(memory)); return true; } catch (_) { persistent = false; warnPersistence(); return false; }
  };
  read();
  return Object.freeze({ key, namespace, read, isPersistent: () => persistent, process: (event, options) => { const result = processRewardEvent(read(), event, options); write(result.state); return { ...result, state: clone(result.state), persistent }; }, addCosmeticStars: (stars, options) => { const next = addCosmeticStars(read(), stars, options); write(next); return { state: clone(next), persistent }; }, clear: () => { memory = emptyState(namespace); try { storage?.removeItem?.(key); } catch (_) { persistent = false; } } });
}
