import { createI18nRuntime, normalizeLocaleTag } from './i18n-contract.js';
import { classifyIdentityFailure } from './auth-error.js';

const IDENTITY_FAILURE_KEYS = Object.freeze({
  'session-unavailable': 'adult.session.expired',
  'service-unavailable': 'adult.access.serviceunavailable',
  'rate-limited': 'adult.access.ratelimited',
  connection: 'adult.access.network',
  undetermined: 'adult.access.undetermined'
});

const RECOVERY_ERROR_KEYS = Object.freeze({
  RECOVERY_UNAVAILABLE: 'adult.recovery.unavailable',
  INVALID_PASSWORD: 'adult.recovery.invalidpassword',
  423: 'adult.recovery.locked',
  429: 'adult.recovery.ratelimited'
});

function resolveMessage(key, locale = 'es-419') {
  const effective = normalizeLocaleTag(locale) || 'es-419';
  const runtime = createI18nRuntime({ preference: effective });
  return runtime.t(key);
}

export function recoveryErrorMessage(error, { locale = 'es-419' } = {}) {
  const code = error?.code;
  if (code && RECOVERY_ERROR_KEYS[code]) return resolveMessage(RECOVERY_ERROR_KEYS[code], locale);
  const status = Number(error?.status || 0);
  if (RECOVERY_ERROR_KEYS[status]) return resolveMessage(RECOVERY_ERROR_KEYS[status], locale);
  if (status === 0 || error?.name === 'TypeError' || /network/i.test(error?.message || '')) {
    return resolveMessage('adult.recovery.network', locale);
  }
  return resolveMessage('adult.recovery.generic', locale);
}

export function identityErrorMessage(error, { locale = 'es-419' } = {}) {
  if (Number(error?.status) === 403) return resolveMessage('adult.access.denied', locale);
  const failure = classifyIdentityFailure(error);
  const key = IDENTITY_FAILURE_KEYS[failure] || 'adult.access.undetermined';
  return resolveMessage(key, locale);
}
