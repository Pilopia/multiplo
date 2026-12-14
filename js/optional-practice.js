/** Prácticas opcionales locales de Mundo 1. No conoce rondas ni progresión. */

export const OPTIONAL_PRACTICE_STORAGE_KEY = 'multiplo_optional_practice_v1';
export const OPTIONAL_TYPES = Object.freeze({
  REPEATED_SUM: 'repeated-sum',
  SKIP_COUNTING: 'skip-counting',
  ARITHMETIC_PATTERN: 'arithmetic-pattern'
});
export const OPTIONAL_CATALOG = Object.freeze([
  Object.freeze({ type: OPTIONAL_TYPES.REPEATED_SUM, title: 'Sumas repetidas', objective: 'Completa una suma de grupos iguales.', difficulty: 'Fácil' }),
  Object.freeze({ type: OPTIONAL_TYPES.SKIP_COUNTING, title: 'Conteo por intervalos', objective: 'Cuenta avanzando siempre lo mismo.', difficulty: 'Fácil' }),
  Object.freeze({ type: OPTIONAL_TYPES.ARITHMETIC_PATTERN, title: 'Patrones aritméticos', objective: 'Descubre el paso del patrón.', difficulty: 'Fácil' })
]);
export const REPEATED_SUM_VARIANTS = Object.freeze(['completar', 'construir', 'asociar']);

const integer = (value, name) => {
  if (!Number.isInteger(value)) throw new TypeError(`${name} debe ser entero.`);
  return value;
};
const inRange = (value) => Number.isInteger(value) && value >= 1 && value <= 100;
const normalizeSeed = (seed) => String(seed ?? 'optional-practice');
function inferStep(terms) {
  const known = terms.map((term, index) => ({ term, index })).filter(({ term }) => term !== null);
  if (known.length < 2) return null;
  const first = known[0];
  const candidate = (known[1].term - first.term) / (known[1].index - first.index);
  if (!Number.isInteger(candidate)) return null;
  return known.every(({ term, index }) => (term - first.term) === (index - first.index) * candidate) ? candidate : null;
}

