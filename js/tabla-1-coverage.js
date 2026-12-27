/**
 * Almacén local de cobertura explícita 1 × 1 … 1 × 10 por perfil (namespace) para Tabla del 1.
 * Separado estrictamente del cálculo de dominio (progressionState) y del progreso clásico.
 */

export const TABLA_1_COVERAGE_VERSION = 1;
export const TABLA_1_COVERAGE_KEY_PREFIX = 'multiplo_tabla1_coverage_v1_';
export const TABLA_1_ALL_FACTORS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

export function normalizeTabla1Namespace(namespace) {
  const raw = typeof namespace === 'string' ? namespace.trim() : '';
  return raw || 'guest';
}

export function getTabla1CoverageStorageKey(namespace) {
  return `${TABLA_1_COVERAGE_KEY_PREFIX}${normalizeTabla1Namespace(namespace)}`;
}

export function createEmptyTabla1Coverage(namespace = 'guest') {
  return Object.freeze({
    version: TABLA_1_COVERAGE_VERSION,
    namespace: normalizeTabla1Namespace(namespace),
    introCompleted: false,
    commuteCompleted: false,
    coveredFactors: Object.freeze([])
  });
}

export function normalizeTabla1Coverage(raw, namespace = 'guest') {
  const ns = normalizeTabla1Namespace(namespace);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createEmptyTabla1Coverage(ns);
  }
  const factors = Array.isArray(raw.coveredFactors)
    ? Array.from(new Set(raw.coveredFactors.map((value) => Number(value)).filter((n) => Number.isInteger(n) && n >= 1 && n <= 10))).sort((a, b) => a - b)
    : [];
  return Object.freeze({
    version: TABLA_1_COVERAGE_VERSION,
    namespace: ns,
    introCompleted: raw.introCompleted === true,
    commuteCompleted: raw.commuteCompleted === true,
    coveredFactors: Object.freeze(factors)
  });
}

export function readTabla1Coverage(storage, namespace = 'guest') {
  const ns = normalizeTabla1Namespace(namespace);
  if (!storage || typeof storage.getItem !== 'function') return createEmptyTabla1Coverage(ns);
  try {
    const raw = storage.getItem(getTabla1CoverageStorageKey(ns));
    if (!raw) return createEmptyTabla1Coverage(ns);
    return normalizeTabla1Coverage(JSON.parse(raw), ns);
  } catch {
    return createEmptyTabla1Coverage(ns);
  }
}

export function writeTabla1Coverage(storage, namespace = 'guest', state = {}) {
  const ns = normalizeTabla1Namespace(namespace);
  const normalized = normalizeTabla1Coverage(state, ns);
  if (storage && typeof storage.setItem === 'function') {
    try {
      storage.setItem(getTabla1CoverageStorageKey(ns), JSON.stringify(normalized));
    } catch {
      // Ignora cuotas o bloqueos de almacenamiento sin romper la sesión.
    }
  }
  return normalized;
}

export function recordTabla1IntroCompleted(storage, namespace = 'guest') {
  const current = readTabla1Coverage(storage, namespace);
  if (current.introCompleted) return current;
  return writeTabla1Coverage(storage, namespace, {
    ...current,
    introCompleted: true
  });
}

export function recordTabla1CommuteCompleted(storage, namespace = 'guest') {
  const current = readTabla1Coverage(storage, namespace);
  if (current.commuteCompleted) return current;
  return writeTabla1Coverage(storage, namespace, {
    ...current,
    commuteCompleted: true
  });
}

/**
 * Sólo la evidencia directa de multiplicación (family === 'multiplicacion', a === 1, b ∈ 1..10, correct === true)
 * acredita cobertura de 1 × b. Conteos, patrones, sumas repetidas, agrupaciones o demos nunca acreditan.
 */
export function isDirectTabla1MultiplicationEvidence(activity, result = {}) {
  if (!activity || typeof activity !== 'object') return false;
  if (activity.family !== 'multiplicacion') return false;
  if (activity.optional === true || activity.evaluable === false) return false;
  if (result?.correct !== true) return false;
  const a = Number(activity.payload?.a ?? activity.table);
  const b = Number(activity.payload?.b);
  return a === 1 && Number.isInteger(b) && b >= 1 && b <= 10;
}

export function recordTabla1MultiplicationCoverage(storage, namespace = 'guest', activity = null, result = {}) {
  const current = readTabla1Coverage(storage, namespace);
  if (!isDirectTabla1MultiplicationEvidence(activity, result)) return current;
  const b = Number(activity.payload.b);
  if (current.coveredFactors.includes(b)) return current;
  return writeTabla1Coverage(storage, namespace, {
    ...current,
    coveredFactors: [...current.coveredFactors, b]
  });
}

export function getPendingTabla1Factors(coverage) {
  const covered = new Set(Array.isArray(coverage?.coveredFactors) ? coverage.coveredFactors : []);
  return TABLA_1_ALL_FACTORS.filter((factor) => !covered.has(factor));
}

export function isTabla1PracticeComplete(coverage) {
  return getPendingTabla1Factors(coverage).length === 0;
}
