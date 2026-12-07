const COUNTERS = [
  'roundsStarted', 'roundsCompleted', 'roundsAbandoned', 'questionsAnswered',
  'firstAttemptCorrect', 'questionsWithHints', 'additionalAttempts', 'practiceSeconds'
];

const DTO_KEYS = [
  'schemaVersion', 'batchId', 'date', 'table', ...COUNTERS, 'operations'
];
const OPERATION_KEYS = ['b', 'questionsAnswered', 'firstAttemptCorrect'];
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const UTC_DATE = /^\d{4}-\d{2}-\d{2}$/;
export const ANONYMOUS_METRICS_ENDPOINT = 'https://api.pilopia.com/api/v1/analytics/multiplo/deltas';
export const ANONYMOUS_METRICS_GUEST_ENDPOINT = 'https://api.pilopia.com/api/v1/auth/guest';
export const ANONYMOUS_METRICS_MAX_BYTES = 4096;

function fail(message) { throw new TypeError(`Lote de métricas inválido: ${message}`); }
function isPlainObject(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function integerCounter(value, name) {
  if (!Number.isInteger(value) || value < 0 || value > 1_000_000) fail(`${name} fuera de rango`);
}
function dateIsValid(date, now) {
  if (!UTC_DATE.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) return false;
  const today = new Date(now()).toISOString().slice(0, 10);
  const delta = parsed.valueOf() - new Date(`${today}T00:00:00.000Z`).valueOf();
  return delta <= 0 && delta >= -100 * 24 * 60 * 60 * 1000;
}

export function validateAnonymousMetricsBatch(batch, { now = () => new Date() } = {}) {
  if (!isPlainObject(batch)) fail('se esperaba un objeto');
  const keys = Object.keys(batch).sort();
  if (keys.join('|') !== [...DTO_KEYS].sort().join('|')) fail('claves no permitidas o faltantes');
  if (batch.schemaVersion !== 1) fail('schemaVersion');
  if (typeof batch.batchId !== 'string' || !UUID_V4.test(batch.batchId)) fail('batchId debe ser UUIDv4');
  if (typeof batch.date !== 'string' || !dateIsValid(batch.date, now)) fail('date UTC inválida');
  if (!Number.isInteger(batch.table) || batch.table < 1 || batch.table > 10) fail('table');
  for (const name of COUNTERS) integerCounter(batch[name], name);
  if (!Array.isArray(batch.operations) || batch.operations.length > 10) fail('operations');
  const seen = new Set();
  let operationQuestions = 0;
  let operationCorrect = 0;
  for (const operation of batch.operations) {
    if (!isPlainObject(operation) || Object.keys(operation).sort().join('|') !== OPERATION_KEYS.sort().join('|')) fail('operación con claves extra');
    if (!Number.isInteger(operation.b) || operation.b < 1 || operation.b > 10 || seen.has(operation.b)) fail('operación duplicada');
    seen.add(operation.b);
    integerCounter(operation.questionsAnswered, 'operation.questionsAnswered');
    integerCounter(operation.firstAttemptCorrect, 'operation.firstAttemptCorrect');
    if (operation.firstAttemptCorrect > operation.questionsAnswered) fail('aciertos superiores a preguntas');
    operationQuestions += operation.questionsAnswered;
    operationCorrect += operation.firstAttemptCorrect;
  }
  if (operationQuestions > batch.questionsAnswered || operationCorrect > batch.firstAttemptCorrect) fail('sumas de operaciones incoherentes');
  if (batch.firstAttemptCorrect > batch.questionsAnswered) fail('aciertos superiores a preguntas');
  const encoded = new TextEncoder().encode(JSON.stringify(batch));
  if (encoded.length > ANONYMOUS_METRICS_MAX_BYTES) fail('supera 4096 bytes');
  return batch;
}

export function serializeAnonymousMetricsBatch(batch, options = {}) {
  validateAnonymousMetricsBatch(batch, options);
  return JSON.stringify(batch);
}

export function createAnonymousMetricsBatch(row, { batchId, now = () => new Date() } = {}) {
  const id = batchId || globalThis.crypto?.randomUUID?.();
  if (!id) fail('batchId requerido');
  const batch = {
    schemaVersion: 1, batchId: id, date: row.date ?? row.dateUtc, table: row.table,
    roundsStarted: row.roundsStarted ?? 0, roundsCompleted: row.roundsCompleted ?? 0,
    roundsAbandoned: row.roundsAbandoned ?? 0, questionsAnswered: row.questionsAnswered ?? 0,
    firstAttemptCorrect: row.firstAttemptCorrect ?? 0, questionsWithHints: row.questionsWithHints ?? 0,
    additionalAttempts: row.additionalAttempts ?? 0, practiceSeconds: row.practiceSeconds ?? 0,
    operations: Array.isArray(row.operations) ? row.operations : []
  };
  validateAnonymousMetricsBatch(batch, { now });
  return batch;
}

export { COUNTERS as ANONYMOUS_METRICS_COUNTERS };