export function seededRandom(seed) {
  let state = 0;
  for (const char of normalizeSeed(seed)) state = (state * 31 + char.charCodeAt(0)) >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
const pick = (random, values) => values[Math.floor(random() * values.length) % values.length];

function alternatives(answer, random) {
  const values = new Set([answer]);
  const offsets = [-10, 10, -5, 5, -2, 2, -1, 1, -20, 20];
  for (const offset of offsets) {
    const candidate = answer + offset;
    if (inRange(candidate)) values.add(candidate);
    if (values.size === 3) break;
  }
  if (values.size < 3) {
    for (let candidate = 1; candidate <= 100 && values.size < 3; candidate += 1) values.add(candidate);
  }
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function base(type, terms, gapIndex, answer, explanation, options) {
  const activity = {
    type, objective: options.objective, difficulty: options.difficulty,
    terms: terms.slice(), gapIndex, answer, alternatives: alternatives(answer, options.random),
    explanation, seed: options.seed
  };
  return validateOptionalActivity(activity);
}

export function validateOptionalActivity(activity) {
  if (!activity || !Object.values(OPTIONAL_TYPES).includes(activity.type)) throw new TypeError('Tipo de práctica inválido.');
  if (!Array.isArray(activity.terms) || activity.terms.length < 3) throw new RangeError('La actividad necesita al menos tres términos.');
  if (!Number.isInteger(activity.gapIndex) || activity.gapIndex < 0 || activity.gapIndex >= activity.terms.length) throw new RangeError('Hueco inválido.');
  if (activity.terms.filter((term) => term === null).length !== 1 || activity.terms[activity.gapIndex] !== null) throw new RangeError('Debe existir exactamente un hueco.');
  if (!inRange(activity.answer) || !activity.terms.every((term) => term === null || inRange(term))) throw new RangeError('Los términos deben estar entre 1 y 100.');
  if (!Array.isArray(activity.alternatives) || activity.alternatives.length !== 3 || new Set(activity.alternatives).size !== 3 || !activity.alternatives.every(inRange) || !activity.alternatives.includes(activity.answer)) throw new RangeError('Alternativas inválidas.');
  return Object.freeze({ ...activity, terms: Object.freeze(activity.terms.slice()), alternatives: Object.freeze(activity.alternatives.slice()) });
}

export function createRepeatedSum(template = {}, options = {}) {
  const seed = normalizeSeed(options.seed ?? template.seed ?? 'repeated-sum');
  const random = options.randomFn || seededRandom(seed);
  const terms = template.terms ? template.terms.slice() : (() => { const length = 3 + Math.floor(random() * 2); const value = 1 + Math.floor(random() * 10); return Array.from({ length }, () => value); })();
  if (!template.terms) terms[Math.floor(random() * terms.length)] = null;
  if (terms.filter((term) => term !== null).length < 2 || terms.filter((term) => term === null).length > 1) throw new RangeError('La suma necesita al menos dos sumandos conocidos y un solo hueco.');
  const gapIndex = template.gapIndex ?? terms.findIndex((term) => term === null);
  const answer = template.answer ?? terms.find((term) => term !== null);
  const complete = terms.map((term) => term === null ? answer : term);
  const total = complete.reduce((sum, term) => sum + term, 0);
  if (!complete.every(inRange) || !inRange(total) || complete.some((term) => term !== complete[0])) throw new RangeError('Suma repetida insuficiente o inválida.');
  return base(OPTIONAL_TYPES.REPEATED_SUM, terms, gapIndex, answer, `Son ${complete.length} grupos de ${answer}. ${complete.join(' + ')} = ${total}.`, { seed, random, objective: 'Completa una suma de grupos iguales.', difficulty: options.difficulty || 'Fácil' });
}

const repeatedSumVariantOf = (value) => REPEATED_SUM_VARIANTS.includes(value) ? value : null;
const repeatedSumNumbers = (value) => Number.isInteger(value) && value >= 1 && value <= 10;
const distinctChoices = (answer, min, max) => {
  const values = [answer];
  for (let offset = 1; values.length < 3; offset += 1) for (const candidate of [answer - offset, answer + offset]) if (candidate >= min && candidate <= max && !values.includes(candidate)) values.push(candidate);
  return values;
};
const productChoices = (product, step) => {
  const values = [product - step, product, product + step].filter((candidate) => candidate >= 1 && candidate <= 100);
  for (let candidate = 1; values.length < 3; candidate += 1) if (!values.includes(candidate)) values.push(candidate);
  return values;
};

/** B04: payload explícito para las tres acciones observables de sumas repetidas. */
export function createRepeatedSumVariantActivity({ groups = 3, value = 4, variant = 'completar', seed = 'repeated-sum-variant' } = {}) {
  if (!repeatedSumVariantOf(variant) || !Number.isInteger(groups) || groups < 2 || groups > 10 || !repeatedSumNumbers(value) || groups * value > 100) throw new RangeError('Objetivo de suma repetida inválido.');
  const completeTerms = Array.from({ length: groups }, () => value);
  const terms = variant === 'completar' ? completeTerms.map((term, index) => index === 1 ? null : term) : completeTerms;
  return Object.freeze({
    variant, groups, value, a: groups, b: value, terms: Object.freeze(terms), gapIndex: variant === 'completar' ? 1 : null,
    total: groups * value, product: groups * value, expression: `${completeTerms.join(' + ')} = ${groups * value}`,
    options: Object.freeze(distinctChoices(value, 1, 10)),
    productOptions: Object.freeze(productChoices(groups * value, value)),
    seed: String(seed),
    explanation: `Son ${groups} grupos de ${value}. ${completeTerms.join(' + ')} = ${groups * value}.`
  });
}

export function validateRepeatedSumVariantActivity(activity) {
  if (!activity || !repeatedSumVariantOf(activity.variant) || !Number.isInteger(activity.groups) || !repeatedSumNumbers(activity.value) || activity.groups < 2 || activity.groups > 10) return false;
  const expected = Array(activity.groups).fill(activity.value);
  if (activity.total !== activity.groups * activity.value || activity.product !== activity.total || !Array.isArray(activity.terms)) return false;
  if (activity.variant === 'completar') return activity.terms.length === activity.groups && activity.terms.filter((term) => term === null).length === 1 && activity.terms.every((term) => term === null || term === activity.value);
  return activity.terms.length === activity.groups && activity.terms.every((term, index) => term === expected[index]);
}

export function createRepeatedSumVariantState(activity) {
  if (!validateRepeatedSumVariantActivity(activity)) throw new TypeError('Actividad de suma repetida inválida.');
  return { variant: activity.variant, selected: null, terms: activity.variant === 'construir' ? [] : activity.terms.map((term) => term), status: 'pending' };
}

export function validateRepeatedSumCompletion(activity, state) {
  return validateRepeatedSumVariantActivity(activity) && activity.variant === 'completar' && Number(state?.selected) === activity.value;
}

export function validateRepeatedSumConstruction(activity, state) {
  return validateRepeatedSumVariantActivity(activity) && activity.variant === 'construir' && Array.isArray(state?.terms) && state.terms.length === activity.groups && state.terms.every((term) => term === activity.value) && state.terms.reduce((sum, term) => sum + term, 0) === activity.total;
}

export function validateRepeatedSumAssociation(activity, state) {
  return validateRepeatedSumVariantActivity(activity) && activity.variant === 'asociar' && Number(state?.selected) === activity.product;
}

export function evaluateRepeatedSumVariant(activity, state) {
  const valid = activity?.variant === 'completar' ? validateRepeatedSumCompletion(activity, state) : activity?.variant === 'construir' ? validateRepeatedSumConstruction(activity, state) : validateRepeatedSumAssociation(activity, state);
  return { correct: valid, answer: activity?.variant === 'asociar' ? activity?.product : activity?.value, explanation: activity?.explanation || '' };
}

export function createSkipCounting(template = {}, options = {}) {
  const seed = normalizeSeed(options.seed ?? template.seed ?? 'skip-counting');
  const random = options.randomFn || seededRandom(seed);
  const inferredStep = template.terms ? inferStep(template.terms) : null;
  const step = template.step ?? inferredStep ?? (1 + Math.floor(random() * 10));
  const length = template.length ?? 4;
  const start = template.start ?? (1 + Math.floor(random() * (100 - step * (length - 1))));
  const terms = template.terms ? template.terms.slice() : Array.from({ length }, (_, index) => start + index * step);
  const gapIndex = template.gapIndex ?? (1 + Math.floor(random() * (terms.length - 1)));
  if (!template.terms) terms[gapIndex] = null;
  const answer = template.answer ?? (template.terms && terms[gapIndex] !== null ? terms[gapIndex] : (terms[gapIndex - 1] ?? terms[gapIndex + 1] - step) + step);
  if (template.terms && terms[gapIndex] !== null) terms[gapIndex] = null;
  if (!Number.isInteger(step) || step < 1 || step > 10 || terms.length < 3 || terms.filter((term) => term !== null).length < 2 || !terms.every((term) => term === null || inRange(term))) throw new RangeError('Conteo insuficiente o inválido.');
  const complete = terms.map((term) => term === null ? answer : term);
  if (!complete.every((term, index) => index === 0 || term - complete[index - 1] === step)) throw new RangeError('El conteo no tiene un paso único.');
  return base(OPTIONAL_TYPES.SKIP_COUNTING, terms, gapIndex, answer, `El incremento es de ${step}: avanza ${step} cada vez.`, { seed, random, objective: 'Cuenta avanzando siempre lo mismo.', difficulty: options.difficulty || 'Fácil' });
}

export function createArithmeticPattern(template = {}, options = {}) {
  const seed = normalizeSeed(options.seed ?? template.seed ?? 'arithmetic-pattern');
  const random = options.randomFn || seededRandom(seed);
  const inferredStep = template.terms ? inferStep(template.terms) : null;
  const step = template.step ?? inferredStep ?? (1 + Math.floor(random() * 10));
  const length = template.length ?? 4;
  const start = template.start ?? (1 + Math.floor(random() * (100 - step * (length - 1))));
  const terms = template.terms ? template.terms.slice() : Array.from({ length }, (_, index) => start + index * step);
  const gapIndex = template.gapIndex ?? (1 + Math.floor(random() * (terms.length - 1)));
  if (!template.terms) terms[gapIndex] = null;
  const answer = template.answer ?? (template.terms && terms[gapIndex] !== null ? terms[gapIndex] : (terms[gapIndex - 1] ?? terms[gapIndex + 1] - step) + step);
  if (template.terms && terms[gapIndex] !== null) terms[gapIndex] = null;
  const complete = terms.map((term) => term === null ? answer : term);
  if (!Number.isInteger(step) || step <= 0 || complete.length < 3 || !complete.every(inRange) || complete.some((term, index) => index > 0 && term - complete[index - 1] !== step)) throw new RangeError('Patrón insuficiente o inválido.');
  return base(OPTIONAL_TYPES.ARITHMETIC_PATTERN, terms, gapIndex, answer, `Cada término aumenta ${step}.`, { seed, random, objective: 'Descubre el paso del patrón.', difficulty: options.difficulty || 'Fácil' });
}

export function generateOptionalActivity(type, options = {}) {
  const seed = normalizeSeed(options.seed ?? type);
  const random = options.randomFn || seededRandom(seed);
  const template = { ...options };
  delete template.randomFn;
  if (type === OPTIONAL_TYPES.REPEATED_SUM) return createRepeatedSum(template, { ...options, seed, randomFn: random });
  if (type === OPTIONAL_TYPES.SKIP_COUNTING) return createSkipCounting(template, { ...options, seed, randomFn: random });
  if (type === OPTIONAL_TYPES.ARITHMETIC_PATTERN) return createArithmeticPattern(template, { ...options, seed, randomFn: random });
  throw new TypeError('Tipo de práctica no autorizado.');
}

export function evaluateOptionalActivity(activity, value) {
  const valid = validateOptionalActivity(activity);
  const answer = Number(value);
  return { correct: answer === valid.answer, answer: valid.answer, explanation: valid.explanation };
}

export function createOptionalPracticeStore({ storage = globalThis.localStorage, key = OPTIONAL_PRACTICE_STORAGE_KEY, now = () => new Date().toISOString() } = {}) {
  const read = () => { try { const raw = storage?.getItem(key); if (!raw) return null; const parsed = JSON.parse(raw); return parsed && typeof parsed === 'object' ? parsed : null; } catch { return null; } };
  const recordFirstAttempt = (activity, value) => { const existing = read(); if (existing?.firstAttempt) return existing; const record = { version: 1, firstAttempt: { type: activity.type, seed: activity.seed, answer: activity.answer, value: Number(value), correct: Number(value) === activity.answer, recordedAt: now() } }; try { storage?.setItem(key, JSON.stringify(record)); } catch {} return record; };
  return { read, recordFirstAttempt, key };
}

export const createRepeatedSumActivity = createRepeatedSum;
export const createSkipCountingActivity = createSkipCounting;
export const createArithmeticPatternActivity = createArithmeticPattern;

export function renderOptionalCatalog(container, onSelect) {
  if (!container) return;
  container.innerHTML = OPTIONAL_CATALOG.map((item) => `<article class="optional-card"><h3>${item.title}</h3><p>${item.objective}</p><span>Dificultad: ${item.difficulty}</span><button type="button" class="btn btn-secondary optional-start" data-optional-type="${item.type}">Practicar</button></article>`).join('');
  container.querySelectorAll('[data-optional-type]').forEach((button) => button.addEventListener('click', () => onSelect(button.dataset.optionalType)));
}
