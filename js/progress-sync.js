/** Contrato local del progreso voluntario de Múltiplo (#4). */
import { GUEST_KEYS, profileKeys, isCanonicalProfileId } from './auth-context.js';

export const PROGRESS_API_BASE_URL = 'https://api.pilopia.com';
export const PROGRESS_PRODUCT_ID = 'multiplo';
export const DOMAIN_STATUSES = Object.freeze(['sin evaluar', 'provisional', 'en descubrimiento', 'en desarrollo', 'comprendido', 'consolidado']);
export const EVENT_TYPES = Object.freeze(['session_started', 'session_finished', 'abandoned', 'attempt', 'hint', 'checkpoint', 'transfer', 'retention']);
export const MAX_JSON_BYTES = 16384;
export const MAX_IMPORT_EVENTS = 100;
export const MAX_IMPORT_BYTES = 524288;
export const OUTBOX_LIMIT = 100;
export const OUTBOX_RETENTION_MS = 90 * 24 * 60 * 60 * 1000;
export const RETRY_DELAYS_MS = Object.freeze([60_000, 300_000, 1_800_000]);

const PERSONAL_KEYS = new Set(['name', 'fullName', 'text', 'freeText', 'email']);
const KEY_RE = /^[A-Za-z0-9_:.~-]{8,128}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const bytes = (value) => new TextEncoder().encode(JSON.stringify(value)).byteLength;
const record = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const jsonError = (message, code = 'invalid-payload') => Object.assign(new TypeError(message), { code });

export function validateProfileId(value) { if (!UUID_RE.test(String(value))) throw jsonError('profileId debe ser UUID canónico.'); return value; }
export function validateVersion(value, name = 'version') { if (!Number.isInteger(value) || value < 0) throw jsonError(`${name} debe ser un entero mayor o igual a 0.`); return value; }
export function validateDomainStatus(value = 'sin evaluar') { if (!DOMAIN_STATUSES.includes(value)) throw jsonError('domainStatus no permitido.'); return value; }
export function validateJsonSize(value, limit = MAX_JSON_BYTES, name = 'payload') { if (bytes(value) > limit) throw jsonError(`${name} supera el límite UTF-8 de ${limit} bytes.`); return value; }
function rejectPersonal(value) {
  if (!record(value)) return;
  for (const [key, child] of Object.entries(value)) {
    if (PERSONAL_KEYS.has(key)) throw jsonError(`Campo personal prohibido: ${key}.`);
    rejectPersonal(child);
  }
}

export function validateSummary(input = {}) {
  if (!record(input)) throw jsonError('summary debe ser un objeto.');
  const summary = input.summary ?? {};
  validateJsonSize(summary, MAX_JSON_BYTES, 'summary');
  rejectPersonal(summary);
  const contentVersion = input.contentVersion;
  const rulesVersion = input.rulesVersion;
  if (typeof contentVersion !== 'string' || !contentVersion) throw jsonError('contentVersion requerido.');
  if (typeof rulesVersion !== 'string' || !rulesVersion) throw jsonError('rulesVersion requerido.');
  validateDomainStatus(input.domainStatus);
  validateVersion(input.expectedVersion, 'expectedVersion');
  return { contentVersion, rulesVersion, summary, domainStatus: input.domainStatus || 'sin evaluar', expectedVersion: input.expectedVersion };
}

export function validateEvent(input = {}) {
  if (!record(input) || !KEY_RE.test(input.idempotencyKey || '')) throw jsonError('idempotencyKey debe tener entre 8 y 128 caracteres válidos.');
  if (!EVENT_TYPES.includes(input.eventType)) throw jsonError('eventType no permitido.');
  if (typeof input.evidenceVersion !== 'string' || !input.evidenceVersion) throw jsonError('evidenceVersion requerido.');
  if (!record(input.payload)) throw jsonError('payload debe ser un objeto.');
  validateJsonSize(input.payload, MAX_JSON_BYTES, 'payload'); rejectPersonal(input.payload);
  if (input.eventType === 'attempt' && !['activity', 'competency', 'first_attempt'].some((key) => key in input.payload)) throw jsonError('attempt requiere evidencia educativa.');
  if ('educationalActivityAt' in input.payload && (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(input.payload.educationalActivityAt))) throw jsonError('educationalActivityAt debe ser UTC ISO.');
  if ('educationalActivityConfidence' in input.payload && !['certain', 'uncertain'].includes(input.payload.educationalActivityConfidence)) throw jsonError('confidence no permitido.');
  return structuredClone(input);
}

