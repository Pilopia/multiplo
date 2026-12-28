/** Recuperación local de sesiones de práctica (#17). No usa red ni servicios externos. */
import { createCheckpointStore, MAX_JSON_BYTES, PROGRESS_PRODUCT_ID } from './progress-sync.js';
import { isCanonicalProfileId } from './auth-context.js';
import { ADVENTURE_PLAN_VERSION, ADVENTURE_PHASES, validateAdventurePlan } from './adventure-orchestrator.js';

import { isAppleQuest, solvedAppleQuest, validAppleQuest } from './mundo-manzana-huerto.js';
import { appleReviewFactsForRecovery, appleReviewQuestion, appleSeries, isRiverLayout, isSingleAppleLayout, PLATE_LIMIT, validBasketPositions, solvedBasketComparison } from './mundo-manzana-early.js';

export const SESSION_CHECKPOINT_VERSION = 2;
export const SESSION_PHASES = Object.freeze(['warming', 'practice', 'reinforcement', 'closing']);
export const SESSION_STATE_MAX_BYTES = MAX_JSON_BYTES;

const record = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const clone = (value) => structuredClone(value);
const bytes = (value) => new TextEncoder().encode(JSON.stringify(value)).byteLength;
const id = (prefix = 'session') => globalThis.crypto?.randomUUID?.() || `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
const error = (message, code = 'invalid-checkpoint') => Object.assign(new TypeError(message), { code });

export function validateSessionPlan(plan) {
  if (!record(plan) || typeof plan.sessionId !== 'string' || !plan.sessionId || typeof plan.seed !== 'string' || !plan.seed || !Number.isInteger(plan.table) || plan.table < 1 || plan.table > 10 || !Array.isArray(plan.activities)) throw error('Plan de sesión inválido.');
  if (plan.version === 1) {
    if (plan.activities.length !== 4 || (plan.phases && JSON.stringify(plan.phases) !== JSON.stringify(SESSION_PHASES))) throw error('Plan v1 incompatible.', 'incompatible-version');
    return plan;
  }
  if (plan.version !== ADVENTURE_PLAN_VERSION) throw error('Versión de plan incompatible.', 'incompatible-version');
  try { validateAdventurePlan(plan); } catch (cause) { throw error(cause.message, 'invalid-adventure-plan'); }
  return plan;
}

export function validateSessionState(state, version = SESSION_CHECKPOINT_VERSION) {
  const phases = version === 1 ? SESSION_PHASES : ADVENTURE_PHASES;
  const maxActivity = version === 1 ? 4 : 13;
  if (!record(state) || !phases.includes(state.phase) || !Number.isInteger(state.activityIndex) || state.activityIndex < 0 || state.activityIndex > maxActivity || !Number.isInteger(state.roundIndex) || state.roundIndex < 0 || !Array.isArray(state.attempts) || !Array.isArray(state.resolvedQuestionIndexes)) throw error('Estado de sesión inválido.');
  if (state.activityStates !== undefined && !record(state.activityStates)) throw error('activityStates inválido.');
  if (state.confirmedInteractions !== undefined && (!Array.isArray(state.confirmedInteractions) || !state.confirmedInteractions.every((entry) => typeof entry === 'string'))) throw error('confirmedInteractions inválido.');
  if (state.contextGeneration !== undefined && !Number.isInteger(state.contextGeneration)) throw error('contextGeneration inválido.');
  if (state.operationSequence !== undefined && (!Number.isInteger(state.operationSequence) || state.operationSequence < 0)) throw error('operationSequence inválido.');
  if (bytes(state) > SESSION_STATE_MAX_BYTES) throw error('state supera el límite de 16384 bytes.', 'state-too-large');
  return state;
}

export function validateSessionCheckpoint(checkpoint) {
  if (!record(checkpoint) || ![1, SESSION_CHECKPOINT_VERSION].includes(checkpoint.version) || typeof checkpoint.sessionId !== 'string' || !checkpoint.sessionId || typeof checkpoint.namespace !== 'string' || !record(checkpoint.state) || !record(checkpoint.plan)) throw error('Checkpoint inválido.');
  if (checkpoint.namespace !== 'guest' && !isCanonicalProfileId(checkpoint.namespace)) throw error('Namespace de checkpoint inválido.');
  if (checkpoint.namespace === 'guest' && checkpoint.profileId !== null) throw error('El invitado no puede tener profileId.');
  if (checkpoint.namespace !== 'guest' && !isCanonicalProfileId(checkpoint.profileId)) throw error('profileId inválido.');
  if (checkpoint.cycleId !== undefined && checkpoint.cycleId !== checkpoint.sessionId) throw error('cycleId fuera de la sesión.');
  if (checkpoint.productId !== undefined && checkpoint.productId !== PROGRESS_PRODUCT_ID) throw error('Producto de checkpoint inválido.');
  if (checkpoint.terminal !== undefined && typeof checkpoint.terminal !== 'boolean') throw error('terminal inválido.');
  validateSessionPlan(checkpoint.plan);
  if (checkpoint.plan.sessionId !== checkpoint.sessionId) throw error('Plan fuera de la sesión.');
  validateSessionState(checkpoint.state, checkpoint.version);
  if (checkpoint.terminal === true) throw error('Checkpoint terminal.', 'terminal');
  return checkpoint;
}

function defaultState() {
  return { phase: 'warming', activityIndex: 0, roundIndex: 0, currentActivity: 0, seed: null, attempts: [], firstAttempt: [], hints: [], audio: { enabled: true }, review: [], activeSeconds: 0, resolvedQuestionIndexes: [], evidence: [], pendingOperations: [], idempotency: {}, events: {}, consecutiveErrors: 0, activityStates: {}, confirmedInteractions: [], operationSequence: 0, contextGeneration: 0 };
}

function migrateV1Checkpoint(checkpoint) {
  const activities = checkpoint.plan.activities.map((item, index) => ({
    ...clone(item), id: item.id || `${checkpoint.sessionId}:legacy:${index}`, index,
    phase: item.phase === 'reinforcement' ? 'practice' : (item.phase === 'closing' ? 'closing' : index === 0 ? 'warming' : index === checkpoint.plan.activities.length - 1 ? 'closing' : 'practice'),
    reason: item.reason || 'compatibilidad-v1', audio_id: item.audio_id || 'adv_mechanic_keyboard',
    selection: item.selection || { seed: checkpoint.plan.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: `tabla-${checkpoint.plan.table}`, reason: 'compatibilidad-v1' }
  }));
  if (activities.filter((item) => item.phase === 'practice').length < 3) activities.push({ id: `${checkpoint.sessionId}:legacy:compatibility-practice`, index: activities.length, phase: 'practice', reason: 'compatibilidad-v1', audio_id: 'adv_mechanic_keyboard', selection: { seed: checkpoint.plan.seed, version: ADVENTURE_PLAN_VERSION, phase: 'practice', objective: `tabla-${checkpoint.plan.table}`, reason: 'compatibilidad-v1' }, family: 'compatibilidad', provenance: 'legacy', activityType: 'optional-challenge', optional: true, evaluable: false });
  activities.forEach((item, index) => { item.index = index; });
  const plan = { ...clone(checkpoint.plan), version: ADVENTURE_PLAN_VERSION, phases: ADVENTURE_PHASES, activities, counts: { warming: 1, practice: 3, closing: 1 }, objective: checkpoint.plan.objective || `tabla-${checkpoint.plan.table}` };
  return { ...clone(checkpoint), version: SESSION_CHECKPOINT_VERSION, plan, state: { ...clone(checkpoint.state), phase: checkpoint.state.phase === 'reinforcement' ? 'practice' : checkpoint.state.phase } };
}

function validateCheckpointVersion(checkpoint) {
  if (!record(checkpoint) || ![1, SESSION_CHECKPOINT_VERSION].includes(checkpoint.version)) {
    throw error('Versión de checkpoint incompatible.', 'incompatible-version');
  }
  return checkpoint.version;
}

function migrateCheckpoint(checkpoint) {
  const version = validateCheckpointVersion(checkpoint);
  if (version === SESSION_CHECKPOINT_VERSION) return { ...clone(checkpoint), state: { ...clone(checkpoint.state), activityStates: checkpoint.state.activityStates || {}, confirmedInteractions: checkpoint.state.confirmedInteractions || [], operationSequence: checkpoint.state.operationSequence || 0, contextGeneration: checkpoint.state.contextGeneration || 0 } };
  return migrateV1Checkpoint(checkpoint);
}

export function migrateSessionCheckpoint(checkpoint) {
  validateCheckpointVersion(checkpoint);
  const migrated = migrateCheckpoint(checkpoint);
  validateSessionCheckpoint(migrated);
  return migrated;
}

function normalizeRecoveredActivityStates(plan, state) {
  const activities = new Map(plan.activities.map((activity) => [activity.id, activity]));
  return Object.fromEntries(Object.entries(state.activityStates || {}).map(([activityId, value]) => {
    const activity = activities.get(activityId);
    if (!activity || !validRecoveredActivityState(activity, value)) return [activityId, invalidRecoveredActivity(activityId)];
    return [activityId, { ...clone(value), activityId, status: value.status || 'pending', accepted: value.status === 'correct', continuable: value.continuable !== false }];
  }));
}

const interactionKey = ({ cycleId, activityId, kind, key, sequence }) => `${cycleId || 'cycle'}:${activityId || 'activity'}:${kind || 'interaction'}:${String(key || sequence)}`;

function invalidRecoveredActivity(activityId) {
  return { activityId, status: 'pending', accepted: false, continuable: false, recoveryInvalid: true };
}

function recoveredStateSolved(activity, value) {
  if (activity.family === 'agrupaciones') return value.groups.every((item) => item === activity.payload.b)
    && (activity.payload.variant !== 'redistribuir' || value.groups.reduce((sum, item) => sum + item, 0) === value.totalFixed);
  if (activity.family === 'sumas-repetidas') return activity.payload.variant === 'construir'
    ? value.terms.length === activity.payload.groups && value.terms.every((term) => Number(term) === activity.payload.value && activity.payload.options.some((option) => Number(option) === Number(term)))
    : Number(value.selected) === (activity.payload.variant === 'asociar' ? activity.payload.product : activity.payload.value);
  if (activity.family === 'series-conteo') return activity.payload.direction === 'descendente'
    ? value.terms.every((term, index) => term === (activity.payload.terms[index] ?? activity.payload.answer))
    : Number(value.selected) === activity.payload.answer;
  if (activity.family === 'patrones') return Number(value.selected) === activity.payload.answer || value.selected === activity.payload.rule;
  if (activity.family === 'multiplicacion') {
    if (activity.payload.version === 'b07.multiplication-representation.v1') {
      const option = activity.payload.options.find((item) => item.id === value.selected || item.expression === value.selected);
      return option?.valid === true;
    }
    return Number(value.selected) === activity.payload.product;
  }
  if (activity.family === 'memoria-asociacion') return value.resolvedPairIds.length === activity.payload.pairCount
    && activity.payload.pairs.every((pair) => value.resolvedPairIds.includes(pair.pairId)
      && pair.cards.every((card) => value.cards[card.id] === 'resolved'));
  if (activity.family === 'tabla-1-scene') return value.phase === 'celebrar' && value.conectar?.completed === true;
  if (activity.family === 'tabla-1-commute') return value.step === 'emparejar4' && value.matchSolved === true;
  if (activity.family === 'tabla-1-object-action') {
    if (isAppleQuest(activity.payload)) return value.mmChecked === true && solvedAppleQuest(activity.payload.factor, value.mmQuest);
    const target = Number(activity.payload?.targetApples ?? activity.payload?.factor ?? 1);
    const layout = activity.payload.basketLayout;
    if (layout && !isSingleAppleLayout(layout)) return false;
    if (layout || target === 2 && value.mmBaskets !== undefined) {
      return value.mmChecked === true && solvedBasketComparison(value.mmBaskets, layout);
    }
    return Number(value.placed) === target;
  }
  return false;
}

function validRecoveredActivityState(activity, value) {
  if (!record(value) || value.activityId && value.activityId !== activity.id) return false;
  if (value.status !== undefined && !['pending', 'error', 'correct'].includes(value.status)) return false;
  if (value.status === 'correct') {
    try { if (!recoveredStateSolved(activity, value)) return false; } catch { return false; }
  }
  if (activity.family === 'agrupaciones') {
    const expectedInitialGroups = activity.payload.initialGroups || activity.payload.groups;
    const expectedTotalFixed = activity.payload.variant === 'redistribuir' ? activity.payload.product : null;
    return Array.isArray(value.groups) && value.groups.length === activity.payload.a
      && value.groups.every((item) => Number.isInteger(item) && item >= 0 && item <= 10)
      && ['rows', 'columns'].includes(value.orientation) && value.variant === activity.payload.variant
      && value.a === activity.payload.a && value.b === activity.payload.b
      && value.totalFixed === expectedTotalFixed
      && Array.isArray(value.initialGroups) && Array.isArray(expectedInitialGroups)
      && value.initialGroups.length === expectedInitialGroups.length
      && value.initialGroups.every((item, index) => item === expectedInitialGroups[index])
      && Number.isInteger(value.selectedGroup) && value.selectedGroup >= 0 && value.selectedGroup < activity.payload.a;
  }
  if (activity.family === 'sumas-repetidas') {
    if (value.variant !== activity.payload.variant) return false;
    if (activity.payload.variant === 'construir') return Array.isArray(value.terms) && value.terms.length <= activity.payload.groups
      && value.terms.every((term) => Number.isFinite(Number(term)) && activity.payload.options.some((option) => Number(option) === Number(term)));
    return value.selected === null || value.selected === undefined || Number.isInteger(value.selected);
  }
  if (activity.family === 'series-conteo') {
    if (activity.payload.direction === 'descendente') return Array.isArray(value.terms) && value.terms.length === activity.payload.terms.length && value.terms.every(Number.isInteger);
    return value.selected === null || value.selected === undefined || Number.isInteger(value.selected);
  }
  if (activity.family === 'patrones' || activity.family === 'multiplicacion') {
    if (value.mmReview !== undefined) {
      const review = value.mmReview;
      const facts = appleReviewFactsForRecovery(activity.payload?.seriesAfter, review?.order);
      if (!record(review) || value.status !== 'correct' || !facts.length || !Array.isArray(review.order)
        || review.order.length !== facts.length || new Set(review.order).size !== facts.length
        || !review.order.every((fact) => facts.includes(fact)) || !Number.isInteger(review.index)
        || review.index < 0 || review.index > facts.length || !Array.isArray(review.evidence)
        || review.evidence.length !== review.index || !['pending', 'error', 'correct'].includes(review.status)
        || (review.status === 'correct' && review.selected !== appleReviewQuestion(review)?.product)
        || (value.mmSeries && review.index !== facts.length)) return false;
    }
    if (value.mmSeries !== undefined) {
      const expected = appleSeries(activity.payload?.seriesAfter, activity.payload?.seriesDirection);
      const series = value.mmSeries;
      if (!expected || value.status !== 'correct' || !record(series) || typeof series.input !== 'string'
        || !/^\d{0,2}$/.test(series.input) || !['pending', 'error', 'correct'].includes(series.status)
        || (series.status === 'correct' && Number(series.input) !== expected.answer)) return false;
    }
    return value.selected === null || value.selected === undefined || typeof value.selected === 'string' || Number.isInteger(value.selected);
  }
  if (activity.family === 'memoria-asociacion') {
    const cardIds = new Set(activity.payload.cards.map((card) => card.id));
    const pairIds = new Set(activity.payload.pairs.map((pair) => pair.pairId));
    const pairCards = new Map(activity.payload.pairs.map((pair) => [pair.pairId, new Set(pair.cards.map((card) => card.id))]));
    const valid = record(value.cards) && Object.keys(value.cards).length === cardIds.size
      && Object.keys(value.cards).every((cardId) => cardIds.has(cardId) && ['hidden', 'revealed', 'resolved'].includes(value.cards[cardId]))
      && Array.isArray(value.selected) && value.selected.length <= 2 && value.selected.every((cardId) => cardIds.has(cardId))
      && Array.isArray(value.resolvedPairIds) && new Set(value.resolvedPairIds).size === value.resolvedPairIds.length
      && value.resolvedPairIds.every((pairId) => pairIds.has(pairId) && [...pairCards.get(pairId)].every((cardId) => value.cards[cardId] === 'resolved'))
      && Object.entries(value.cards).every(([cardId, status]) => status !== 'resolved' || value.resolvedPairIds.some((pairId) => pairCards.get(pairId)?.has(cardId)));
    return valid && (value.status !== 'correct' || recoveredStateSolved(activity, value));
  }
  if (activity.family === 'tabla-1-scene') {
    const validPhase = ['repartir', 'elegir', 'conectar', 'celebrar'].includes(value.phase);
    const validBaskets = record(value.repartir) && Array.isArray(value.repartir.baskets) && value.repartir.baskets.length === 3 && value.repartir.baskets.every((n) => Number.isInteger(n) && n >= 0 && n <= 1);
    const validElegir = record(value.elegir) && Array.isArray(value.elegir.selected) && value.elegir.selected.every((n) => Number.isInteger(n) && n >= 0 && n < 8);
    const validConectar = record(value.conectar) && typeof value.conectar.completed === 'boolean';
    return validPhase && validBaskets && validElegir && validConectar && (value.status !== 'correct' || recoveredStateSolved(activity, value));
  }
  if (activity.family === 'tabla-1-commute') {
    const validStep = ['repartir6', 'ver6x1', 'juntar1x6', 'predecir4', 'emparejar4'].includes(value.step);
    const validPlates = Array.isArray(value.plates6) && value.plates6.length === 6 && value.plates6.every((n) => Number.isInteger(n) && n >= 0 && n <= 1);
    return validStep && validPlates && (value.status !== 'correct' || recoveredStateSolved(activity, value));
  }
  if (activity.family === 'tabla-1-object-action') {
    if (isAppleQuest(activity.payload)) return validAppleQuest(activity.payload.factor, value.mmQuest);
    const target = Number(activity.payload?.targetApples ?? activity.payload?.factor ?? 1);
    const layout = activity.payload.basketLayout;
    if (layout && !isSingleAppleLayout(layout)) return false;
    if ((layout || target === 2) && value.mmBaskets !== undefined) {
      if (!validBasketPositions(value.mmBaskets, layout)) return false;
      if (isRiverLayout(layout)) {
        if (value.mmLoaded != null && (!Number.isInteger(value.mmLoaded) || value.mmBaskets[value.mmLoaded] !== 'pool0')) return false;
        if (value.mmLanding != null && !(layout === 'crossFive' ? ['a'] : ['a','b','c','d','e']).includes(value.mmLanding)) return false;
      }
      return true;
    }
    const validPlaced = Number.isInteger(value.placed) && value.placed >= 0 && value.placed <= (target === 1 ? PLATE_LIMIT : target);
    return validPlaced && (value.status !== 'correct' || recoveredStateSolved(activity, value));
  }
  return value.status !== 'correct' || recoveredStateSolved(activity, value);
}

export function createMonotonicClock({ monotonicNow = () => globalThis.performance?.now?.() ?? Date.now(), isVisible = () => globalThis.document?.visibilityState !== 'hidden' } = {}) {
  let started = null;
  let total = 0;
  return Object.freeze({
    start() { if (started === null && isVisible()) started = monotonicNow(); },
    pause() { if (started !== null) { total += Math.max(0, monotonicNow() - started) / 1000; started = null; } return total; },
    resume() { this.start(); },
    seconds() { return total + (started === null ? 0 : Math.max(0, monotonicNow() - started) / 1000); },
    reset() { started = null; total = 0; }
  });
}

export function createSessionOrchestrator({ storage = globalThis.localStorage, namespace = 'guest', productId = PROGRESS_PRODUCT_ID, nowUtc = () => new Date(), monotonicNow, isVisible, uuid = id, onWarning = () => {}, onRecover = () => {}, onInterrupt = () => {}, checkpointStore } = {}) {
  const store = checkpointStore || createCheckpointStore({ storage, namespace, productId });
  const clock = createMonotonicClock({ monotonicNow, isVisible });
  let current = null;
  let memoryOnly = false;
  let activeGeneration = 0;
  let interactionSequence = 0;
  const warn = (message) => { memoryOnly = true; onWarning(message); };
  const makeCheckpoint = (source = current, terminal = false) => ({ version: source.plan.version === 1 ? 1 : SESSION_CHECKPOINT_VERSION, sessionId: source.sessionId, cycleId: source.sessionId, namespace, profileId: namespace === 'guest' ? null : namespace, productId, terminal, updatedAtUtc: nowUtc().toISOString(), plan: clone(source.plan), state: { ...clone(source.state), activeSeconds: clock.seconds() } });
  function persist(source = current, terminal = false) { if (!source) return false; const checkpoint = makeCheckpoint(source, terminal); try { const ok = memoryOnly ? false : store.write(checkpoint); if (!ok) warn('No se pudo guardar la sesión; continúa en memoria.'); return ok; } catch (cause) { warn('El almacenamiento de la sesión no está disponible; continúa en memoria.'); return false; } }
  function commit(next) { const saved = persist(next); current = next; return saved; }
  function start(planInput = {}) { const legacy = planInput.version === 1 || (planInput.version === undefined && (planInput.activities || []).length === 4); const plan = validateSessionPlan({ ...clone(planInput), version: legacy ? 1 : ADVENTURE_PLAN_VERSION, sessionId: planInput.sessionId || uuid('session'), seed: String(planInput.seed || uuid('seed')), table: Number(planInput.table || 1), activities: clone(planInput.activities || []), phases: legacy ? SESSION_PHASES : ADVENTURE_PHASES }); current = { sessionId: plan.sessionId, plan, state: { ...defaultState(), seed: plan.seed, contextGeneration: activeGeneration } };
    // Una ronda nueva puede guardarse aunque la anterior haya agotado su presupuesto local.
    memoryOnly = false;
    clock.reset(); clock.start(); persist(); return clone(current); }
  function transition(phase, patch = {}) { if (!current || !(current.plan.version === 1 ? SESSION_PHASES : ADVENTURE_PHASES).includes(phase)) throw error('Transición de sesión inválida.'); const next = { ...current, state: { ...clone(current.state), ...clone(patch), phase, contextGeneration: activeGeneration } }; const previousActivityIndex = current.state.activityIndex; if (next.state.activityIndex !== previousActivityIndex) next.state.confirmedInteractions = []; try { validateSessionState(next.state, current.plan.version); } catch (cause) { if (cause?.code !== 'state-too-large') throw cause; warn('La sesión supera el límite local; conservamos el último checkpoint y continuamos en memoria.'); current = next; return clone(current); } commit(next); return clone(current); }
  function confirmInteraction({ activityId, kind = 'interaction', key, state, patch = {}, generation = activeGeneration } = {}) {
    if (!current || generation !== activeGeneration || !activityId) return { accepted: false, ignored: true };
    const nextSequence = Number.isInteger(current.state.operationSequence) ? current.state.operationSequence + 1 : interactionSequence + 1;
    const stableKey = interactionKey({ cycleId: current.sessionId, activityId, kind, key, sequence: nextSequence });
    const confirmed = new Set((current.state.confirmedInteractions || []).filter((entry) => entry.includes(`:${activityId}:`)));
    if (confirmed.has(stableKey)) return { accepted: false, duplicate: true, snapshot: clone(current) };
    const nextActivity = { ...(current.state.activityStates?.[activityId] || {}), ...(state ? clone(state) : {}), ...clone(patch), activityId };
    interactionSequence = nextSequence;
    const nextState = { ...clone(current.state), operationSequence: nextSequence, activityStates: { ...(current.state.activityStates || {}), [activityId]: nextActivity }, confirmedInteractions: [...confirmed, stableKey], contextGeneration: activeGeneration };
    try {
      validateSessionState(nextState, current.plan.version);
    } catch (cause) {
      if (cause?.code !== 'state-too-large') throw cause;
      warn('La sesión supera el límite local; conservamos el último checkpoint y continuamos en memoria.');
      current = { ...current, state: nextState };
      return { accepted: true, duplicate: false, memoryOnly: true, snapshot: clone(current) };
    }
    commit({ ...current, state: nextState });
    return { accepted: true, duplicate: false, snapshot: clone(current) };
  }
  function setContextGeneration(generation) { if (!Number.isInteger(generation) || generation < 0) throw error('Generación de contexto inválida.'); activeGeneration = generation; if (current) transition(current.state.phase, { contextGeneration: generation }); return activeGeneration; }
  function snapshot() { return current ? clone(makeCheckpoint()) : null; }
  function recover() { let candidate; try { const status = store.readStatus?.(); candidate = status ? status.value : store.read(); if (status?.error) throw error('El checkpoint contiene JSON corrupto.', 'corrupt'); if (!candidate) return { status: 'none', session: null }; if (candidate.namespace !== namespace || candidate.productId !== productId || candidate.profileId !== (namespace === 'guest' ? null : namespace)) throw error('Checkpoint fuera de contexto.', 'context'); if (candidate.terminal === true) return { status: 'none', session: null }; const migrated = migrateSessionCheckpoint(candidate); const state = { ...clone(migrated.state), contextGeneration: activeGeneration }; state.activityStates = normalizeRecoveredActivityStates(migrated.plan, state); current = { sessionId: migrated.sessionId, plan: clone(migrated.plan), state }; if (candidate.version !== SESSION_CHECKPOINT_VERSION) { try { store.write({ ...clone(candidate), ...makeCheckpoint(current) }); } catch (_) {} } clock.reset(); clock.start(); onRecover(clone(current)); return { status: 'recovered', session: clone(current), migrated: candidate.version !== SESSION_CHECKPOINT_VERSION }; } catch (cause) { if (cause?.code === 'terminal') return { status: 'none', session: null }; if (candidate || cause?.code === 'corrupt') onWarning('La sesión guardada no se puede recuperar. Puedes comenzar una nueva.'); return { status: candidate || cause?.code === 'corrupt' ? 'invalid' : 'none', session: null, error: cause }; } }
  function explicitExit() { if (!current) return false; const completed = Boolean(current.state.events?.close); clock.pause(); try { store.write(makeCheckpoint(current, true)); } catch (_) {} store.clear(); current.state.events = { ...current.state.events, exit: `${current.sessionId}:${current.state.roundIndex}` }; if (!completed) onInterrupt(clone(current)); current = null; return true; }
  function complete() { if (!current || current.state.events?.close) return false; clock.pause(); current.state.phase = 'closing'; current.state.events = { ...current.state.events, close: `${current.sessionId}:${current.state.roundIndex}` }; persist(); return true; }
  function handleVisibility(visible) { if (visible) clock.resume(); else { clock.pause(); persist(); } }
  return Object.freeze({ start, transition, confirmInteraction, setContextGeneration, snapshot, recover, explicitExit, complete, handleVisibility, persist, clock, get current() { return current ? clone(current) : null; }, isMemoryOnly: () => memoryOnly });
}

export const createSessionRecoveryOrchestrator = createSessionOrchestrator;
