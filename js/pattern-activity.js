/** Contrato determinista de Patrones B05. No comparte estado ni generación con Series/conteo. */

export const PATTERN_VARIANTS = Object.freeze(['recognize-rule', 'continue-pattern', 'interior-gap']);
export const PATTERN_GRADE_LENGTHS = Object.freeze({
  'exploración visual': 4,
  'resolución con apoyo': 5,
  autónoma: 6
});

const isIntegerInRange = (value) => Number.isInteger(value) && value >= 1 && value <= 100;
const isRecord = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));

function hash(seed) {
  let state = 2166136261;
  for (const character of String(seed)) {
    state ^= character.codePointAt(0);
    state = Math.imul(state, 16777619);
  }
  return state >>> 0;
}

function random(seed) {
  let state = hash(seed) || 1;
  return () => {
    state = Math.imul(state ^ state >>> 16, 2246822519);
    state = Math.imul(state ^ state >>> 13, 3266489917);
    return ((state ^= state >>> 16) >>> 0) / 4294967296;
  };
}

function shuffled(values, seed) {
  const result = [...values];
  const rng = random(seed);
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function completeTerms(payload) {
  if (!isRecord(payload) || !Array.isArray(payload.terms)) return null;
  if (payload.variant === 'recognize-rule') return [...payload.terms];
  if (!Number.isInteger(payload.gapIndex) || payload.terms[payload.gapIndex] !== null) return null;
  const known = payload.terms.map((term, index) => ({ term, index })).filter(({ term }) => term !== null);
  if (known.length < 2) return null;
  const first = known[0];
  const second = known.find(({ index }) => index > first.index);
  if (!second || (second.term - first.term) % (second.index - first.index) !== 0) return null;
  const step = (second.term - first.term) / (second.index - first.index);
  return payload.terms.map((term, index) => term === null ? first.term + step * (index - first.index) : term);
}

function inferStep(payload) {
  const terms = completeTerms(payload);
  if (!terms || terms.length < 2) return null;
  const step = terms[1] - terms[0];
  return terms.every((term, index) => index === 0 || term - terms[index - 1] === step) ? step : null;
}

export function validatePatternPayload(payload) {
  if (!isRecord(payload) || !PATTERN_VARIANTS.includes(payload.variant)) return false;
  const length = payload.terms?.length;
  if (!Number.isInteger(length) || !Object.values(PATTERN_GRADE_LENGTHS).includes(length)) return false;
  const gapCount = payload.terms.filter((term) => term === null).length;
  if (payload.variant === 'recognize-rule' && gapCount !== 0) return false;
  if (payload.variant !== 'recognize-rule' && gapCount !== 1) return false;
  if (payload.variant === 'continue-pattern' && payload.gapIndex !== length - 1) return false;
  if (payload.variant === 'interior-gap' && !(payload.gapIndex > 0 && payload.gapIndex < length - 1)) return false;
  const complete = completeTerms(payload);
  const step = inferStep(payload);
  if (!complete || step === null || step === 0 || !complete.every(isIntegerInRange)) return false;
  if (payload.step !== step || payload.answer !== (payload.variant === 'recognize-rule' ? null : complete[payload.gapIndex])) return false;
  if (payload.variant === 'recognize-rule') {
    if (payload.rule !== `+${step}` || !Array.isArray(payload.options) || payload.options.length !== 3) return false;
    if (new Set(payload.options).size !== 3 || payload.options.filter((rule) => rule === payload.rule).length !== 1) return false;
    if (!payload.options.every((rule) => /^\+\d+$/.test(rule))) return false;
  }
  return true;
}

export function createPatternRuleOptions(step, seed) {
  if (!Number.isInteger(step) || step === 0) return [];
  const distractors = [`+${step + 1}`, `+${step - 1}`, `+${step + 2}`, `+${step + 3}`]
    .filter((rule, index, values) => /^\+\d+$/.test(rule) && values.indexOf(rule) === index);
  return shuffled([`+${step}`, ...distractors], `${seed}:rules`).filter((rule, index, values) => rule === `+${step}` || values.indexOf(rule) === index).slice(0, 3).includes(`+${step}`)
    ? shuffled([`+${step}`, ...distractors], `${seed}:rules`).filter((rule, index, values) => rule === `+${step}` || values.indexOf(rule) === index).slice(0, 3)
    : shuffled(distractors, `${seed}:rules`).slice(0, 2).concat(`+${step}`);
}

export function generatePatternPayload({ variant = 'recognize-rule', grade = 'exploración visual', seed = 'b05-pattern', step: directedStep = null } = {}) {
  if (!PATTERN_VARIANTS.includes(variant)) throw new RangeError(`Variante de patrón inválida: ${variant}`);
  const length = PATTERN_GRADE_LENGTHS[grade];
  if (!length) throw new RangeError(`Grado de patrón inválido: ${grade}`);
  const rng = random(`b05:${variant}:${grade}:${seed}`);
  const step = Number.isInteger(directedStep) && directedStep >= 1 && directedStep <= 10
    ? directedStep
    : 1 + Math.floor(rng() * 10);
  const start = 1 + Math.floor(rng() * (100 - step * (length - 1)));
  const complete = Array.from({ length }, (_, index) => start + step * index);
  const gapIndex = variant === 'continue-pattern' ? length - 1 : variant === 'interior-gap' ? 1 + Math.floor(rng() * (length - 2)) : null;
  const terms = gapIndex === null ? complete : complete.map((term, index) => index === gapIndex ? null : term);
  const payload = {
    variant, terms, gapIndex, step,
    answer: gapIndex === null ? null : complete[gapIndex],
    rule: variant === 'recognize-rule' ? `+${step}` : null,
    options: variant === 'recognize-rule' ? createPatternRuleOptions(step, `${seed}:${grade}`) : []
  };
  if (!validatePatternPayload(payload)) throw new RangeError('No se pudo generar un patrón válido.');
  return Object.freeze({ ...payload, terms: Object.freeze([...payload.terms]), options: Object.freeze([...payload.options]) });
}

export function validatePatternRuleSelection(payload, selectedRule) {
  return validatePatternPayload(payload) && payload.variant === 'recognize-rule'
    && typeof selectedRule === 'string' && selectedRule === `+${inferStep(payload)}`;
}

export function validatePatternFinalTerm(payload, selectedValue) {
  if (!validatePatternPayload(payload) || payload.variant !== 'continue-pattern' || !Number.isInteger(Number(selectedValue))) return false;
  const visible = payload.terms.slice(0, -1);
  const step = visible[1] - visible[0];
  return visible.every((term, index) => index === 0 || term - visible[index - 1] === step)
    && Number(selectedValue) === visible.at(-1) + step;
}

export function validatePatternInteriorTerm(payload, selectedValue) {
  if (!validatePatternPayload(payload) || payload.variant !== 'interior-gap' || !Number.isInteger(Number(selectedValue))) return false;
  const index = payload.gapIndex;
  const left = payload.terms[index - 1];
  const right = payload.terms[index + 1];
  return isIntegerInRange(left) && isIntegerInRange(right) && (right - left) % 2 === 0
    && Number(selectedValue) === left + (right - left) / 2;
}

export function evaluatePatternAction(payload, action) {
  if (!isRecord(action)) return { applicable: false, correct: false };
  const correct = payload?.variant === 'recognize-rule'
    ? validatePatternRuleSelection(payload, action.rule)
    : payload?.variant === 'continue-pattern'
      ? validatePatternFinalTerm(payload, action.value)
      : validatePatternInteriorTerm(payload, action.value);
  return { applicable: validatePatternPayload(payload), correct };
}

export const PATTERN_CONTRACT = Object.freeze({ variants: PATTERN_VARIANTS, gradeLengths: PATTERN_GRADE_LENGTHS });
