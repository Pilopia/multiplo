/** Contratos B07 para reconocer operaciones y expresiones dirigidas. */

export const MULTIPLICATION_REPRESENTATION_VERSION = 'b07.multiplication-representation.v1';
export const MULTIPLICATION_REPRESENTATION_TEMPLATES = Object.freeze([
  'multiplicacion-template-2',
  'multiplicacion-template-3'
]);
export const MULTIPLICATION_REPRESENTATION_GRADES = Object.freeze({
  'exploración visual': Object.freeze({ guidance: 'Mira los grupos y busca la operación que los representa.', complexity: 1, hints: 2 }),
  'resolución con apoyo': Object.freeze({ guidance: 'Usa la pista de grupos para comparar las operaciones.', complexity: 2, hints: 1 }),
  autónoma: Object.freeze({ guidance: 'Elige la representación dirigida que corresponde.', complexity: 3, hints: 0 })
});

const isRecord = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const factor = (value) => Number.isInteger(value) && value >= 1 && value <= 10;
const product = (value) => Number.isInteger(value) && value >= 1 && value <= 100;

function hash(seed) {
  let state = 2166136261;
  for (const character of String(seed)) { state ^= character.codePointAt(0); state = Math.imul(state, 16777619); }
  return state >>> 0;
}
function random(seed) {
  let state = hash(seed) || 1;
  return () => { state = Math.imul(state ^ state >>> 16, 2246822519); state = Math.imul(state ^ state >>> 13, 3266489917); return ((state ^= state >>> 16) >>> 0) / 4294967296; };
}
function shuffle(values, seed) {
  const result = [...values]; const rng = random(seed);
  for (let index = result.length - 1; index > 0; index -= 1) { const other = Math.floor(rng() * (index + 1)); [result[index], result[other]] = [result[other], result[index]]; }
  return result;
}
function targetFor(a, b) { return { a, b, product: a * b, expression: `${a} × ${b}` }; }

function gradeDetails(grade) {
  if (!Object.hasOwn(MULTIPLICATION_REPRESENTATION_GRADES, grade)) throw new RangeError(`Grado B07 inválido: ${grade}`);
  return MULTIPLICATION_REPRESENTATION_GRADES[grade];
}

function operationOptions(target, seed) {
  const valid = { id: 'valid', a: target.a, b: target.b, product: target.product, expression: target.expression, valid: true };
  const candidates = [];
  for (let a = 1; a <= 10; a += 1) for (let b = 1; b <= 10; b += 1) {
    if (a * b !== target.product) candidates.push({ a, b, product: a * b, expression: `${a} × ${b}`, valid: false });
  }
  const distractors = shuffle(candidates, `${MULTIPLICATION_REPRESENTATION_VERSION}:options:${seed}`).slice(0, 2)
    .map((item, index) => ({ ...item, id: `distractor-${index + 1}` }));
  return shuffle([valid, ...distractors], `${MULTIPLICATION_REPRESENTATION_VERSION}:order:${seed}`);
}

function expressionOptions(target, seed) {
  const options = [
    { id: 'valid', expression: target.expression, groups: target.a, groupSize: target.b, valid: true },
    { id: 'reverse', expression: `${target.b} × ${target.a}`, groups: target.b, groupSize: target.a, valid: false },
    { id: 'nearby', expression: `${target.a === 10 ? 9 : target.a + 1} × ${target.b}`, groups: target.a === 10 ? 9 : target.a + 1, groupSize: target.b, valid: false }
  ];
  return shuffle(options, `${MULTIPLICATION_REPRESENTATION_VERSION}:expressions:${seed}`);
}

