/**
 * Retos voluntarios entre niveles (#18).
 *
 * Este módulo es deliberadamente independiente de progression.js y
 * learning-history.js: su evidencia es exploratoria y nunca se convierte en
 * una ronda, estrella, factor o desbloqueo.
 */
import { getCatalogLevel, getEnabledLevels, OBJECTIVE_CATALOG } from './world-catalog.js';
import { createAprendeModel } from './aprende.js';
import {
  OPTIONAL_TYPES,
  generateOptionalActivity,
  evaluateOptionalActivity,
  seededRandom
} from './optional-practice.js';

export const TRANSITION_CHALLENGE_VERSION = 'm11.1';
export const TRANSITION_STORAGE_KEY = 'multiplo_transition_challenge_v1';
export const TRANSITION_ACTIVITY_TYPES = Object.freeze({
  GROUPING: 'grouping',
  INTERVAL_COUNTING: OPTIONAL_TYPES.SKIP_COUNTING,
  PATTERN: OPTIONAL_TYPES.ARITHMETIC_PATTERN,
  OPERATION: 'operation'
});
const ACTIVITY_TYPES = Object.freeze(Object.values(TRANSITION_ACTIVITY_TYPES));
const record = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const clone = (value) => structuredClone(value);
const nonEmpty = (value) => typeof value === 'string' && value.trim().length > 0;
const validTable = (table) => Number.isInteger(table) && table >= 1 && table <= 10;