export function validateImport(events) {
  if (!Array.isArray(events) || events.length > MAX_IMPORT_EVENTS) throw jsonError('La importación admite máximo 100 eventos.');
  const valid = events.map(validateEvent);
  if (bytes({ events: valid, consent: true }) > MAX_IMPORT_BYTES) throw jsonError('La importación supera 524288 bytes UTF-8.');
  return valid;
}

function url(base, path) { return `${String(base).replace(/\/$/, '')}${path}`; }
function httpError(status, body) { return Object.assign(new Error(`Progress request failed (${status || 'network'})`), { status: status || 0, body }); }

export function createProgressApi({ baseUrl = PROGRESS_API_BASE_URL, transport = globalThis.fetch?.bind(globalThis), accessToken = null, productId = PROGRESS_PRODUCT_ID } = {}) {
  if (typeof transport !== 'function') throw new TypeError('Se requiere un transporte HTTP inyectable.');
  const request = async (path, { method = 'GET', body, signal } = {}) => {
    const token = typeof accessToken === 'function' ? accessToken() : accessToken;
    const headers = { Accept: 'application/json' }; if (body !== undefined) headers['Content-Type'] = 'application/json'; if (token) headers.Authorization = `Bearer ${token}`;
    let response; try { response = await transport(url(baseUrl, path), { method, headers, signal, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }); } catch (error) { throw httpError(0, error); }
    let data = null; try { data = response.status === 204 ? null : await response.json(); } catch (_) { data = null; }
    if (!response.ok) throw httpError(response.status, data);
    return data;
  };
  return Object.freeze({
    getSummary: (profileId, options = {}) => request(`/api/v1/progress/${validateProfileId(profileId)}/${productId}`, options),
    putSummary: (profileId, summary, options = {}) => request(`/api/v1/progress/${validateProfileId(profileId)}/${productId}`, { method: 'PUT', body: summary, ...options }),
    sendEvent: (profileId, event, options = {}) => request(`/api/v1/progress/${validateProfileId(profileId)}/${productId}/events`, { method: 'POST', body: event, ...options }),
    importEvents: (profileId, events, options = {}) => request(`/api/v1/progress/${validateProfileId(profileId)}/${productId}/import`, { method: 'POST', body: { events: validateImport(events), consent: true }, ...options }),
    createSession: (profileId, body, options = {}) => request(`/api/v1/progress/${validateProfileId(profileId)}/${productId}/sessions`, { method: 'POST', body, ...options }),
    // El contrato de resume identifica el contexto por perfil y producto. El
    // sessionId se conserva en la respuesta para validar el checkpoint, pero no
    // se envía como segmento ni como parámetro alternativo de la solicitud.
    resumeSession: (profileId, _sessionId, options = {}) => request(`/api/v1/progress/${validateProfileId(profileId)}/${productId}/sessions/resume`, options),
    checkpoint: (profileId, sessionId, body, options = {}) => request(`/api/v1/progress/${validateProfileId(profileId)}/${productId}/sessions/${encodeURIComponent(sessionId)}/checkpoint`, { method: 'PATCH', body, ...options })
  });
}