export function createMultiplicationRepresentationActivity({ templateId = 'multiplicacion-template-2', grade = 'exploración visual', seed = 'b07', table = null, a = null, b = null, strictFactors = false } = {}) {
  if (!MULTIPLICATION_REPRESENTATION_TEMPLATES.includes(templateId)) throw new RangeError(`Plantilla B07 inválida: ${templateId}`);
  const details = gradeDetails(grade); const rng = random(`${MULTIPLICATION_REPRESENTATION_VERSION}:${templateId}:${grade}:${seed}`);
  const left = factor(a) ? a : (factor(table) ? table : 1 + Math.floor(rng() * 10));
  let right = factor(b) ? b : 1 + Math.floor(rng() * 10);
  // La expresión dirigida debe conservar exactamente los factores que recibió
  // el generador B10. Si son iguales, la plantilla 3 no tiene una alternativa
  // inequívoca sin cambiar el objetivo; el llamador puede regenerar con la
  // misma semilla o fallar cerrado.
  if (templateId === 'multiplicacion-template-3' && left === right && strictFactors) {
    throw new RangeError('La plantilla 3 requiere factores dirigidos distintos.');
  }
  if (templateId === 'multiplicacion-template-3' && left === right && !strictFactors) right = left === 10 ? 9 : left + 1;
  const target = targetFor(left, right);
  const guidance = grade === 'autónoma'
    ? `Elige la expresión dirigida: ${left} grupos de ${right}.`
    : details.guidance;
  const payload = {
    version: MULTIPLICATION_REPRESENTATION_VERSION, templateId, seed: String(seed), ...target,
    orientation: `${left} grupos de ${right}`, grade, guidance, complexity: details.complexity,
    hints: Object.freeze(details.hints ? ['Cuenta los grupos.', 'La primera cifra indica cuántos grupos hay.'].slice(0, details.hints) : []),
    feedback: Object.freeze({ correct: '¡Correcto! Esa representación coincide.', incorrect: 'Aún no. Conservamos los grupos para que puedas probar otra opción.' }),
    accessibleAlternative: 'Selecciona una opción con clic, toque o teclado; no necesitas arrastrar objetos.',
    options: Object.freeze(templateId === 'multiplicacion-template-2' ? operationOptions(target, seed) : expressionOptions(target, seed)),
    representation: Object.freeze({ groups: left, groupSize: right, items: Array.from({ length: left }, () => right) })
  };
  return Object.freeze(payload);
}

function optionFor(payload, selected) {
  if (typeof selected === 'number') return payload.options[selected] || null;
  if (typeof selected === 'string') return payload.options.find((option) => option.id === selected || option.expression === selected) || null;
  if (isRecord(selected)) return payload.options.find((option) => option.id === selected.id) || null;
  return null;
}

export function validateMultiplicationRepresentationPayload(payload, templateId = payload?.templateId) {
  if (!isRecord(payload) || !MULTIPLICATION_REPRESENTATION_TEMPLATES.includes(templateId) || payload.version !== MULTIPLICATION_REPRESENTATION_VERSION || payload.templateId !== templateId) return false;
  if (!factor(payload.a) || !factor(payload.b) || !product(payload.product) || payload.product !== payload.a * payload.b || payload.expression !== `${payload.a} × ${payload.b}`) return false;
  if (!Object.hasOwn(MULTIPLICATION_REPRESENTATION_GRADES, payload.grade) || payload.orientation !== `${payload.a} grupos de ${payload.b}`) return false;
  if (!Array.isArray(payload.options) || payload.options.length !== 3 || new Set(payload.options.map((option) => option.id)).size !== 3) return false;
  const valid = payload.options.filter((option) => option.valid === true);
  if (valid.length !== 1 || valid[0].expression !== payload.expression) return false;
  if (templateId === 'multiplicacion-template-2') {
    if (payload.options.some((option) => !factor(option.a) || !factor(option.b) || option.product !== option.a * option.b)) return false;
    return payload.options.filter((option) => option.product === payload.product).length === 1;
  }
  return payload.options.filter((option) => option.groups === payload.a && option.groupSize === payload.b).length === 1
    && payload.options.every((option) => typeof option.expression === 'string');
}

export function evaluateMultiplicationRepresentation(activity, selected, planVersion = 2) {
  const templateId = activity?.templateId;
  if (planVersion !== 2 || !isRecord(activity) || !MULTIPLICATION_REPRESENTATION_TEMPLATES.includes(templateId) || !validateMultiplicationRepresentationPayload(activity.payload, templateId)) return { applicable: false, correct: false };
  const option = optionFor(activity.payload, selected);
  return { applicable: Boolean(option), correct: Boolean(option?.valid), selected: option?.id || null };
}

export function isSupportedMultiplicationRepresentationActivity(activity, planVersion = 2) {
  return planVersion === 2 && isRecord(activity) && MULTIPLICATION_REPRESENTATION_TEMPLATES.includes(activity.templateId)
    && activity.family === 'multiplicacion' && activity.interaction === `multiplication-${activity.templateId === 'multiplicacion-template-2' ? 'operation' : 'expression'}-choice-v1`
    && validateMultiplicationRepresentationPayload(activity.payload, activity.templateId);
}

export const MULTIPLICATION_REPRESENTATION_CONTRACT = Object.freeze({ version: MULTIPLICATION_REPRESENTATION_VERSION, templates: MULTIPLICATION_REPRESENTATION_TEMPLATES });
