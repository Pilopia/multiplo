/** Clasificación cerrada y segura de fallos observables de identidad. */
const STATUS_CATEGORIES = Object.freeze({
  401: 'session-unavailable', 403: 'session-unavailable',
  423: 'service-unavailable', 429: 'rate-limited', 404: 'undetermined'
});

export const IDENTITY_FAILURE_CATEGORIES = Object.freeze([
  'session-unavailable', 'service-unavailable', 'rate-limited', 'connection', 'undetermined'
]);

function isTransportFailure(error) {
  return Number(error?.status || 0) === 0
    || error?.name === 'TypeError'
    || /network|fetch|connection/i.test(String(error?.message || ''));
}

export function classifyIdentityFailure(error) {
  const status = Number(error?.status || 0);
  if (STATUS_CATEGORIES[status]) return STATUS_CATEGORIES[status];
  if (isTransportFailure(error)) return 'connection';
  return 'undetermined';
}

export function safeIdentityLog(logger, error) {
  if (typeof logger !== 'function') return;
  logger('identity-failure', { category: classifyIdentityFailure(error) });
}
