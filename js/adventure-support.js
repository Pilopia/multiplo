/** Contrato C02: una secuencia de ayuda por actividad, determinista y voluntaria. */

const clone = (value) => structuredClone(value);

export const C02_SUPPORT_VERSION = 'c02.v1';

export function createActivitySupportState({ activityId = null, previous = {} } = {}) {
  const source = previous && typeof previous === 'object' && (previous.activityId == null || previous.activityId === activityId) ? previous : {};
  return {
    version: C02_SUPPORT_VERSION,
    activityId,
    consecutiveErrors: Number.isInteger(source.consecutiveErrors) ? Math.max(0, source.consecutiveErrors) : 0,
    hintUsed: source.hintUsed === true,
    hintOffered: source.hintOffered === true,
    hintDismissed: source.hintDismissed === true,
    alternativeOffered: source.alternativeOffered === true,
    alternativeDismissed: source.alternativeDismissed === true,
    alternativeSelected: source.alternativeSelected === true,
    assisted: source.assisted === true
  };
}

export function resetActivitySupport(activityId) {
  return createActivitySupportState({ activityId });
}

export function recordActivityResponse(previous, { activityId, correct = false } = {}) {
  let state = previous?.activityId === activityId
    ? createActivitySupportState({ activityId, previous })
    : resetActivitySupport(activityId);
  if (correct) {
    state.consecutiveErrors = 0;
    state.hintOffered = false;
    state.alternativeOffered = false;
    return state;
  }
  state.consecutiveErrors += 1;
  if (state.consecutiveErrors >= 2 && !state.hintUsed && !state.hintDismissed) state.hintOffered = true;
  if (state.hintUsed && state.consecutiveErrors >= 3 && !state.alternativeSelected && !state.alternativeDismissed) state.alternativeOffered = true;
  return state;
}

export function chooseActivitySupport(previous) {
  const state = createActivitySupportState({ activityId: previous?.activityId, previous });
  if (state.alternativeOffered && !state.alternativeSelected) return Object.freeze({ type: 'alternative', state });
  if (state.hintOffered && !state.hintUsed && !state.hintDismissed) return Object.freeze({ type: 'hint', state });
  return Object.freeze({ type: null, state });
}

export function acceptActivitySupport(previous, type) {
  const state = createActivitySupportState({ activityId: previous?.activityId, previous });
  if (type === 'hint' && state.hintOffered && !state.hintUsed) {
    state.hintUsed = true; state.hintOffered = false; state.assisted = true;
  } else if (type === 'alternative' && state.alternativeOffered && !state.alternativeSelected) {
    state.alternativeSelected = true; state.alternativeOffered = false; state.assisted = true;
  }
  return state;
}

export function rejectActivitySupport(previous, type) {
  const state = createActivitySupportState({ activityId: previous?.activityId, previous });
  if (type === 'hint' && state.hintOffered) { state.hintOffered = false; state.hintDismissed = true; }
  if (type === 'alternative' && state.alternativeOffered) {
    state.alternativeOffered = false;
    state.alternativeDismissed = true;
  }
  return state;
}

export function createEasierRepresentation(activity) {
  if (!activity || typeof activity !== 'object') return null;
  const payload = activity?.payload || {};
  const firstFactor = Array.isArray(payload.factors) ? payload.factors[0] : null;
  const groups = Number(payload.a ?? payload.groups ?? firstFactor?.a ?? activity?.table ?? 1);
  const groupSize = Number(payload.b ?? payload.value ?? firstFactor?.b ?? 1);
  const family = activity?.family || 'multiplicacion';
  const objective = activity?.objective || null;
  if (family === 'series-conteo' && Array.isArray(payload.terms) && Number.isInteger(payload.step)) {
    return Object.freeze({ mode: 'c02-guided-series', family, objective, step: payload.step, direction: payload.direction, gapIndex: payload.gapIndex, terms: Object.freeze([...payload.terms]), helped: true });
  }
  if (family === 'patrones' && Array.isArray(payload.terms) && Number.isInteger(payload.step)) {
    return Object.freeze({ mode: 'c02-guided-pattern', family, objective, variant: payload.variant, step: payload.step, gapIndex: payload.gapIndex, terms: Object.freeze([...payload.terms]), helped: true });
  }
  if (family === 'memoria-asociacion' && Array.isArray(payload.pairs) && payload.pairs.length > 0) {
    return Object.freeze({ mode: 'c02-guided-memory', family, objective, relation: payload.relation, pairCount: payload.pairCount, pairs: Object.freeze(payload.pairs.map((pair) => Object.freeze({ pairId: pair.pairId, a: pair.a, b: pair.b, cards: Object.freeze(pair.cards.map((card) => Object.freeze({ kind: card.kind, text: card.text }))) }))), helped: true });
  }
  if (!['multiplicacion', 'agrupaciones', 'sumas-repetidas'].includes(family) || !Number.isInteger(groups) || !Number.isInteger(groupSize) || groups < 1 || groupSize < 1) return null;
  return Object.freeze({
    mode: 'c02-guided-groups', family, groups, groupSize, helped: true, objective,
    visualGroups: Object.freeze(Array.from({ length: Math.max(1, groups) }, () => Object.freeze(Array.from({ length: Math.max(1, groupSize) }, () => '●'))))
  });
}

export function planActivitySupport(previous) {
  return chooseActivitySupport(previous);
}

export function cloneActivitySupportState(state) { return clone(createActivitySupportState({ activityId: state?.activityId, previous: state })); }

export function getActivitySupportMessage(activity, kind = 'hint') {
  const family = activity?.family;
  const payload = activity?.payload || {};
  if (family === 'patrones') {
    if (payload.variant === 'recognize-rule') {
      return Object.freeze({ key: `adventure.support.${kind}.patterns`, parameters: Object.freeze({}) });
    }
    if (Number.isInteger(payload.step)) {
      return Object.freeze({ key: `adventure.support.${kind}.patterns.step`, parameters: Object.freeze({ step: Math.abs(payload.step) }) });
    }
  }
  if (family === 'series-conteo' && Number.isInteger(payload.step)) {
    return Object.freeze({ key: `adventure.support.${kind}.series`, parameters: Object.freeze({ step: Math.abs(payload.step) }) });
  }
  if (family === 'memoria-asociacion') {
    const paircount = Number.isInteger(payload.pairCount) ? payload.pairCount : (Array.isArray(payload.pairs) ? payload.pairs.length : null);
    if (paircount !== null) return Object.freeze({ key: `adventure.support.${kind}.memory`, parameters: Object.freeze({ paircount }) });
  }
  if (kind === 'alternative' && ['multiplicacion', 'agrupaciones', 'sumas-repetidas'].includes(family)) {
    const firstFactor = Array.isArray(payload.factors) ? payload.factors[0] : null;
    const groups = Number(payload.a ?? payload.groups ?? firstFactor?.a ?? activity?.table);
    const value = Number(payload.b ?? payload.value ?? firstFactor?.b);
    if (Number.isInteger(groups) && Number.isInteger(value)) return Object.freeze({ key: 'adventure.support.alternative.text', parameters: Object.freeze({ groups, value }) });
  }
  return Object.freeze({ key: `adventure.support.${kind}.text`, parameters: Object.freeze({}) });
}
