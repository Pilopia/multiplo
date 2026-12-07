import { getDailyLearningDeltas } from './learning-history.js';
import { ANONYMOUS_METRICS_ENDPOINT, createAnonymousMetricsBatch, serializeAnonymousMetricsBatch } from './anonymous-metrics.js';

export const METRICS_OUTBOX_DATABASE = 'multiplo_metrics_outbox_v1';
export const METRICS_OUTBOX_STORE = 'queue';
export const METRICS_OUTBOX_LIMIT = 100;
export const METRICS_OUTBOX_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;
export const METRICS_OUTBOX_ATTEMPT_LIMIT = 3;
export const METRICS_BACKOFF_MS = [5_000, 30_000];
export { ANONYMOUS_METRICS_ENDPOINT };

const STORE_KEY = 'state';
const PAUSE_KEY = 'pause';
const COUNTERS = [
  'roundsStarted', 'roundsCompleted', 'roundsAbandoned', 'questionsAnswered',
  'firstAttemptCorrect', 'questionsWithHints', 'additionalAttempts', 'practiceSeconds'
];

function emptyCounter() {
  return Object.fromEntries(COUNTERS.map((name) => [name, 0]));
}

function counterValue(row, name) {
  return (Number(row?.counters?.actual?.[name]) || 0)
    + (Number(row?.counters?.repaso?.[name]) || 0);
}

function pairValue(pair, name) {
  return (Number(pair?.actual?.[name]) || 0)
    + (Number(pair?.repaso?.[name]) || 0);
}

function rowsByKey(rows) {
  return new Map((Array.isArray(rows) ? rows : []).map((row) => [`${row.dateUtc}:${row.table}`, row]));
}

export function deriveMetricRows(previousRows, currentRows) {
  const previous = rowsByKey(previousRows);
  const current = rowsByKey(currentRows);
  const keys = new Set([...previous.keys(), ...current.keys()]);
  const result = [];

  for (const key of keys) {
    const oldRow = previous.get(key);
    const newRow = current.get(key);
    const [dateUtc, tableText] = key.split(':');
    const counters = emptyCounter();
    for (const name of COUNTERS) {
      const before = counterValue(oldRow, name);
      const after = counterValue(newRow, name);
      counters[name] = Math.max(0, name === 'practiceSeconds'
        ? Math.floor(after) - Math.floor(before)
        : after - before);
    }
    const oldPairs = oldRow?.pairs || {};
    const newPairs = newRow?.pairs || {};
    const operations = Object.keys({ ...oldPairs, ...newPairs }).map((pairKey) => {
      const b = Number(pairKey.split(':')[1]);
      return {
        b,
        questionsAnswered: Math.max(0, pairValue(newPairs[pairKey], 'questionsAnswered') - pairValue(oldPairs[pairKey], 'questionsAnswered')),
        firstAttemptCorrect: Math.max(0, pairValue(newPairs[pairKey], 'firstAttemptCorrect') - pairValue(oldPairs[pairKey], 'firstAttemptCorrect'))
      };
    }).filter((operation) => operation.questionsAnswered || operation.firstAttemptCorrect);

    if (COUNTERS.some((name) => counters[name] > 0) || operations.length) {
      result.push({ date: dateUtc, table: Number(tableText), ...counters, operations });
    }
  }
  return result;
}
const deltaRows = deriveMetricRows;