function storageGet(storage, key, fallback) { try { const raw = storage?.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; } }
function storageSet(storage, key, value) { try { storage?.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } }
function namespaceKey(namespace) { return namespace === 'guest' ? 'guest' : `profile:${validateProfileId(namespace)}`; }
function newKey(uuid = globalThis.crypto?.randomUUID?.()) { return uuid || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`; }

export function createProgressOutbox({ storage = globalThis.localStorage, namespace = 'guest', now = () => new Date(), uuid = newKey, authorized = null, operationalEnabled = null } = {}) {
  const profileId = namespace === 'guest' ? null : validateProfileId(namespace);
  const ns = namespaceKey(namespace); const key = `multiplo_progress_outbox_v1_${ns}`; const read = () => storageGet(storage, key, { version: 1, pending: [], rejected: [] });
  const write = (state) => storageSet(storage, key, state);
  function prune(state) { const cutoff = now().valueOf() - OUTBOX_RETENTION_MS; state.pending = state.pending.filter((item) => Date.parse(item.occurredAtUtc || item.enqueuedAtUtc) >= cutoff && item.attempts < 3); state.rejected = state.rejected.filter((item) => Date.parse(item.occurredAtUtc || item.enqueuedAtUtc) >= cutoff); return state; }
  function enqueue(event, { occurredAtUtc = new Date(now()).toISOString(), source = 'learning-history' } = {}) { if (ns === 'guest') throw jsonError('El invitado requiere importación explícita.', 'guest-import-required'); const item = { ...validateEvent({ ...event, idempotencyKey: event.idempotencyKey || uuid() }), source, occurredAtUtc, enqueuedAtUtc: new Date(now()).toISOString(), attempts: 0, status: 'pending' }; const state = prune(read()); if (state.pending.length >= OUTBOX_LIMIT) throw jsonError('La outbox alcanzó su límite.', 'quota'); if (state.pending.some((entry) => entry.idempotencyKey === item.idempotencyKey)) return state.pending.find((entry) => entry.idempotencyKey === item.idempotencyKey); state.pending.push(item); write(state); return item; }
  function pending() { return prune(read()).pending; }
  function remove(ids) { const state = prune(read()); const set = new Set(ids); state.pending = state.pending.filter((item) => !set.has(item.idempotencyKey)); write(state); return state.pending; }
  function reject(ids, error) { const state = prune(read()); const set = new Set(ids); const moved = state.pending.filter((item) => set.has(item.idempotencyKey)).map((item) => ({ ...item, status: 'rejected', error })); state.pending = state.pending.filter((item) => !set.has(item.idempotencyKey)); state.rejected.push(...moved); write(state); return moved; }
  function markAttempt(id) { const state = prune(read()); const item = state.pending.find((entry) => entry.idempotencyKey === id); if (item) { item.attempts += 1; item.lastAttemptAt = new Date(now()).toISOString(); } write(state); return item; }
  function syncAllowed(options = {}) {
    const adultAuthorized = options.authorized ?? authorized;
    const operational = options.operationalEnabled ?? operationalEnabled;
    return (adultAuthorized === null || adultAuthorized === true) && (operational === null || operational === true);
  }
  async function flush(api, options = {}) {
    const { signal } = options;
    if (ns === 'guest') return { sent: 0, suspended: false, skipped: true };
    if (!syncAllowed(options)) return { sent: 0, suspended: false, skipped: true, reason: 'authorization-required' };
    const result = { sent: 0, rejected: 0, suspended: false, waiting: false }; const items = pending();
    for (const item of items) {
      if (item.attempts >= 3) continue;
      try {
        const response = await api.sendEvent(profileId, item, { signal });
        if (response?.duplicate || response?.id) { remove([item.idempotencyKey]); result.sent += 1; }
      } catch (error) {
        markAttempt(item.idempotencyKey);
        if ([403, 423].includes(error.status)) { result.suspended = true; break; }
        if (error.status === 429) { result.waiting = true; break; }
        if (error.status === 401) { result.waiting = true; break; }
        if (item.attempts >= 3) { reject([item.idempotencyKey], error.status || 'network'); result.rejected += 1; }
      }
    }
    return result;
  }
  async function importPending(api, { consent = false, signal } = {}) {
    if (ns === 'guest') return { batches: [], pending: pending(), rejected: prune(read()).rejected, skipped: true };
    if (!syncAllowed({ consent })) return { batches: [], pending: pending(), rejected: prune(read()).rejected, skipped: true, reason: 'authorization-required' };
    if (!consent) throw jsonError('La importación requiere consentimiento.', 'consent-required');
    const items = pending(); const batches = []; let batch = [];
    for (const item of items) { const candidate = [...batch, item]; if (candidate.length > MAX_IMPORT_EVENTS || bytes({ events: candidate, consent: true }) > MAX_IMPORT_BYTES) { if (!batch.length) throw jsonError('Evento individual supera el límite de importación.'); batches.push(batch); batch = [item]; } else batch = candidate; }
    if (batch.length) batches.push(batch);
    const outcomes = []; for (const group of batches) { const response = await api.importEvents(profileId, group, { signal }); const rows = Array.isArray(response?.events) ? response.events : group.map((item) => ({ idempotencyKey: item.idempotencyKey, status: 'imported' })); const done = rows.filter((row) => ['imported', 'duplicate'].includes(row.status)).map((row) => row.idempotencyKey); const bad = rows.filter((row) => row.status === 'rejected').map((row) => row.idempotencyKey); remove(done); if (bad.length) reject(bad, 'import-rejected'); outcomes.push(response); }
    return { batches: outcomes, pending: pending(), rejected: read().rejected || [] };
  }
  return Object.freeze({ namespace: ns, profileId, key, enqueue, pending, rejected: () => prune(read()).rejected, remove, reject, markAttempt, flush, importPending, clear: () => write({ version: 1, pending: [], rejected: [] }) });
}

export function migrateHistoryToEvents(history, { namespace = 'guest', uuid = newKey } = {}) {
  if (!record(history)) return []; const events = []; for (const session of Array.isArray(history.sessions) ? history.sessions : []) for (const round of session.rounds || []) for (const question of round.questions || []) { if (!question || !question.occurredAtUtc) continue; events.push(validateEvent({ idempotencyKey: `${namespace}:${round.id}:${question.index}`, eventType: 'attempt', evidenceVersion: 'learning-history-v1', payload: { activity: `table-${question.a}`, competency: `factor-${question.b}`, first_attempt: question.firstAttemptCorrect, attempts: question.attemptsCount, hint: question.hintShown, educationalActivityAt: question.occurredAtUtc, educationalActivityConfidence: 'certain' } })); } return events;
}

export function createCheckpointStore({ storage = globalThis.localStorage, namespace, productId = PROGRESS_PRODUCT_ID } = {}) {
  if (namespace !== 'guest') validateProfileId(namespace);
  const expectedProfile = namespace === 'guest' ? null : namespace;
  const key = `multiplo_checkpoint_v1_${namespaceKey(namespace)}_${productId}`;
  const readStatus = () => {
    try {
      const raw = storage?.getItem?.(key);
      if (!raw) return { value: null, error: null };
      return { value: JSON.parse(raw), error: null };
    } catch (cause) {
      // Una escritura interrumpida o JSON corrupto no destruye el último estado
      // confirmado: el respaldo se usa solo como recuperación local.
      try {
        const backup = storage?.getItem?.(backupKey);
        return backup ? { value: JSON.parse(backup), error: null, recovered: true } : { value: null, error: cause };
      } catch (_) { return { value: null, error: cause }; }
    }
  };
  const read = () => readStatus().value;
  // El respaldo es durable pero no es otro formato ni otro checkpoint recuperable.
  // Mantener un prefijo propio evita que consumidores que enumeran checkpoints lo
  // confundan con el único estado activo.
  const backupKey = `multiplo_session_backup_v1_${namespaceKey(namespace)}_${productId}`;
  const write = (checkpoint) => {
    if (!record(checkpoint)) throw jsonError('Checkpoint inválido.');
    if (checkpoint.namespace !== undefined && checkpoint.namespace !== namespace) throw jsonError('Checkpoint fuera de namespace.');
    if (checkpoint.profileId !== expectedProfile || checkpoint.productId !== productId || typeof checkpoint.sessionId !== 'string' || !checkpoint.sessionId) throw jsonError('Checkpoint fuera de contexto.');
    validateJsonSize(checkpoint.state, MAX_JSON_BYTES, 'checkpoint.state');
    if (checkpoint.plan !== undefined && !record(checkpoint.plan)) throw jsonError('checkpoint.plan inválido.');
    const previous = readStatus().value;
    if (previous) storageSet(storage, backupKey, previous);
    return storageSet(storage, key, checkpoint);
  };
  return { key, backupKey, read, readStatus, write, clear: () => { try { storage?.removeItem(key); } catch (_) {} } };
}

/** Migra claves legacy al namespace activo sin borrar el origen ni duplicar la copia. */
export function migrateNamespaceStorage({ storage = globalThis.localStorage, namespace = 'guest', keys = [], marker = 'multiplo_namespace_migration_v1' } = {}) {
  if (namespace !== 'guest') validateProfileId(namespace);
  const targetPrefix = namespace === 'guest' ? '' : `multiplo_profile_${namespace}_`;
  const markerKey = `${marker}_${namespaceKey(namespace)}`;
  const read = (key) => { try { const raw = storage?.getItem(key); return raw === null ? null : JSON.parse(raw); } catch (_) { return null; } };
  const write = (key, value) => { try { storage?.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } };
  const prior = read(markerKey);
  if (prior?.completed === true) return { migrated: false, idempotent: true, marker: prior };
  const backup = { version: 1, namespace, createdAtUtc: new Date().toISOString(), values: {} };
  for (const key of keys) {
    const value = read(key);
    if (value === null) continue;
    backup.values[key] = value;
    const target = targetPrefix ? `${targetPrefix}${key.replace(/^multiplo_/, '')}` : key;
    if (read(target) === null) write(target, value);
  }
  write(`${markerKey}_backup`, backup);
  const complete = { version: 1, completed: true, namespace, keys: Object.keys(backup.values) };
  write(markerKey, complete);
  return { migrated: Object.keys(backup.values).length > 0, idempotent: false, marker: complete, backup };
}

export function createProgressController({ api, context, storage = globalThis.localStorage, enabled = false, productId = PROGRESS_PRODUCT_ID } = {}) {
  let suspended = false; let conflict = null; let importPromise = null;
  const current = () => context?.get?.() || { profileId: null, generation: 0 };
  const allowed = () => Boolean(enabled && !suspended && current().profileId);
  async function getSummary() { if (!allowed()) return null; const requestGeneration = current().generation; const requestProfile = current().profileId; const result = await api.getSummary(requestProfile); if (requestGeneration !== current().generation) return { ignored: true }; if (result && (result.playerId !== requestProfile || result.productId !== productId)) throw jsonError('Resumen fuera de contexto.', 'context'); return result; }
  async function putSummary(summary, confirm = false) { if (!confirm) throw jsonError('Publicación requiere confirmación explícita.', 'confirmation-required'); const valid = validateSummary(summary); if (!allowed()) return { skipped: true }; try { return await api.putSummary(current().profileId, valid); } catch (error) { if (error.status === 403) suspended = true; if (error.status === 409) conflict = { local: valid, remote: error.body }; throw error; } }
  async function saveCheckpoint(checkpoint, confirm = false) { if (!confirm) throw jsonError('Checkpoint requiere confirmación explícita.', 'confirmation-required'); if (!allowed()) return { skipped: true }; const valid = { ...checkpoint, profileId: current().profileId, productId }; return api.checkpoint(current().profileId, checkpoint.sessionId, valid); }
  async function resumeCheckpoint(sessionId) { if (!allowed()) return null; const response = await api.resumeSession(current().profileId, sessionId); if (!response || response.profileId !== current().profileId || response.productId !== productId || response.sessionId !== sessionId || response.revoked) throw jsonError('Checkpoint ausente o fuera de contexto.', 'checkpoint-context'); return response; }
  function importPending({ consent = false } = {}) {
    if (!consent || !allowed()) return Promise.resolve(null);
    if (importPromise) return importPromise;
    const request = current();
    const outbox = createProgressOutbox({ storage, namespace: request.profileId });
    importPromise = outbox.importPending(api, { consent: true, signal: context?.signal?.() })
      .then((result) => context?.isCurrent?.(request.generation) === false ? { ...result, ignored: true } : result)
      .finally(() => { importPromise = null; });
    return importPromise;
  }
  return Object.freeze({ enabled: () => enabled, setEnabled: (value) => { enabled = value === true; }, getSummary, putSummary, saveCheckpoint, resumeCheckpoint, importPending, getConflict: () => conflict, suspend: () => { suspended = true; }, resume: () => { suspended = false; }, isSuspended: () => suspended, context: current });
}
