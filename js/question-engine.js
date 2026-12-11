/**
 * Múltiplo — Motor de Preguntas y Ronda de Ejercicios
 * Alcance: MVP-04 (Issue #4 - Motor de preguntas: tres ejercicios por ronda y lógica de validación)
 *
 * Cumple con:
 * - Correspondencia de niveles: Nivel 1 -> a=2, Nivel 2 -> a=3, Nivel 3 -> a=4, Nivel 4 -> a=5
 * - Segundo factor 'b' en 1..5, con la convención canónica a × b = a grupos de b
 * - 20 parejas válidas en total (5 por nivel)
 * - 4 preguntas evaluables después de Aprende, en orden obligatorio:
 *     Pregunta 2: visual (contar grupos)
 *     Pregunta 3: visual (contar grupos)
 *     Pregunta 4: multiplicación numérica (sin objetos por defecto, con Pista)
 *     Pregunta 5: selección de operación (tres operaciones con mismo 'a' y 'b' distinto, con Pista)
 * - Exactamente 3 alternativas por pregunta, 1 correcta y 2 distractores matemáticamente válidos
 * - Modalidad 4: 3 resultados numéricos distintos
 * - Modalidad 5: 3 operaciones con mismo primer factor y segundos factores distintos; evalúa por producto
 * - Registro inmutable de primer intento por pregunta (0..4 aciertos)
 * - Reintentos ilimitados sin penalización ni castigo
 * - Historial local tolerante de operaciones falladas para priorización limitada sin pérdida de variedad
 */

import {
  createAprendeModel,
  numberToWord,
  formatGroupDescription,
  validateAprendeFactors,
  MANZANA_ASSET
} from './aprende.js';

import {
  LEVELS_CATALOG
} from './progression.js';
import { getAllCatalogPairs as getWorldCatalogPairs, getCatalogLevel, getEnabledLevels } from './world-catalog.js';
import {
  createSupportState,
  createFirstErrorFeedback,
  recordSupportAnswer,
  offerAlternativeSupport
} from './contextual-feedback.js';
import { planAdaptivePractice, createAdaptiveDecisionStore, ADAPTATION_VERSION } from './adaptive-practice.js';
import { ACTIVITY_CATALOG_VERSION, generateCatalogActivity, selectCatalogActivities, validateActivity } from './activity-catalog.js';

export { LEVELS_CATALOG };

export const LEVEL_TO_TABLE = Object.freeze(Object.fromEntries(getEnabledLevels().map((item) => [item.level, item.table])));
export const VALID_LEVELS = Object.freeze(getEnabledLevels().map((item) => item.level));
export const VALID_B_VALUES = Object.freeze(getEnabledLevels()[0]?.factors || []);

export const MODALITIES = Object.freeze({
  PREGUNTA_2: 2, // visual
  PREGUNTA_3: 3, // visual
  PREGUNTA_4: 4, // multiplicación con pista
  PREGUNTA_5: 5  // selección de operación
});

export const FAILED_OPS_STORAGE_KEY = 'multiplo_failed_operations';
export const ACTIVITY_PLAN_STORAGE_KEY = 'multiplo_activity_plan_v1';
export const GENERATOR_VERSION = 'm09.1';
export { ACTIVITY_CATALOG_VERSION, generateCatalogActivity, selectCatalogActivities, validateActivity };
export { planAdaptivePractice, createAdaptiveDecisionStore, ADAPTATION_VERSION };

export const HINT_LEVELS = Object.freeze({ NONE: 0, GROUPS: 1, PARTIAL_COUNT: 2, FULL_EXPLANATION: 3 });