function openDatabase(indexedDBImpl) {
  if (!indexedDBImpl) return Promise.reject(new Error('IndexedDB no disponible'));
  return new Promise((resolve, reject) => {
    const request = indexedDBImpl.open(METRICS_OUTBOX_DATABASE, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(METRICS_OUTBOX_STORE)) {
        request.result.createObjectStore(METRICS_OUTBOX_STORE, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('No se pudo abrir IndexedDB'));
  });
}

function writeState(database, update, key = STORE_KEY, { guardPause = false } = {}) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(METRICS_OUTBOX_STORE, 'readwrite');
    const store = transaction.objectStore(METRICS_OUTBOX_STORE);
    const request = store.get(key);
    const pauseRequest = guardPause ? store.get(PAUSE_KEY) : null;
    let current = null;
    let pauseState = null;
    let stateLoaded = false;
    let pauseLoaded = !guardPause;
    let applied = false;
    let settled = false;
    const apply = () => {
      if (settled || !stateLoaded || !pauseLoaded) return;
      settled = true;
      if (guardPause && pauseState?.paused) return;
      try {
        const next = update(current);
        if (next) store.put({ ...next, key });
        else store.delete(key);
        applied = true;
      } catch (error) {
        transaction.abort();
        reject(error);
      }
    };
    request.onsuccess = () => { current = request.result || null; stateLoaded = true; apply(); };
    if (pauseRequest) pauseRequest.onsuccess = () => { pauseState = pauseRequest.result || false; pauseLoaded = true; apply(); };
    request.onerror = () => reject(request.error || new Error('No se pudo leer la cola'));
    if (pauseRequest) pauseRequest.onerror = () => reject(pauseRequest.error || new Error('No se pudo leer la pausa global'));
    transaction.oncomplete = () => resolve(applied);
    transaction.onabort = transaction.onerror = () => reject(transaction.error || new Error('No se pudo guardar la cola'));
  });
}

function readState(database, key = STORE_KEY) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(METRICS_OUTBOX_STORE, 'readonly');
    const request = transaction.objectStore(METRICS_OUTBOX_STORE).get(key);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error('No se pudo leer la cola'));
  });
}

function newUuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
    const value = Math.floor(Math.random() * 16);
    return (character === 'x' ? value : (value & 0x3) | 0x8).toString(16);
  });
}

function pruneState(state, now) {
  const cutoff = now.valueOf() - METRICS_OUTBOX_RETENTION_MS;
  state.pending = (state.pending || []).filter((batch) => batch.createdAt >= cutoff && batch.attempts < METRICS_OUTBOX_ATTEMPT_LIMIT);
  state.completedEvents = (state.completedEvents || []).slice(-1200);
  return state;
}