function shuffle(values, random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function enabledLevel(table) {
  const level = getCatalogLevel(table);
  if (!level) throw new RangeError('El objetivo del reto no pertenece al catálogo habilitado.');
  return level;
}

function makeGrouping(a, b, seed) {
  return { type: TRANSITION_ACTIVITY_TYPES.GROUPING, id: `grouping-${seed}`, a, b, product: a * b,
    prompt: `Construye ${a} grupos de ${b}.`, groups: Array.from({ length: a }, () => b),
    representation: `${a} grupos de ${b} = ${a * b}`, answer: a * b, options: [a * b, a * (b === 10 ? 9 : b + 1), a * (b === 1 ? 2 : b - 1)] };
}

function makeOperation(a, b, seed) {
  const values = [b, b === 10 ? 9 : b + 1, b === 1 ? 2 : b - 1];
  return { type: TRANSITION_ACTIVITY_TYPES.OPERATION, id: `operation-${seed}`, a, b, product: a * b,
    prompt: `¿Cuánto es ${a} × ${b}?`, answer: a * b,
    options: shuffle(values.map((factor) => a * factor), seededRandom(`${seed}:options`)) };
}

function makeOptional(type, a, b, seed) {
  const common = { seed, start: Math.max(1, a), step: Math.max(1, b), length: 4 };
  const activity = type === TRANSITION_ACTIVITY_TYPES.INTERVAL_COUNTING
    ? generateOptionalActivity(OPTIONAL_TYPES.SKIP_COUNTING, common)
    : generateOptionalActivity(OPTIONAL_TYPES.ARITHMETIC_PATTERN, common);
  return { ...activity, a, b, orientation: `${a} grupos de ${b}` };
}

function makeActivity(type, a, b, seed) {
  if (type === TRANSITION_ACTIVITY_TYPES.GROUPING) return makeGrouping(a, b, seed);
  if (type === TRANSITION_ACTIVITY_TYPES.OPERATION) return makeOperation(a, b, seed);
  return makeOptional(type, a, b, seed);
}

export function getTransitionTarget(table, catalog = getEnabledLevels()) {
  const current = catalog.find((level) => level.table === Number(table));
  if (!current) return null;
  const next = catalog.find((level) => level.table === current.table + 1) || null;
  if (!next) return null;
  return { table: next.table, levelId: next.levelId, objective: next.objectives[0]?.id || OBJECTIVE_CATALOG[0].id,
    text: next.objectives[0]?.text || OBJECTIVE_CATALOG[0].text, a: next.a, b: next.factors[0] };
}

export function createTransitionChallenge({ table, seed, enabledFactors, generatorVersion = TRANSITION_CHALLENGE_VERSION } = {}) {
  const sourceTable = Number(table);
  enabledLevel(sourceTable);
  if (!validTable(sourceTable) || !nonEmpty(seed)) throw new TypeError('El reto necesita una tabla y una semilla válidas.');
  const factors = [...new Set((enabledFactors || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).filter((b) => Number.isInteger(b) && b >= 1 && b <= 10))];
  if (!factors.length) throw new RangeError('El reto necesita al menos un factor habilitado.');
  const random = seededRandom(`${generatorVersion}:${seed}:${sourceTable}`);
  const target = getTransitionTarget(sourceTable);
  const a = sourceTable;
  const b = factors[Math.floor(random() * factors.length) % factors.length];
  const types = shuffle([...ACTIVITY_TYPES], random);
  const activities = types.map((type, index) => makeActivity(type, a, b, `${seed}:${index}`));
  const challenge = {
    version: 1, generatorVersion, challengeId: `transition-${seed}`, seed: String(seed), table: sourceTable,
    enabledFactors: factors, target, activities, demonstration: target ? createAprendeModel(target.a, target.b) : null
  };
  return validateTransitionChallenge(challenge);
}

export function validateTransitionChallenge(challenge) {
  if (!record(challenge) || challenge.version !== 1 || !nonEmpty(challenge.challengeId) || !nonEmpty(challenge.seed) ||
      !validTable(challenge.table) || !nonEmpty(challenge.generatorVersion) || !Array.isArray(challenge.enabledFactors) ||
      !challenge.enabledFactors.length || !Array.isArray(challenge.activities) || challenge.activities.length !== 4) {
    throw new TypeError('Reto de transición inválido.');
  }
  if (new Set(challenge.activities.map((activity) => activity.type)).size !== 4 ||
      challenge.activities.some((activity) => !ACTIVITY_TYPES.includes(activity.type))) throw new TypeError('Actividades de transición inválidas.');
  if (challenge.target && challenge.target.table > 10) throw new RangeError('El reto no puede crear tabla 11.');
  return clone(challenge);
}

export function createTransitionState(challenge) {
  validateTransitionChallenge(challenge);
  return { version: 1, challengeId: challenge.challengeId, activityIndex: 0, answers: [], hints: [],
    demonstrationSeen: false, result: null, status: 'active' };
}

export function validateTransitionState(state) {
  if (!record(state) || state.version !== 1 || !nonEmpty(state.challengeId) || !Number.isInteger(state.activityIndex) ||
      state.activityIndex < 0 || state.activityIndex > 4 || !Array.isArray(state.answers) || !Array.isArray(state.hints) ||
      !['active', 'completed', 'skipped', 'abandoned'].includes(state.status)) throw new TypeError('Estado de reto inválido.');
  return clone(state);
}

export function serializeTransitionCheckpoint(challenge, state) {
  return { version: 1, namespace: 'guest', challenge: validateTransitionChallenge(challenge), state: validateTransitionState(state) };
}

export function deserializeTransitionCheckpoint(value) {
  if (!record(value) || value.version !== 1 || value.namespace !== 'guest') throw new TypeError('Checkpoint de reto incompatible.');
  const challenge = validateTransitionChallenge(value.challenge);
  const state = validateTransitionState(value.state);
  if (state.challengeId !== challenge.challengeId) throw new TypeError('Checkpoint de reto cruzado.');
  return { challenge, state };
}

export function createTransitionStore({ storage = globalThis.localStorage, key = TRANSITION_STORAGE_KEY } = {}) {
  let memory = null;
  const read = () => {
    if (memory) return clone(memory);
    try { const raw = storage?.getItem(key); return raw ? deserializeTransitionCheckpoint(JSON.parse(raw)) : null; } catch { return null; }
  };
  const write = (challenge, state) => {
    const checkpoint = serializeTransitionCheckpoint(challenge, state);
    memory = checkpoint;
    try { storage?.setItem(key, JSON.stringify(checkpoint)); return { persisted: true, checkpoint: clone(checkpoint) }; }
    catch { return { persisted: false, checkpoint: clone(checkpoint), warning: 'El reto continúa en esta sesión; no se pudo guardar.' }; }
  };
  const clear = () => { memory = null; try { storage?.removeItem(key); } catch {} };
  return Object.freeze({ read, write, clear, key });
}

export function createTransitionCoordinator({ challenge, storage, store } = {}) {
  const validChallenge = validateTransitionChallenge(challenge);
  const persistence = store || createTransitionStore({ storage });
  let state = createTransitionState(validChallenge);
  const save = () => persistence.write(validChallenge, state);
  const transition = (patch) => { state = validateTransitionState({ ...state, ...clone(patch) }); save(); return clone(state); };
  const answer = (value) => {
    if (state.status !== 'active' || state.activityIndex >= validChallenge.activities.length) return clone(state);
    const activity = validChallenge.activities[state.activityIndex];
    const result = activity.type === TRANSITION_ACTIVITY_TYPES.GROUPING || activity.type === TRANSITION_ACTIVITY_TYPES.OPERATION
      ? { correct: Number(value) === activity.answer, answer: activity.answer, explanation: activity.representation || activity.prompt }
      : evaluateOptionalActivity(activity, value);
    const answers = [...state.answers, { index: state.activityIndex, value: Number(value), correct: result.correct }];
    const nextIndex = result.correct ? state.activityIndex + 1 : state.activityIndex;
    state = validateTransitionState({ ...state, answers, activityIndex: nextIndex, result: { ...result, index: state.activityIndex } });
    if (nextIndex === validChallenge.activities.length) state = validateTransitionState({ ...state, status: 'completed' });
    save();
    return { ...result, state: clone(state) };
  };
  const help = () => { state = validateTransitionState({ ...state, hints: [...state.hints, state.activityIndex] }); save(); return clone(state); };
  const restart = () => { state = createTransitionState(validChallenge); save(); return clone(state); };
  const skip = () => transition({ status: 'skipped' });
  const abandon = () => transition({ status: 'abandoned' });
  const recover = () => { const saved = persistence.read(); if (saved?.challenge.challengeId === validChallenge.challengeId) state = saved.state; return clone(state); };
  return Object.freeze({ challenge: clone(validChallenge), answer, help, restart, skip, abandon, recover, snapshot: () => clone(state), save });
}