function stableHash(value) {
  let hash = 2166136261;
  for (const char of String(value)) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createSeededRandom(seed) {
  let state = stableHash(seed) || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(values, randomFn) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeHistory(history) {
  const entries = Array.isArray(history) ? history : [];
  return entries.filter((entry) => entry && Number.isInteger(entry.a) && entry.a >= 1 && entry.a <= 10 && Number.isInteger(entry.b) && entry.b >= 1 && entry.b <= 10)
    .map(({ a, b, weight = 1 }) => ({ a, b, weight: Number.isFinite(weight) && weight > 0 ? weight : 1 }));
}

/** Normaliza el contrato puro de generación; no lee reloj, red ni almacenamiento. */
export function normalizeGenerationInput(input = {}) {
  const seed = typeof input.seed === 'string' ? input.seed.trim() : '';
  if (!seed) throw new TypeError('La semilla de generación no puede estar vacía.');
  const generatorVersion = typeof input.generatorVersion === 'string' && input.generatorVersion.trim()
    ? input.generatorVersion.trim() : GENERATOR_VERSION;
  const sourceConfig = input.config && typeof input.config === 'object' ? input.config : input;
  const table = Number(sourceConfig.table ?? sourceConfig.level ?? 1);
  if (!Number.isInteger(table) || table < 1 || table > 10) throw new RangeError('La tabla debe estar entre 1 y 10.');
  const modalities = Array.isArray(sourceConfig.modalities) && sourceConfig.modalities.length === 4
    ? sourceConfig.modalities.map(Number) : [MODALITIES.PREGUNTA_2, MODALITIES.PREGUNTA_3, MODALITIES.PREGUNTA_4, MODALITIES.PREGUNTA_5];
  if (modalities.some((modality) => ![2, 3, 4, 5].includes(modality))) throw new RangeError('Modalidad inválida.');
  const history = normalizeHistory(input.history ?? input.failedHistory ?? sourceConfig.history);
  const pendingFactors = [...new Set((sourceConfig.pendingFactors || []).filter((b) => Number.isInteger(b) && b >= 1 && b <= 10))];
  const coveredFactors = [...new Set((sourceConfig.coveredFactors || []).filter((b) => Number.isInteger(b) && b >= 1 && b <= 10))];
  return Object.freeze({
    seed,
    generatorVersion,
    catalogVersion: typeof input.catalogVersion === 'string' && input.catalogVersion.trim() ? input.catalogVersion.trim() : ACTIVITY_CATALOG_VERSION,
    objective: input.objective || null,
    snapshot: input.snapshot && typeof input.snapshot === 'object' ? Object.freeze({ ...input.snapshot }) : null,
    config: Object.freeze({ table, roundSize: 4, modalities: Object.freeze([...modalities]), pendingFactors: Object.freeze(pendingFactors), coveredFactors: Object.freeze(coveredFactors) }),
    history: Object.freeze(history.map((entry) => Object.freeze({ ...entry })))
  });
}

/** Genera un plan de actividades AI-03 sin tocar el plan de la ronda clásica. */
export function generateCatalogPlan({ seed, count = 4, exclude = [], ...options } = {}) {
  if (typeof seed !== 'string' || !seed.trim()) throw new TypeError('La semilla de generación no puede estar vacía.');
  const activities = selectCatalogActivities({ seed, count, exclude, ...options });
  return Object.freeze({ catalogVersion: ACTIVITY_CATALOG_VERSION, seed, count: activities.length, activities, representation: JSON.stringify({ catalogVersion: ACTIVITY_CATALOG_VERSION, seed, activities }) });
}

/** Crea una semilla de sesión sin usarla dentro de la ruta determinista. */
export function createSessionSeed() {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID();
  if (cryptoApi?.getRandomValues) return [...cryptoApi.getRandomValues(new Uint32Array(4))].map((value) => value.toString(16).padStart(8, '0')).join('-');
  throw new Error('Este navegador no ofrece una fuente segura para crear la sesión.');
}

function selectPlanPairs(input, randomFn) {
  const { table, pendingFactors, coveredFactors } = input.config;
  const history = input.history;
  const catalog = getWorldCatalogPairs();
  const current = catalog.filter((pair) => pair.a === table);
  const failed = history.filter((entry) => entry.a === table).sort((left, right) => right.weight - left.weight).map((entry) => entry.b);
  const preferred = [...new Set([...pendingFactors, ...failed])].filter((b) => current.some((pair) => pair.b === b));
  const uncovered = current.map((pair) => pair.b).filter((b) => !coveredFactors.includes(b));
  const ordered = [...preferred, ...shuffled(uncovered.filter((b) => !preferred.includes(b)), randomFn), ...shuffled(current.map((pair) => pair.b).filter((b) => !preferred.includes(b) && !uncovered.includes(b)), randomFn)];
  const count = table === 1 ? 4 : 3;
  const actualB = [...new Set(ordered)].slice(0, count);
  for (const b of current.map((pair) => pair.b)) if (actualB.length < count && !actualB.includes(b)) actualB.push(b);
  const used = new Set(actualB.map((b) => `${table}:${b}`));
  let review = history.filter((entry) => entry.a < table && !used.has(`${entry.a}:${entry.b}`)).sort((left, right) => right.weight - left.weight)[0];
  if (!review && table > 1) {
    const lower = catalog.filter((pair) => pair.a < table && !used.has(`${pair.a}:${pair.b}`));
    review = shuffled(lower, randomFn)[0];
  }
  return table === 1 ? actualB.map((b) => ({ a: table, b, source: 'actual' })) : [
    ...actualB.map((b) => ({ a: table, b, source: 'actual' })),
    ...(review ? [{ a: review.a, b: review.b, source: 'repaso' }] : [])
  ];
}

/** Genera el plan completo, puro y reproducible para una sesión. */
export function generateActivityPlan(input = {}) {
  const normalized = normalizeGenerationInput(input);
  const randomFn = createSeededRandom(`${normalized.generatorVersion}:${normalized.seed}`);
  const pairs = selectPlanPairs(normalized, randomFn);
  const modalities = normalized.config.modalities.length === 4 ? shuffled(normalized.config.modalities, randomFn) : normalized.config.modalities;
  const activities = pairs.map((pair, index) => {
    const question = createQuestion(modalities[index], pair.a, pair.b, index, { randomFn, source: pair.source });
    return Object.freeze({ ...question, planIdentity: Object.freeze({ seed: normalized.seed, generatorVersion: normalized.generatorVersion }) });
  });
  return Object.freeze({
    generatorVersion: normalized.generatorVersion,
    seed: normalized.seed,
    config: normalized.config,
    history: normalized.history,
    activities: Object.freeze(activities),
    representation: JSON.stringify({ seed: normalized.seed, generatorVersion: normalized.generatorVersion, config: normalized.config, history: normalized.history, activities })
  });
}

export function saveActivityPlan(plan, storage = undefined) {
  storage = storage === undefined ? browserStorage() : storage;
  if (!storage) return { success: false, warning: 'El almacenamiento local no está disponible; la ronda continúa en memoria.' };
  try { storage.setItem(ACTIVITY_PLAN_STORAGE_KEY, JSON.stringify(plan)); return { success: true, warning: null }; }
  catch (_error) { return { success: false, warning: 'No se pudo guardar el plan; la ronda continúa en memoria.' }; }
}

export function readActivityPlan(storage = undefined) {
  storage = storage === undefined ? browserStorage() : storage;
  if (!storage) return null;
  try {
    const raw = storage.getItem(ACTIVITY_PLAN_STORAGE_KEY);
    if (!raw) return null;
    const plan = JSON.parse(raw);
    if (!plan?.seed || !plan?.generatorVersion || !Array.isArray(plan.activities) || plan.activities.length !== 4) return null;
    return plan;
  } catch (_error) { return null; }
}

function browserStorage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (_error) { return null; }
}

/**
 * Valida si una entrada de historial de operación fallada es válida.
 * Descarta elementos que no sean objetos con 'a' y 'b' válidos.
 */
function isValidFailedEntry(op) {
  return Boolean(
    op &&
    typeof op === 'object' &&
    Number.isInteger(op.a) &&
    VALID_B_VALUES.includes(op.b)
  );
}

/**
 * Obtiene el primer factor 'a' correspondiente al número de nivel (1..4).
 */
export function getLevelA(level) {
  const lvl = Number(level);
  if (!VALID_LEVELS.includes(lvl)) {
    throw new RangeError(`Nivel inválido: ${level}. Debe ser un número entre 1 y 4.`);
  }
  return getCatalogLevel(lvl).a;
}

/**
 * Genera el inventario completo de las 20 parejas válidas del MVP.
 */
export function getAllValidPairs() {
  return getWorldCatalogPairs().map(({ levelId, operationLabel, groupsDescription, ...pair }) => pair);
}

/**
 * Lee de forma segura el historial local de operaciones falladas.
 * Tolera almacenamiento ausente, corrupto o restringido.
 */
export function readFailedHistory(storage = undefined) {
  storage = storage === undefined ? browserStorage() : storage;
  if (!storage) {
    return [];
  }
  try {
    const raw = storage.getItem(FAILED_OPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidFailedEntry);
  } catch (_e) {
    return [];
  }
}

/**
 * Registra una operación fallada en el historial local (tolerante a fallos).
 */
export function recordFailedOperation(a, b, storage = undefined) {
  storage = storage === undefined ? browserStorage() : storage;
  if (!storage) return;
  try {
    const current = readFailedHistory(storage);
    const exists = current.some((op) => op.a === a && op.b === b);
    if (!exists) {
      const updated = [...current, { a, b, failedAt: Date.now() }];
      storage.setItem(FAILED_OPS_STORAGE_KEY, JSON.stringify(updated.slice(-20)));
    }
  } catch (_e) {
    // Tolerancia a fallos de almacenamiento
  }
}

/**
 * Limpia el registro de una operación una vez que se acierta al primer intento.
 */
export function clearFailedOperation(a, b, storage = undefined) {
  storage = storage === undefined ? browserStorage() : storage;
  if (!storage) return;
  try {
    const current = readFailedHistory(storage);
    const updated = current.filter((op) => !(op.a === a && op.b === b));
    storage.setItem(FAILED_OPS_STORAGE_KEY, JSON.stringify(updated));
  } catch (_e) {
    // Tolerancia a fallos de almacenamiento
  }
}

/**
 * Selecciona cuatro valores de 'b' para una ronda de un nivel dado,
 * evitando repeticiones dentro de la ronda, variando la elección y
 * priorizando de forma limitada las operaciones previamente falladas.
 */
export function selectRoundBValues(level, options = {}) {
  const a = getLevelA(level);

  // Si se inyectan explícitamente los valores de b (útil para pruebas deterministas)
  if (Array.isArray(options.bValues) && options.bValues.length === 4) {
    options.bValues.forEach((val) => {
      if (!VALID_B_VALUES.includes(val)) {
        throw new RangeError(`Valor b inválido en bValues: ${val}`);
      }
    });
    return [...options.bValues];
  }

  const randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random;

  // Determinar candidatos dirigidos para este factor 'a'. Los pendientes son
  // evidencia de dominio, no una sugerencia aleatoria: siempre van primero.
  const storage = options.storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  const rawFailed = Array.isArray(options.failedHistory)
    ? options.failedHistory
    : readFailedHistory(storage);

  const failedOps = rawFailed.filter(isValidFailedEntry);

  const failedBSet = new Set(
    failedOps
      .filter((op) => op.a === a)
      .map((op) => op.b)
  );

  const validUnique = (values) => [...new Set(Array.isArray(values) ? values : [])]
    .filter((b) => VALID_B_VALUES.includes(b));
  const pending = validUnique(options.pendingFactors);
  const covered = new Set(validUnique(options.coveredFactors));

  // Barajar valores disponibles usando randomFn
  const pool = [...VALID_B_VALUES];

  // Separar en fallados y no fallados
  const prioritized = pool.filter((b) => pending.includes(b));
  const failedPrioritized = pool.filter((b) => !pending.includes(b) && failedBSet.has(b));
  const normal = pool.filter((b) => !pending.includes(b) && !failedBSet.has(b) && !covered.has(b));
  const fallback = pool.filter((b) => !pending.includes(b) && !failedBSet.has(b) && !normal.includes(b));

  // Función interna para barajar
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(randomFn() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const combined = [];
  const add = (values, limit = values.length) => {
    for (const b of shuffle(values)) {
      if (combined.length >= limit || combined.includes(b)) break;
      combined.push(b);
    }
  };
  add(prioritized, 4);
  // El repaso de errores conserva prioridad acotada, después del dominio pendiente.
  add(failedPrioritized, Math.min(4, combined.length + 2));
  add(normal, 4);
  add(fallback, 4);

  // Si aún no se completan 4 (por ejemplo si la suma dio menos), rellenar del pool restante
  if (combined.length < 4) {
    const remainingPool = shuffle(pool.filter((b) => !combined.includes(b)));
    combined.push(...remainingPool.slice(0, 4 - combined.length));
  }

  // Barajar la lista final de 4 b para que la posición no sea predecible
  return shuffle(combined).slice(0, 4);
}

/**
 * Genera 3 alternativas numéricas para modalidades 2, 3 y 4.
 * Garantiza:
 * - Exactamente 3 resultados numéricos distintos
 * - Uno es el producto correcto a * b
 * - Dos distractores válidos pertenecientes a la misma tabla (a * b') distintos del correcto y entre sí
 * - Posición variable / barajada
 */
export function generateNumericAlternatives(a, b, options = {}) {
  const correctProduct = a * b;
  const otherBValues = VALID_B_VALUES.filter((val) => val !== b);

  const randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random;

  // Seleccionar 2 distractores de la misma tabla
  let distractorB1, distractorB2;
  if (options.distractorBValues && options.distractorBValues.length === 2) {
    const explicit = options.distractorBValues;
    if (new Set(explicit).size === 2 && explicit.every((value) => VALID_B_VALUES.includes(value) && value !== b)) [distractorB1, distractorB2] = explicit;
  } else {
    // Barajar otherBValues y tomar los 2 primeros
    const shuffledOthers = [...otherBValues];
    for (let i = shuffledOthers.length - 1; i > 0; i--) {
      const j = Math.floor(randomFn() * (i + 1));
      [shuffledOthers[i], shuffledOthers[j]] = [shuffledOthers[j], shuffledOthers[i]];
    }
    distractorB1 = shuffledOthers[0];
    distractorB2 = shuffledOthers[1];
  }

  if (distractorB1 === b || distractorB2 === b || distractorB1 === distractorB2) {
    distractorB1 = otherBValues[0];
    distractorB2 = otherBValues.find((value) => value !== distractorB1) || otherBValues[1];
  }
  const d1Product = a * distractorB1;
  const d2Product = a * distractorB2;

  if (distractorB1 === b || distractorB2 === b || distractorB1 === distractorB2) {
    distractorB1 = otherBValues[0];
    distractorB2 = otherBValues.find((value) => value !== distractorB1) || otherBValues[1];
  }
  const choices = [
    { value: correctProduct, label: String(correctProduct), isCorrect: true, b: b },
    { value: d1Product, label: String(d1Product), isCorrect: false, b: distractorB1 },
    { value: d2Product, label: String(d2Product), isCorrect: false, b: distractorB2 }
  ];

  // Verificar unicidad estricta
  const uniqueValues = new Set(choices.map((c) => c.value));
  if (uniqueValues.size !== 3) {
    throw new Error(`Condición inválida: alternativas duplicadas para a=${a}, b=${b}`);
  }

  // Si se pide fijar el índice de la correcta (para pruebas deterministas)
  if (typeof options.correctIndex === 'number' && options.correctIndex >= 0 && options.correctIndex <= 2) {
    const targetIdx = options.correctIndex;
    const correctItem = choices.find((c) => c.isCorrect);
    const distractors = choices.filter((c) => !c.isCorrect);
    const result = [];
    let dIdx = 0;
    for (let i = 0; i < 3; i++) {
      if (i === targetIdx) {
        result.push(correctItem);
      } else {
        result.push(distractors[dIdx++]);
      }
    }
    return result;
  }

  // Barajar alternativas
  const shuffled = [...choices];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

/**
 * Genera 3 alternativas de operación para la modalidad 5 (Encuentra la operación).
 * Reglas:
 * - Las tres operaciones tienen el mismo primer factor 'a' del nivel
 * - Los tres segundos factores 'b' son distintos entre sí
 * - Exactamente una operación produce el total objetivo (a * b)
 * - Posición variable / barajada
 */
export function generateOperationAlternatives(a, b, options = {}) {
  const targetProduct = a * b;
  const otherBValues = VALID_B_VALUES.filter((val) => val !== b);

  const randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random;

  let distractorB1, distractorB2;
  if (options.distractorBValues && options.distractorBValues.length === 2) {
    const explicit = options.distractorBValues;
    if (new Set(explicit).size === 2 && explicit.every((value) => VALID_B_VALUES.includes(value) && value !== b)) [distractorB1, distractorB2] = explicit;
  } else {
    const shuffledOthers = [...otherBValues];
    for (let i = shuffledOthers.length - 1; i > 0; i--) {
      const j = Math.floor(randomFn() * (i + 1));
      [shuffledOthers[i], shuffledOthers[j]] = [shuffledOthers[j], shuffledOthers[i]];
    }
    distractorB1 = shuffledOthers[0];
    distractorB2 = shuffledOthers[1];
  }

  if (distractorB1 === b || distractorB2 === b || distractorB1 === distractorB2) {
    distractorB1 = otherBValues[0];
    distractorB2 = otherBValues.find((value) => value !== distractorB1) || otherBValues[1];
  }

  const choices = [
    {
      label: `${a} × ${b}`,
      ariaLabel: `${a} por ${b}`,
      a,
      b,
      product: a * b,
      isCorrect: true
    },
    {
      label: `${a} × ${distractorB1}`,
      ariaLabel: `${a} por ${distractorB1}`,
      a,
      b: distractorB1,
      product: a * distractorB1,
      isCorrect: false
    },
    {
      label: `${a} × ${distractorB2}`,
      ariaLabel: `${a} por ${distractorB2}`,
      a,
      b: distractorB2,
      product: a * distractorB2,
      isCorrect: false
    }
  ];

  // Verificar que solo una da targetProduct
  const correctCount = choices.filter((c) => c.product === targetProduct).length;
  if (correctCount !== 1) {
    throw new Error(`Condición inválida en modalidad 5: ${correctCount} operaciones dan ${targetProduct}`);
  }

  // Verificar unicidad de b
  const uniqueB = new Set(choices.map((c) => c.b));
  if (uniqueB.size !== 3) {
    throw new Error(`Condición inválida: factores b duplicados en modalidad 5`);
  }

  // Fijar índice determinista si se solicita
  if (typeof options.correctIndex === 'number' && options.correctIndex >= 0 && options.correctIndex <= 2) {
    const targetIdx = options.correctIndex;
    const correctItem = choices.find((c) => c.isCorrect);
    const distractors = choices.filter((c) => !c.isCorrect);
    const result = [];
    let dIdx = 0;
    for (let i = 0; i < 3; i++) {
      if (i === targetIdx) {
        result.push(correctItem);
      } else {
        result.push(distractors[dIdx++]);
      }
    }
    return result;
  }

  // Barajar
  const shuffled = [...choices];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

/**
 * Crea una pregunta individual evaluable para la ronda.
 * @param {number} modalidad - 2, 3, 4 o 5
 * @param {number} a - Primer factor (fijo por nivel)
 * @param {number} b - Segundo factor (1..5)
 * @param {number} questionIndex - Índice 0..3 en la ronda evaluable
 * @param {Object} [options] - Opciones de inyección
 */
export function createQuestion(modalidad, a, b, questionIndex, options = {}) {
  validateAprendeFactors(a, b);
  const product = a * b;
  const questionNumber = questionIndex + 2; // Numeradas 2, 3, 4, 5 en la ronda

  let prompt = '';
  let spokenPrompt = '';
  let instruction = 'Toca la respuesta correcta:';
  let alternatives = [];
  let hasVisualGroups = false;
  let hintAvailable = false;
  let hintText = '';

  // Representación visual de grupos reutilizando la convención de Aprende
  const visualModel = createAprendeModel(a, b);

  if (modalidad === MODALITIES.PREGUNTA_2 || modalidad === MODALITIES.PREGUNTA_3) {
    prompt = '¿Cuántas manzanas hay en total?';
    spokenPrompt = '¿Cuántas manzanas hay en total?';
    hasVisualGroups = true;
    hintAvailable = false; // Ya tiene los grupos visibles
    alternatives = generateNumericAlternatives(a, b, options);
  } else if (modalidad === MODALITIES.PREGUNTA_4) {
    prompt = `¿Cuánto es ${a} × ${b}?`;
    spokenPrompt = `¿Cuánto es ${numberToWord(a)} por ${numberToWord(b)}?`;
    hasVisualGroups = false; // Sin objetos visibles por defecto
    hintAvailable = true;
    hintText = `💡 Pista: ${formatGroupDescription(a, b, { capitalizeFirst: true })}.`;
    alternatives = generateNumericAlternatives(a, b, options);
  } else if (modalidad === MODALITIES.PREGUNTA_5) {
    prompt = `¿Cuál multiplicación da ${product}?`;
    spokenPrompt = `¿Cuál multiplicación da ${numberToWord(product)}?`;
    hasVisualGroups = false;
    hintAvailable = true;
    hintText = `💡 Pista: ${formatGroupDescription(a, b, { capitalizeFirst: true })}.`;
    alternatives = generateOperationAlternatives(a, b, options);
  } else {
    throw new RangeError(`Modalidad no soportada: ${modalidad}`);
  }

  return {
    index: questionIndex,
    questionNumber,
    modalidad,
    a,
    b,
    product,
    prompt,
    spokenPrompt,
    instruction,
    alternatives,
    hasVisualGroups,
    hintAvailable,
    hintShown: false,
    hintLevel: HINT_LEVELS.NONE,
    maxHintLevel: HINT_LEVELS.NONE,
    answeredWithHint: false,
    hintText,
    groups: visualModel.groups,
    groupsAriaLabel: visualModel.groupsAriaLabel,
    firstAttemptMade: false,
    firstAttemptCorrect: null,
    isResolved: false,
    attemptsCount: 0,
    support: createSupportState(),
    firstErrorFeedback: null
    ,source: options.source || 'actual'
    ,table: a
    ,resource: MANZANA_ASSET
  };
}

/**
 * Crea una ronda evaluable completa de cuatro preguntas para un nivel dado.
 */
export function createQuestionRound(level = 1, options = {}) {
  const lvl = Number(level);
  if (!VALID_LEVELS.includes(lvl)) {
    throw new RangeError(`Nivel inválido para ronda: ${level}`);
  }

  const a = getLevelA(lvl);
  const deterministic = typeof options.seed === 'string' && options.seed.trim() && typeof options.randomFn !== 'function' && !Array.isArray(options.bValues);
  let activityPlan = null;
  if (deterministic) {
    activityPlan = generateActivityPlan({
      seed: options.seed,
      generatorVersion: options.generatorVersion,
      config: {
        table: a,
        modalities: options.modalities,
        pendingFactors: options.pendingFactors,
        coveredFactors: options.coveredFactors
      },
      history: options.failedHistory
    });
    if (options.persistPlan !== false) saveActivityPlan(activityPlan, options.storage);
  }
  const bList = activityPlan ? activityPlan.activities.filter((activity) => activity.source === 'actual').map((activity) => activity.b) : selectRoundBValues(lvl, options);
  const reviewOperation = lvl > 1 ? selectReviewOperation(lvl, options) : null;
  const selectedPairs = lvl === 1
    ? bList.map((b) => ({ a, b, source: 'actual' }))
    : [...bList.slice(0, 3).map((b) => ({ a, b, source: 'actual' })), { ...reviewOperation, source: 'repaso' }];
  const orderedModalities = [
    MODALITIES.PREGUNTA_2,
    MODALITIES.PREGUNTA_3,
    MODALITIES.PREGUNTA_4,
    MODALITIES.PREGUNTA_5
  ];

  const modalities = options.modalities || shuffleWithRandom(orderedModalities, options.randomFn);
  const questions = activityPlan
    ? activityPlan.activities.map((activity) => JSON.parse(JSON.stringify(activity)))
    : modalities.map((modalidad, idx) => {
    const qOptions = (options.perQuestionOptions && options.perQuestionOptions[idx]) || options;
    const pair = selectedPairs[idx];
    return createQuestion(modalidad, pair.a, pair.b, idx, { ...qOptions, source: pair.source });
  });

  // La adaptación solo planifica el siguiente trabajo. La identidad y el
  // contenido de una pregunta ya generada permanecen intactos.
  const adaptationNamespace = options.adaptationNamespace || 'guest';
  const adaptationStore = options.adaptationStorage
    ? createAdaptiveDecisionStore({ storage: options.adaptationStorage, namespace: adaptationNamespace })
    : null;
  questions.forEach((question, index) => {
    const adaptive = planAdaptivePractice({
      evidence: options.adaptationEvidence || {},
      version: options.adaptationVersion || ADAPTATION_VERSION,
      seed: `${activityPlan?.seed || options.seed || `round-${lvl}`}:${index}`,
      namespace: adaptationNamespace,
      phase: 'practice'
    });
    question.adaptive = adaptive;
    if (adaptationStore) adaptationStore.append(adaptive);
  });

  return {
    level: lvl,
    a,
    bList: selectedPairs.map((pair) => pair.b),
    storage: options.storage || null,
    coveredFactors: Array.isArray(options.coveredFactors) ? [...options.coveredFactors] : [],
    pendingFactors: Array.isArray(options.pendingFactors) ? [...options.pendingFactors] : [],
    plan: activityPlan,
    questions,
    currentIndex: 0,
    isFinished: false,
    summary: null
    ,adaptationStore
  };
}

function shuffleWithRandom(values, randomFn = Math.random) {
  const copy = [...values];
  for (let index = copy.length - 1; index > 0; index -= 1) { const j = Math.floor(randomFn() * (index + 1)); [copy[index], copy[j]] = [copy[j], copy[index]]; }
  return copy;
}

function selectReviewOperation(level, options = {}) {
  const randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random;
  const history = Array.isArray(options.failedHistory) ? options.failedHistory : readFailedHistory(options.storage);
  const previousTables = history.filter((op) => op && op.a >= 1 && op.a < level && op.b >= 1 && op.b <= 10);
  const candidates = [...new Set(previousTables.map((op) => `${op.a}:${op.b}`))].map((key) => key.split(':').map(Number));
  if (candidates.length) { const [a, b] = candidates[Math.floor(randomFn() * candidates.length)]; return { a, b }; }
  const a = Math.floor(randomFn() * (level - 1)) + 1;
  return { a, b: Math.floor(randomFn() * 10) + 1 };
}

/**
 * Evalúa una respuesta seleccionada en la pregunta actual de la ronda.
 * Invariantes:
 * - El primer intento fija `firstAttemptCorrect` de forma inmutable.
 * - Los fallos no penalizan y el niño puede reintentar ilimitadamente.
 * - En modalidad 5, se evalúa por `option.product === question.product`, independiente del índice.
 */
export function evaluateAnswer(round, selectedOption) {
  if (!round || round.isFinished) {
    throw new Error('Ronda no disponible o ya finalizada');
  }

  const question = round.questions[round.currentIndex];
  if (!question) {
    throw new Error('Pregunta no disponible');
  }

  // Determinar si es correcto
  let isCorrect = false;
  if (question.modalidad === MODALITIES.PREGUNTA_5) {
    // Evaluar por producto de la operación
    isCorrect = selectedOption.product === question.product;
  } else {
    // Evaluar por coincidencia de valor numérico
    isCorrect = Number(selectedOption.value) === question.product;
  }

  question.attemptsCount++;

  // Registro inmutable del primer intento
  if (!question.firstAttemptMade) {
    question.firstAttemptMade = true;
    question.firstAttemptCorrect = isCorrect;

    // Actualizar historial local
    if (!isCorrect) {
      recordFailedOperation(question.a, question.b, round.storage);
    } else {
    clearFailedOperation(question.a, question.b, round.storage);
    }
  }

  recordSupportAnswer(question, isCorrect);
  if (!isCorrect && question.attemptsCount === 1) {
    question.firstErrorFeedback = createFirstErrorFeedback(question.a, question.b, question.modalidad === MODALITIES.PREGUNTA_5
      ? selectedOption.product
      : Number(selectedOption.value));
  }
  if (!isCorrect && question.support.consecutiveErrors >= 2 && !question.support.reinforcement) {
    offerAlternativeSupport(question);
    question.adaptiveSupport = planAdaptivePractice({
      evidence: {
        firstAttemptCorrect: question.firstAttemptCorrect,
        consecutiveErrors: question.support.consecutiveErrors,
        hintsUsed: question.support.hintsUsed,
        autonomy: false,
        activity: `table-${question.a}`
      },
      version: question.adaptive?.version || ADAPTATION_VERSION,
      seed: `${question.adaptive?.seed || `${question.a}x${question.b}`}:reinforcement`,
      namespace: question.adaptive?.namespace || 'guest',
      phase: 'reinforcement'
    });
    round.adaptationStore?.append(question.adaptiveSupport);
  }

  if (isCorrect) {
    question.isResolved = true;
    question.answeredWithHint = question.hintLevel > HINT_LEVELS.NONE;
  } else if (question.hintLevel === HINT_LEVELS.PARTIAL_COUNT) {
    // Un fallo de refuerzo en nivel 2 habilita la explicación completa; el
    // primer fallo, antes de pedir esa ayuda, no revela la solución.
    revealHint(round, { reason: 'reinforcement' });
  }

  return {
    isCorrect,
    firstAttemptCorrect: question.firstAttemptCorrect,
    isResolved: question.isResolved,
    questionIndex: question.index,
    questionNumber: question.questionNumber,
    isLastQuestion: round.currentIndex === round.questions.length - 1
    ,firstErrorFeedback: question.firstErrorFeedback
    ,support: question.support
  };
}

/**
 * Activa la pista contextual en la pregunta actual.
 */
export function getHintPresentation(a, b, level) {
  validateAprendeFactors(a, b);
  const safeLevel = Math.max(HINT_LEVELS.NONE, Math.min(HINT_LEVELS.FULL_EXPLANATION, Number(level) || 0));
  const model = createAprendeModel(a, b);
  if (safeLevel === HINT_LEVELS.NONE) return null;
  if (safeLevel === HINT_LEVELS.GROUPS) {
    return {
      level: safeLevel,
      hintText: `💡 Pista: ${formatGroupDescription(a, b, { capitalizeFirst: true })}. Mira los grupos iguales.`,
      groups: model.groups,
      groupsAriaLabel: `${model.groupsAriaLabel}. Pista nivel 1: grupos resaltados.`
    };
  }
  if (safeLevel === HINT_LEVELS.PARTIAL_COUNT) {
    const visibleTerms = Math.max(0, Math.min(a - 1, a));
    const counts = Array.from({ length: visibleTerms }, (_, index) => (index + 1) * b);
    const countText = counts.length ? counts.join(', ') : '—';
    return {
      level: safeLevel,
      hintText: `💡 Pista: cuenta ${countText} y deja un hueco para el último grupo.`,
      counts,
      missingTotal: true,
      groups: model.groups,
      groupsAriaLabel: `${model.groupsAriaLabel}. Conteo acumulado ${countText}; falta un grupo.`
    };
  }
  return {
    level: HINT_LEVELS.FULL_EXPLANATION,
    hintText: `💡 Explicación: ${formatGroupDescription(a, b)}. ${model.sumExpression}. ${model.multiplicationExpression}.`,
    groups: model.groups,
    groupsAriaLabel: `${model.groupsAriaLabel}. Explicación completa.`
  };
}

/** Solicita la siguiente pista; las pulsaciones repetidas no saltan niveles. */
export function revealHint(round, { reason = 'request' } = {}) {
  if (!round || round.isFinished) return null;
  const question = round.questions[round.currentIndex];
  if (!question || !question.hintAvailable) return null;
  const canAdvance = reason === 'reinforcement' || reason === 'request';
  if (canAdvance) question.hintLevel = Math.min(HINT_LEVELS.FULL_EXPLANATION, question.hintLevel + 1);
  question.maxHintLevel = Math.max(question.maxHintLevel, question.hintLevel);
  question.hintShown = question.maxHintLevel > HINT_LEVELS.NONE;
  if (question.isResolved) question.answeredWithHint = question.hintShown;
  const presentation = getHintPresentation(question.a, question.b, question.hintLevel);
  return {
    ...presentation,
    a: question.a,
    b: question.b,
    hintShown: question.hintShown
  };
}

/**
 * Avanza a la siguiente pregunta o finaliza la ronda si es la última.
 * Devuelve el estado actualizado y el resumen si la ronda termina.
 */
export function advanceRound(round) {
  if (!round || round.isFinished) {
    return { isFinished: true, round };
  }

  const currentQ = round.questions[round.currentIndex];
  if (!currentQ || !currentQ.isResolved) {
    // No avanzar si la pregunta actual no fue resuelta
    return { isFinished: false, advanced: false, round };
  }

  if (round.currentIndex < round.questions.length - 1) {
    round.currentIndex++;
    return {
      isFinished: false,
      advanced: true,
      currentQuestion: round.questions[round.currentIndex],
      round
    };
  }

  // Finalizar ronda: calcular resumen inmutable
  round.isFinished = true;
  const firstAttemptCorrect = Object.freeze(round.questions.map((q) => Boolean(q.firstAttemptCorrect)));
  const firstAttemptSuccesses = firstAttemptCorrect.filter(Boolean).length;
  const currentQuestions = round.questions.filter((q) => q.source !== 'repaso');
  const currentInitialSuccesses = currentQuestions.filter((q) => q.firstAttemptCorrect === true).length;
  round.summary = Object.freeze({
    level: round.level,
    table: round.a,
    a: round.a,
    totalQuestions: round.questions.length, // 4
    firstAttemptCorrect,                    // Cuatro indicadores inmutables de primer intento
    firstAttempts: firstAttemptCorrect,     // Alias de conveniencia
    firstAttemptSuccesses,                  // 0..4 aciertos al primer intento
    stars: firstAttemptSuccesses,           // 0..4 estrellas equivalentes
    currentInitialSuccesses,
    currentFactors: currentQuestions.map((q) => q.b),
    currentFirstAttemptCorrect: currentQuestions.map((q) => q.firstAttemptCorrect === true),
    failedOperations: round.questions.filter((q) => q.firstAttemptCorrect === false).map((q) => ({ a: q.a, b: q.b, source: q.source })),
    reviewInitialSuccesses: round.questions.filter((q) => q.source === 'repaso' && q.firstAttemptCorrect === true).length,
    passed: currentInitialSuccesses >= (round.a === 1 ? 3 : 2)
  });

  return {
    isFinished: true,
    advanced: true,
    summary: round.summary,
    round
  };
}
