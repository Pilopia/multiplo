/**
 * Motor adaptativo local de M12 (#19).
 *
 * La frontera pública es pura: recibe evidencia ya disponible y devuelve un
 * plan para una actividad futura. No lee reloj, DOM, red ni genera eventos.
 * Los parámetros son conservadores y provisionales; requieren evaluación
 * escolar antes de interpretarse como reglas pedagógicas.
 */

export const ADAPTATION_VERSION = 'm12.1';
export const ADAPTATION_STORAGE_PREFIX = 'multiplo_adaptation_decisions_v1_';

export const ADAPTATION_MODES = Object.freeze(['greater_support', 'standard', 'greater_challenge']);
export const ADAPTATION_CONFIG = Object.freeze({
  version: ADAPTATION_VERSION,
  pendingSchoolEvaluation: true,
  modes: Object.freeze({
    greater_support: Object.freeze({ frequency: 1, thresholds: Object.freeze({ consecutiveErrors: 2 }) }),
    standard: Object.freeze({ frequency: 1, thresholds: Object.freeze({ insufficientEvidence: true }) }),
    greater_challenge: Object.freeze({ frequency: 1, thresholds: Object.freeze({ autonomousEvidence: 3 }) })
  })
});

const REPRESENTATIONS = Object.freeze(['groups', 'sum', 'count', 'array']);
const record = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const optionalBoolean = (value) => (typeof value === 'boolean' ? value : null);
const optionalCount = (value) => (Number.isInteger(value) && value >= 0 ? value : null);

function stableHash(value) {
  let hash = 2166136261;
  for (const char of String(value)) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pick(seed, values) {
  return values[stableHash(seed) % values.length];
}

/** Traduce únicamente señales explícitas; lo ausente permanece ausente. */
export function normalizeAdaptiveEvidence(input = {}) {
  const source = record(input) ? input : {};
  const hintsUsed = optionalCount(source.hintsUsed);
  const firstAttemptCorrect = optionalBoolean(source.firstAttemptCorrect);
  const autonomy = optionalBoolean(source.autonomy) === true && hintsUsed === 0 && firstAttemptCorrect === true
    ? true
    : (source.autonomy === false || hintsUsed > 0 || firstAttemptCorrect === false ? false : null);
  return Object.freeze({
    firstAttemptCorrect,
    consecutiveErrors: optionalCount(source.consecutiveErrors),
    hintsUsed,
    autonomy,
    transfer: optionalBoolean(source.transfer),
    retention: optionalBoolean(source.retention),
    activity: typeof source.activity === 'string' && source.activity ? source.activity : null,
    // La velocidad aislada no forma parte del contrato adaptativo.
    speed: null
  });
}

export function createAdaptiveSnapshot({ evidence = {}, version = ADAPTATION_VERSION, seed = '', namespace = 'guest', config = ADAPTATION_CONFIG } = {}) {
  if (typeof seed !== 'string' || !seed) throw new TypeError('La semilla adaptativa no puede estar vacía.');
  if (typeof namespace !== 'string' || !namespace) throw new TypeError('El namespace adaptativo es obligatorio.');
  return Object.freeze({
    version: typeof version === 'string' && version ? version : ADAPTATION_VERSION,
    seed,
    namespace,
    configVersion: config?.version || ADAPTATION_VERSION,
    evidence: normalizeAdaptiveEvidence(evidence)
  });
}

function reasonFor(mode, evidence, supportOffer) {
  if (supportOffer) return 'consecutive-errors-reinforcement';
  if (mode === 'greater_challenge') return 'autonomous-evidence';
  if (mode === 'greater_support') return 'supportive-evidence';
  if (evidence.firstAttemptCorrect === null && evidence.autonomy === null) return 'insufficient-evidence';
  return 'standard-evidence';
}

/** Devuelve siempre la misma decisión para el mismo snapshot. */
export function selectAdaptivePractice(snapshotInput = {}) {
  const snapshot = createAdaptiveSnapshot(snapshotInput);
  const evidence = snapshot.evidence;
  const supportOffer = evidence.consecutiveErrors !== null
    && evidence.consecutiveErrors >= ADAPTATION_CONFIG.modes.greater_support.thresholds.consecutiveErrors
    && snapshotInput.phase === 'reinforcement';
  const autonomous = evidence.autonomy === true
    && evidence.transfer === true
    && evidence.retention === true
    && evidence.consecutiveErrors === 0;
  const mode = supportOffer || evidence.autonomy === false || (evidence.consecutiveErrors !== null && evidence.consecutiveErrors >= 2)
    ? 'greater_support'
    : (autonomous ? 'greater_challenge' : 'standard');
  const representation = pick(`${snapshot.seed}:${snapshot.version}:representation`, REPRESENTATIONS);
  const variant = pick(`${snapshot.seed}:${snapshot.version}:variant`, ['equivalent-a', 'equivalent-b', 'equivalent-c']);
  return Object.freeze({
    version: snapshot.version,
    configVersion: snapshot.configVersion,
    seed: snapshot.seed,
    namespace: snapshot.namespace,
    mode,
    support: Object.freeze({
      offered: supportOffer,
      optional: true,
      kind: supportOffer ? 'alternative-representation' : null,
      phase: supportOffer ? 'reinforcement' : null
    }),
    representation,
    variant,
    reason: reasonFor(mode, evidence, supportOffer),
    evidence: snapshot.evidence
  });
}

export function planAdaptivePractice(input = {}) {
  return selectAdaptivePractice(input);
}

function storageKey(namespace) {
  return `${ADAPTATION_STORAGE_PREFIX}${String(namespace).replace(/[^A-Za-z0-9_.:-]/g, '_')}`;
}

export function createAdaptiveDecisionStore({ storage = globalThis.localStorage, namespace = 'guest', maxEntries = 40 } = {}) {
  const key = storageKey(namespace);
  let memory = [];
  function read() {
    try {
      const parsed = JSON.parse(storage?.getItem?.(key) || '[]');
      return Array.isArray(parsed) ? parsed : memory;
    } catch (_) { return memory; }
  }
  function append(decision) {
    const safe = { ...decision, namespace };
    const next = [...read(), safe].slice(-maxEntries);
    memory = next;
    try { storage?.setItem?.(key, JSON.stringify(next)); } catch (_) { /* memoria es el fallback */ }
    return safe;
  }
  return Object.freeze({ key, read: () => read().map((entry) => ({ ...entry })), append });
}