export function createMetricsOutbox({
  enabled = false,
  indexedDB: indexedDBImpl = globalThis.indexedDB,
  fetchImpl = globalThis.fetch?.bind(globalThis),
  endpoint = ANONYMOUS_METRICS_ENDPOINT,
  now = () => new Date(),
  uuid = newUuid,
  session = null,
  contextKey = 'state'
} = {}) {
  function resolveContextKey() {
    const value = typeof contextKey === 'function' ? contextKey() : contextKey;
    return typeof value === 'string' && value ? value : 'state';
  }

  function stateKey() {
    const value = resolveContextKey();
    return value === 'state' ? STORE_KEY : `${STORE_KEY}:${encodeURIComponent(value)}`;
  }

  async function isGloballyPaused() {
    const database = await openDatabase(indexedDBImpl);
    try { return Boolean((await readState(database, PAUSE_KEY))?.paused); }
    finally { database.close(); }
  }

  async function setGlobalPause(paused) {
    const database = await openDatabase(indexedDBImpl);
    try { await writeState(database, () => paused ? { version: 1, paused: true } : null, PAUSE_KEY); }
    finally { database.close(); }
  }

  async function mutate(operation, options = {}) {
    const database = await openDatabase(indexedDBImpl);
    try { return await writeState(database, operation, stateKey(), options); }
    finally {
      database.close();
    }
  }

  async function initialize(historyState) {
    if (!enabled || await isGloballyPaused()) return false;
    const baseline = getDailyLearningDeltas(historyState);
    await mutate((state) => state || ({ version: 1, cursor: baseline, pending: [], completedEvents: [] }));
    await drain();
  }

  async function capture(eventId, historyState) {
    if (!enabled || typeof eventId !== 'string' || !eventId || await isGloballyPaused()) return false;
    const currentRows = getDailyLearningDeltas(historyState);
    let captured = false;
    const applied = await mutate((state) => {
      const current = state || { version: 1, cursor: currentRows, pending: [], completedEvents: [] };
      pruneState(current, now());
      if (current.paused) return current;
      if (current.completedEvents.includes(eventId)) return current;

      const deltas = deltaRows(current.cursor, currentRows);
      for (const row of deltas) {
        current.pending.push({
          payload: createAnonymousMetricsBatch(row, { batchId: uuid(), now }),
          createdAt: now().valueOf(),
          attempts: 0,
          lastAttemptAt: null,
          status: 'pending',
          origin: endpoint,
          destination: endpoint
        });
      }
      while (current.pending.length > METRICS_OUTBOX_LIMIT) current.pending.shift();
      current.cursor = currentRows;
      current.completedEvents.push(eventId);
      current.completedEvents = current.completedEvents.slice(-1200);
      captured = true;
      return current;
    }, { guardPause: true });
    if (!applied) return false;
    if (captured) await drain();
    return captured;
  }

  async function takeNextAttempt() {
    let selected = null;
    await mutate((state) => {
      if (!state) return null;
      const current = pruneState(state, now());
      if (current.paused) return current;
      const timestamp = now().valueOf();
      const index = current.pending.findIndex((batch) => {
        if (batch.attempts >= METRICS_OUTBOX_ATTEMPT_LIMIT || ['terminal', 'paused', 'quarantined'].includes(batch.status)) return false;
        const delay = batch.attempts === 0 ? 0 : METRICS_BACKOFF_MS[Math.min(batch.attempts - 1, METRICS_BACKOFF_MS.length - 1)];
        return batch.lastAttemptAt === null || timestamp - batch.lastAttemptAt >= delay;
      });
      if (index < 0) return current;
      const batch = current.pending[index];
      batch.attempts += 1;
      batch.lastAttemptAt = timestamp;
      batch.status = 'claimed';
      selected = JSON.parse(JSON.stringify(batch));
      return current;
    });
    return selected;
  }

  async function settle(batchId, outcome) {
    if (outcome === 'paused') await setGlobalPause(true);
    await mutate((state) => {
      if (!state) return null;
      // Apply a fail-closed pause before pruning. A third 403/423 attempt
      // must leave the queue paused even when the exhausted batch is removed.
      const current = state;
      const batch = current.pending.find((item) => item.payload.batchId === batchId);
      if (batch && outcome === 'accepted') current.pending = current.pending.filter((item) => item.payload.batchId !== batchId);
      else if (batch) {
        batch.status = ['terminal', 'paused', 'quarantined'].includes(outcome) ? outcome : (batch.attempts >= METRICS_OUTBOX_ATTEMPT_LIMIT ? 'terminal' : 'pending');
        if (outcome === 'paused') current.paused = true;
      }
      return pruneState(current, now());
    });
  }

  async function drain() {
    if (!enabled || typeof fetchImpl !== 'function') return false;
    try {
      if (await isGloballyPaused()) return false;
      const database = await openDatabase(indexedDBImpl);
      try {
        const state = await readState(database, stateKey());
        if (state?.paused) return false;
      } finally { database.close(); }
    } catch { return false; }
    let batch;
    try { batch = await takeNextAttempt(); } catch { return false; }
    if (!batch) return false;
    if (!batch.destination) {
      try { await settle(batch.payload.batchId, 'quarantined'); } catch { return false; }
      return false;
    }
    let outcome = 'recoverable';
    try {
      const response = session
        ? await session.send(batch.payload, { endpoint: batch.destination, now })
        : await fetchImpl(batch.destination, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: serializeAnonymousMetricsBatch(batch.payload, { now }) });
      let body = {};
      try { body = await response.json(); } catch { /* body vacío */ }
      if (response.status === 202 && body?.accepted === true && typeof body?.duplicate === 'boolean') outcome = 'accepted';
      else if ([403, 423].includes(response.status)) outcome = 'paused';
      else if (response.status === 401) {
        session?.clear();
      }
      else if (response.status === 409 || (response.status >= 400 && response.status < 500 && response.status !== 429)) outcome = 'terminal';
    } catch (error) {
      // La sesión anónima debe fallar cerrado si el servidor revoca o bloquea
      // la sesión antes de que exista una respuesta del destino de métricas.
      if ([403, 423].includes(Number(error?.status))) outcome = 'paused';
      // Red/5xx/429 y errores desconocidos conservan el lote para reintento.
    }
    try { await settle(batch.payload.batchId, outcome); } catch { return false; }
    return outcome === 'accepted';
  }

  async function clear() {
    try {
      const database = await openDatabase(indexedDBImpl);
      try {
        await writeState(database, () => null, stateKey());
        await writeState(database, () => null, PAUSE_KEY);
      } finally { database.close(); }
    } catch { /* Storage failure must not affect the game. */ }
  }

  return { initialize, capture, drain, clear };
}
