/** Cliente de identidad para el contrato autorizado de Múltiplo. */
export const DEFAULT_API_BASE_URL = 'https://api.pilopia.com';
export const DEFAULT_REDIRECT_URI = 'https://pilopia.com/multiplo/';
export const GOOGLE_ISSUER = 'https://accounts.google.com';

function joinUrl(base, path) { return `${String(base).replace(/\/$/, '')}${path}`; }
function assertResponse(response) {
  if (response && response.ok) return response;
  const error = new Error(`Identity request failed (${response?.status ?? 'network'})`);
  error.status = response?.status ?? 0;
  return Promise.reject(error);
}
async function jsonOrEmpty(response) {
  if (response.status === 204) return null;
  return response.json();
}

export function isTrustedAuthorizationUrl(value, issuer = GOOGLE_ISSUER) {
  try {
    const url = new URL(value);
    const expected = new URL(issuer);
    return url.protocol === 'https:' && url.origin === expected.origin;
  } catch (_error) { return false; }
}

export function createAuthApi({ baseUrl = DEFAULT_API_BASE_URL, transport = globalThis.fetch?.bind(globalThis), redirectUri = DEFAULT_REDIRECT_URI, issuer = GOOGLE_ISSUER } = {}) {
  if (typeof transport !== 'function') throw new TypeError('Se requiere un transporte HTTP inyectable.');
  const request = async (path, { method = 'GET', body, token, csrf, signal } = {}) => {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    if (csrf) headers['X-CSRF-Token'] = csrf;
    const response = await transport(joinUrl(baseUrl, path), {
      method, headers, credentials: 'include', signal,
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    if (!response?.ok) {
      let details = null;
      try { details = response?.status === 204 ? null : await response?.json?.(); } catch (_error) {}
      const error = new Error(`Identity request failed (${response?.status ?? 'network'})`);
      error.status = response?.status ?? 0;
      error.code = details?.code || details?.error?.code || details?.error || null;
      throw error;
    }
    return jsonOrEmpty(response);
  };
  return Object.freeze({
    startGoogle: (options = {}) => request('/api/v1/auth/google/start', { method: 'POST', body: { redirectUri }, ...options }),
    callbackGoogle: (code, state, options = {}) => request('/api/v1/auth/google/callback', { method: 'POST', body: { code, state }, ...options }),
    childLogin: (username, password, options = {}) => request('/api/v1/auth/child', { method: 'POST', body: { username, password }, ...options }),
    profiles: (token, options = {}) => request('/api/v1/profiles', { token, ...options }),
    csrf: (options = {}) => request('/api/v1/auth/csrf', options),
    refresh: (csrf, options = {}) => request('/api/v1/auth/refresh', { method: 'POST', csrf, ...options }),
    revoke: (token, csrf, options = {}) => request('/api/v1/auth/revoke', { method: 'POST', token, csrf, ...options }),
    recoverChild: (token, password, options = {}) => request('/api/v1/auth/child/recovery', { method: 'POST', body: { token, password }, ...options }),
    isTrustedAuthorizationUrl: (value) => isTrustedAuthorizationUrl(value, issuer),
    request
  });
}

export function normalizeProfiles(payload) {
  const profiles = Array.isArray(payload?.profiles) ? payload.profiles : [];
  return profiles.filter((profile) => profile && typeof profile.id === 'string' && typeof profile.identifier === 'string' && typeof profile.createdAt === 'string')
    .map(({ id, identifier, createdAt }) => ({ id, identifier, createdAt }));
}

export function recoveryPasswordIsValid(password) { return typeof password === 'string' && password.length >= 8 && password.length <= 64; }
