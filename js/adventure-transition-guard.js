/**
 * Contrato común para decidir si una actividad de aventura puede cambiar de
 * índice. La fase y el índice son contexto; nunca sustituyen la resolución.
 */

export const ADVENTURE_ACTIVITY_STATES = Object.freeze({
  PENDING: 'pending',
  RESOLVED: 'resolved',
  OPTIONAL: 'optional',
  UNKNOWN: 'unknown'
});

export const isOptionalAdventureActivity = (activity) => activity?.activityType !== undefined
  ? activity.activityType === 'optional-challenge'
  : activity?.optional === true;

export function classifyAdventureActivity(activity, { supported = false, status = 'pending' } = {}) {
  if (isOptionalAdventureActivity(activity)) return ADVENTURE_ACTIVITY_STATES.OPTIONAL;
  if (!supported) return ADVENTURE_ACTIVITY_STATES.UNKNOWN;
  return status === 'correct' ? ADVENTURE_ACTIVITY_STATES.RESOLVED : ADVENTURE_ACTIVITY_STATES.PENDING;
}

export function adventureTransitionDecision({ activity, supported = false, status = 'pending', skip = false } = {}) {
  const state = classifyAdventureActivity(activity, { supported, status });
  if (state === ADVENTURE_ACTIVITY_STATES.OPTIONAL) {
    return Object.freeze({ state, allowed: skip || status === 'correct', reason: skip ? 'optional-omission' : 'resolved' });
  }
  if (state === ADVENTURE_ACTIVITY_STATES.UNKNOWN) {
    return Object.freeze({ state, allowed: false, reason: 'safe-exit-required' });
  }
  return Object.freeze({ state, allowed: status === 'correct', reason: status === 'correct' ? 'resolved' : 'pending' });
}
