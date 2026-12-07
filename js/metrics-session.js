import { ANONYMOUS_METRICS_ENDPOINT, ANONYMOUS_METRICS_GUEST_ENDPOINT, serializeAnonymousMetricsBatch } from './anonymous-metrics.js';

export function createMetricsSession({ fetchImpl = globalThis.fetch?.bind(globalThis), guestEndpoint = ANONYMOUS_METRICS_GUEST_ENDPOINT } = {}) {
  let bearer = null;
  async function getBearer() {
    if (bearer) return bearer;
    if (typeof fetchImpl !== 'function') throw new Error('fetch no disponible');
    const response = await fetchImpl(guestEndpoint, { method: 'POST', credentials: 'omit', headers: { Accept: 'application/json' } });
    if (!response.ok) throw Object.assign(new Error(`No se obtuvo sesión anónima (${response.status})`), { status: response.status });
    const body = await response.json();
    if (typeof body?.accessToken !== 'string' || !body.accessToken) throw new Error('Respuesta de sesión anónima inválida');
    bearer = body.accessToken;
    return bearer;
  }
  function clear() { bearer = null; }
  async function send(batch, { endpoint = ANONYMOUS_METRICS_ENDPOINT, now } = {}) {
    const body = serializeAnonymousMetricsBatch(batch, { now });
    const token = await getBearer();
    return fetchImpl(endpoint, {
      method: 'POST', credentials: 'omit',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body
    });
  }
  return { getBearer, send, clear, get token() { return bearer; } };
}
