/** Catálogo local de AI-03. Declarativo, determinista y sin persistencia de progreso. */
import { createGroupingActivity, validateGroupingActivityPayload, GROUPING_VARIANT_MECHANICS } from './agrupaciones.js';
import { createRepeatedSumVariantActivity, validateRepeatedSumVariantActivity } from './optional-practice.js';
import { generatePatternPayload, validatePatternPayload } from './pattern-activity.js';
import { createMemoryAssociationActivity, validateMemoryAssociationPayload } from './memory-association-activity.js';
import { createMultiplicationRepresentationActivity, validateMultiplicationRepresentationPayload } from './multiplication-representation-activity.js';

export const ACTIVITY_CATALOG_VERSION = 'ai03.1';
export const B10_GRADE_POLICY_VERSION = 'b10.grade-policy.v1';
export const ACTIVITY_GRADES = Object.freeze(['exploración visual', 'resolución con apoyo', 'autónoma']);
export const ACTIVITY_PHASES = Object.freeze(['calentamiento', 'entrenamiento', 'cierre']);

const FAMILY_DATA = [
  ['agrupaciones', 'Agrupaciones', ['construir grupos iguales', 'redistribuir grupos', 'completar arreglo'], ['añadir/quitar', 'seleccionar']],
  ['sumas-repetidas', 'Sumas repetidas', ['completar sumandos', 'construir suma', 'asociar suma y producto'], ['ordenar', 'conectar']],
  ['series-conteo', 'Series/conteo', ['ascendente', 'descendente', 'hueco interior'], ['ordenar', 'seleccionar']],
  ['patrones', 'Patrones', ['reconocer regla', 'continuar patrón', 'completar hueco'], ['alternar', 'seleccionar']],
  ['multiplicacion', 'Multiplicación', ['resolver producto', 'encontrar operación', 'relacionar representaciones'], ['conectar', 'seleccionar']],
  ['memoria-asociacion', 'Memoria/asociación', ['grupo y suma', 'suma y producto', 'operación y producto'], ['revelar', 'conectar']]
];

const TEXT_KEYS = Object.freeze({
  instruction: 'adv_mechanic_keyboard', hint: 'adv_mechanic_guided', feedback: 'adv_mechanic_retry_move',
  check: 'adv_mechanic_independent'
});

export const B10_GRADE_POLICY = Object.freeze({
  'exploración visual': Object.freeze({ minSecondFactor: 1, maxSecondFactor: 3, representation: 'complete', representationVisible: true, hintAvailable: false, distractorCount: 2, guidanceKey: 'b10_guidance_visual' }),
  'resolución con apoyo': Object.freeze({ minSecondFactor: 2, maxSecondFactor: 6, representation: 'incomplete', representationVisible: true, hintAvailable: true, guidanceKey: 'b10_guidance_supported' }),
  autónoma: Object.freeze({ minSecondFactor: 4, maxSecondFactor: 10, representation: 'none', representationVisible: false, hintAvailable: false, distractorCount: 0, guidanceKey: 'b10_guidance_independent' })
});
export const B10_FAMILIES = Object.freeze(['agrupaciones', 'sumas-repetidas', 'multiplicacion']);

export function getB10GradePolicy(grade) {
  const policy = B10_GRADE_POLICY[grade];
  if (!policy) throw new RangeError(`Grado B10 inválido: ${grade}`);
  return policy;
}

function b10Factor({ family, grade, seed, requested = null, table = null, b10 = true }) {
  if (!B10_FAMILIES.includes(family)) return requested;
  if (b10 === false) return requested;
  const policy = getB10GradePolicy(grade);
  const lower = policy.minSecondFactor;
  const upper = policy.maxSecondFactor;
  if (in10(requested) && requested >= lower && requested <= upper) return requested;
  const rng = random(`${B10_GRADE_POLICY_VERSION}:${family}:${grade}:${seed}:${table ?? ''}`);
  return lower + Math.floor(rng() * (upper - lower + 1));
}

function b10Distractors(product, count, seed) {
  if (!count) return [];
  const values = [];
  for (let offset = 1; values.length < count && offset <= 100; offset += 1) {
    for (const candidate of [product - offset, product + offset]) {
      if (in100(candidate) && candidate !== product && !values.includes(candidate)) values.push(candidate);
      if (values.length === count) break;
    }
  }
  return values;
}

function withB10Payload(payload, { family, grade, seed, a, b }) {
  if (!B10_FAMILIES.includes(family)) return payload;
  const policy = getB10GradePolicy(grade);
  const factorA = Number.isInteger(a) ? a : payload.a;
  const factorB = Number.isInteger(b) ? b : payload.b;
  const product = Number.isInteger(factorA) && Number.isInteger(factorB) ? factorA * factorB : payload.product ?? payload.total;
  return {
    ...payload,
    b10Version: B10_GRADE_POLICY_VERSION,
    grade,
    secondFactorRange: Object.freeze([policy.minSecondFactor, policy.maxSecondFactor]),
    representation: Object.freeze({ mode: policy.representation, visible: policy.representationVisible, complete: policy.representation === 'complete', groups: factorA, groupSize: factorB, items: policy.representation === 'complete' ? Array.from({ length: factorA }, () => factorB) : policy.representation === 'incomplete' ? Array.from({ length: factorA }, (_, index) => index === 0 ? Math.max(0, factorB - 1) : factorB) : [] }),
    guidanceKey: policy.guidanceKey,
    hintAvailable: policy.hintAvailable,
    hintTextKey: policy.hintAvailable ? 'b10_hint_groups' : null,
    hintShown: false,
    distractors: Object.freeze(b10Distractors(product, policy.distractorCount, seed)),
    autonomous: policy.representation === 'none'
  };
}

const freeze = (value) => Object.freeze(value);
const id = (family, index) => `${family}-template-${index + 1}`;

export const ACTIVITY_CATALOG = freeze(FAMILY_DATA.map(([family, title, templates, mechanics]) => freeze({
  id: `family-${family}`, family, title,
  objectives: freeze(templates.map((name, index) => freeze({ id: `${family}-objective-${index + 1}`, text: name }))),
  phases: freeze([...ACTIVITY_PHASES]),
  grades: freeze(ACTIVITY_GRADES.map((grade, gradeIndex) => freeze({ id: `${family}-grade-${gradeIndex + 1}`, name: grade, difficulty: gradeIndex + 1 }))),
  templates: freeze(templates.map((name, index) => freeze({
    id: id(family, index), name, mechanics: freeze([mechanics[index % mechanics.length], mechanics[(index + 1) % mechanics.length]]),
    parameters: freeze({ a: [1, 10], b: [1, 10], values: [1, 100] }),
    examples: freeze({ easy: `${name}: fácil`, medium: `${name}: medio`, autonomous: `${name}: autónomo` }),
    validator: family, hints: freeze(['adv_mechanic_guided', 'adv_mechanic_keyboard']),
    feedback: freeze({ correct: 'adv_mechanic_independent', incorrect: 'adv_mechanic_retry_move' }),
    text: freeze({ instruction: TEXT_KEYS.instruction, hint: TEXT_KEYS.hint, feedback: TEXT_KEYS.feedback, check: TEXT_KEYS.check }),
    audio_id: 'adv_mechanic_keyboard', accessibleAlternative: 'seleccionar con teclado',
    inventory: freeze(Array.from({ length: 10 }, (_, n) => `${family}:${index + 1}:${n + 1}`))
  })))
})));

export const ACTIVITY_FAMILIES = freeze(ACTIVITY_CATALOG.map((item) => item.family));

const byFamily = (family) => {
  const result = ACTIVITY_CATALOG.find((item) => item.family === family);
  if (!result) throw new RangeError(`Familia no habilitada: ${family}`);
  return result;
};
const integer = (value, name) => { if (!Number.isInteger(value)) throw new TypeError(`${name} debe ser entero.`); return value; };
const in10 = (value) => Number.isInteger(value) && value >= 1 && value <= 10;
const in100 = (value) => Number.isInteger(value) && value >= 1 && value <= 100;

export function createObjectiveContext({ table, objective = `tabla-${table}`, seed = 'objective', phase = 'entrenamiento', evaluable = true, provenance = 'practice', b10 = true } = {}) {
  if (!in10(Number(table))) throw new RangeError('El objetivo debe usar una tabla entre 1 y 10.');
  const activeTable = Number(table);
  let state = 2166136261;
  for (const character of `${ACTIVITY_CATALOG_VERSION}:objective:${seed}:${phase}`) {
    state ^= character.codePointAt(0);
    state = Math.imul(state, 16777619);
  }
  const b = 1 + ((state >>> 0) % 10);
  return Object.freeze({ table: activeTable, objective: String(objective), phase, a: activeTable, b, groups: Math.max(2, activeTable), value: activeTable, step: activeTable, b10: b10 !== false, evaluable: evaluable !== false, provenance: provenance === 'review' ? 'review' : 'practice' });
}

export function validateGroupingActivity(data) {
  if (data?.variant) return validateGroupingActivityPayload(data);
  const { a, b, groups = [] } = data;
  if (!in10(a) || !in10(b) || groups.length !== a || !groups.every((value) => value === b)) return false;
  return data.orientation === `${a} grupos de ${b}` || data.orientation === undefined || data.orientation === 'rows';
}
export function validateRepeatedSumActivity(data) {
  if (data?.variant) return validateRepeatedSumVariantActivity(data);
  const terms = data.terms || [];
  return terms.length >= 2 && terms.every(in10) && Number.isInteger(data.answer) && data.answer === terms[0] && terms.every((term) => term === data.answer);
}
export function validateSeriesActivity(data) {
  const terms = data.terms || [];
  const gaps = terms.reduce((indexes, term, index) => term === null ? indexes.concat(index) : indexes, []);
  const known = terms.filter((term) => term !== null);
  if (terms.length < 3 || gaps.length !== 1 || !known.every(in100) || !Number.isInteger(data.step) || !in10(Math.abs(data.step))) return false;
  const complete = terms.map((term) => term === null ? data.answer : term);
  if (!complete.every(in100) || !Number.isInteger(data.answer) || data.answer !== complete[gaps[0]]) return false;
  if (data.gapIndex !== undefined && data.gapIndex !== gaps[0]) return false;
  const direction = data.direction || (data.step > 0 ? 'ascendente' : 'descendente');
  if (!['ascendente', 'descendente'].includes(direction)) return false;
  if ((direction === 'ascendente' && data.step <= 0) || (direction === 'descendente' && data.step >= 0)) return false;
  return complete.every((term, index) => index === 0 || term - complete[index - 1] === data.step);
}
export function validatePatternActivity(data) { return validatePatternPayload(data); }
export function validateMultiplicationActivity(data) { return in10(data.a) && in10(data.b) && data.expression === `${data.a} × ${data.b}` && data.product === data.a * data.b; }
export function validateMultiplicationRepresentationActivity(data) { return validateMultiplicationRepresentationPayload(data, data?.templateId); }
export function validateMemoryActivity(data) { return validateMemoryAssociationPayload(data); }

export const FAMILY_VALIDATORS = Object.freeze({
  'agrupaciones': validateGroupingActivity, 'sumas-repetidas': validateRepeatedSumActivity,
  'series-conteo': validateSeriesActivity, 'patrones': validatePatternActivity,
  multiplicacion: (data) => data?.version === 'b07.multiplication-representation.v1' ? validateMultiplicationRepresentationActivity(data) : validateMultiplicationActivity(data), 'memoria-asociacion': validateMemoryActivity
});

function hash(seed) { let state = 2166136261; for (const char of String(seed)) { state ^= char.codePointAt(0); state = Math.imul(state, 16777619); } return state >>> 0; }
function random(seed) { let state = hash(seed) || 1; return () => { state = Math.imul(state ^ state >>> 16, 2246822519); state = Math.imul(state ^ state >>> 13, 3266489917); return ((state ^= state >>> 16) >>> 0) / 4294967296; }; }
const pick = (rng, values) => values[Math.floor(rng() * values.length)];

const SERIES_GRADE_CONFIG = Object.freeze({
  'exploración visual': Object.freeze({ step: [1, 2], support: 'guia', guidance: true, hintAvailable: false, initialHint: true }),
  'resolución con apoyo': Object.freeze({ step: [2, 5], support: 'pista', guidance: false, hintAvailable: true, initialHint: false }),
  autónoma: Object.freeze({ step: [3, 10], support: 'ninguno', guidance: false, hintAvailable: true, initialHint: false })
});

const SERIES_TEMPLATES = Object.freeze({
  'series-conteo-template-1': Object.freeze({ direction: 'ascendente', gapIndex: 3 }),
  'series-conteo-template-2': Object.freeze({ direction: 'descendente', gapIndex: 1 }),
  'series-conteo-template-3': Object.freeze({ direction: 'ascendente', gapIndex: 1 })
});

export function generateMultiplicationChoiceActivity({ table, b: requestedB = null, seed = 'multiplication-choice' } = {}) {
  if (!in10(table)) throw new RangeError('La tabla debe estar entre 1 y 10.');
  const rng = random(`${ACTIVITY_CATALOG_VERSION}:multiplication-choice:${table}:${seed}`);
  const b = in10(requestedB) ? requestedB : 1 + Math.floor(rng() * 10);
  const product = table * b;
  const distractors = [];
  for (let offset = 1; distractors.length < 2; offset += 1) {
    const candidates = [product - offset, product + offset];
    for (const candidate of candidates) {
      if (in100(candidate) && candidate !== product && !distractors.includes(candidate)) distractors.push(candidate);
      if (distractors.length === 2) break;
    }
  }
  const values = [product, ...distractors];
  const first = Math.floor(rng() * values.length);
  const options = values.slice(first).concat(values.slice(0, first));
  return Object.freeze({ a: table, b, product, expression: `${table} × ${b}`, options: Object.freeze(options) });
}

function createSeriesPayload(template, grade, seed, directedStep = null) {
  const rng = random(`${ACTIVITY_CATALOG_VERSION}:series-conteo:${template.id}:${grade}:${seed}`);
  const config = SERIES_GRADE_CONFIG[grade];
  const absoluteStep = Number.isInteger(directedStep) && in10(directedStep)
    ? directedStep
    : config.step[0] + Math.floor(rng() * (config.step[1] - config.step[0] + 1));
  const { direction, gapIndex } = SERIES_TEMPLATES[template.id];
  const step = direction === 'descendente' ? -absoluteStep : absoluteStep;
  const length = 4;
  const minimumStart = direction === 'descendente' ? 1 + absoluteStep * (length - 1) : 1;
  const maximumStart = direction === 'descendente' ? 100 : 100 - absoluteStep * (length - 1);
  const start = minimumStart + Math.floor(rng() * (maximumStart - minimumStart + 1));
  const complete = Array.from({ length }, (_, index) => start + step * index);
  const terms = complete.map((value, index) => index === gapIndex ? null : value);
  return {
    terms, answer: complete[gapIndex], step, direction, gapIndex,
    guidance: config.guidance, hintAvailable: config.hintAvailable, initialHint: config.initialHint,
    support: config.support
  };
}

function createPayload(family, template, grade, seed, context = null) {
  const rng = random(`${ACTIVITY_CATALOG_VERSION}:${family}:${template.id}:${grade}:${seed}`);
  const directed = context?.b10 === false ? context : context && createObjectiveContext(context);
  const a = directed ? directed.a : (family === 'agrupaciones' ? 2 + Math.floor(rng() * 9) : 1 + Math.floor(rng() * 10));
  const b = b10Factor({ family, grade, seed, requested: directed?.b, table: a, b10: directed?.b10 }) ?? (family === 'agrupaciones' ? 1 + Math.floor(rng() * 9) : 1 + Math.floor(rng() * 10));
  const product = a * b;
  if (family === 'agrupaciones') {
    const variants = ['construir', 'redistribuir', 'completar'];
    let variant = variants[Math.floor(rng() * variants.length)];
    if (directed?.b10 !== false && grade === 'autónoma') variant = 'construir';
    if (variant === 'redistribuir' && (a < 2 || b >= 10)) variant = 'construir';
    const payload = { ...createGroupingActivity({ a, b, variant, seed }), mechanics: GROUPING_VARIANT_MECHANICS[variant] };
    return directed?.b10 === false ? payload : withB10Payload(payload, { family, grade, seed, a, b });
  }
  if (family === 'sumas-repetidas') {
    const variant = ['completar', 'construir', 'asociar'][Number(template.id.slice(-1)) - 1] || 'completar';
    if (directed?.b10 !== false && directed?.table < 2) throw new RangeError('Sumas repetidas no puede representar la tabla 1 con grupos dirigidos.');
    const groups = directed ? (directed.b10 === false ? directed.groups : directed.a) : 2 + Math.floor(rng() * 3);
    const value = directed?.b10 === false ? directed.value : b;
    const payload = createRepeatedSumVariantActivity({ groups, value, variant, seed });
    return directed?.b10 === false ? payload : withB10Payload(payload, { family, grade, seed, a: groups, b: value });
  }
  if (family === 'series-conteo') return createSeriesPayload(template, grade, seed, directed?.step);
  if (family === 'patrones') {
    const variants = ['recognize-rule', 'continue-pattern', 'interior-gap'];
    const variant = variants[(Number(template.id.slice(-1)) - 1) % variants.length];
    return generatePatternPayload({ variant, grade, seed, step: directed?.step });
  }
  if (family === 'multiplicacion' && ['multiplicacion-template-2', 'multiplicacion-template-3'].includes(template.id)) {
    const payload = createMultiplicationRepresentationActivity({ templateId: template.id, grade, seed, a, b });
    return directed?.b10 === false ? payload : withB10Payload(payload, { family, grade, seed, a, b });
  }
  if (family === 'multiplicacion') {
    const payload = { a, b, product, expression: `${a} × ${b}` };
    return directed?.b10 === false ? payload : withB10Payload(payload, { family, grade, seed, a, b });
  }
  return createMemoryAssociationActivity({ relation: ['group-sum', 'sum-product', 'operation-product'][(Number(template.id.slice(-1)) - 1) % 3], grade, seed, table: directed?.table, a: directed?.a, b: directed?.b });
}

export function validateActivity(activity) {
  if (!activity || !ACTIVITY_FAMILIES.includes(activity.family)) throw new TypeError('Familia de actividad inválida.');
  const validator = FAMILY_VALIDATORS[activity.family];
  if (!validator(activity.payload)) throw new RangeError(`Instancia inválida para ${activity.family}.`);
  return true;
}

export function generateCatalogActivity({ family, templateId, grade = ACTIVITY_GRADES[0], phase = ACTIVITY_PHASES[1], seed = 'ai03', table = null, a = null, b = null, objectiveContext = null } = {}) {
  const familyEntry = byFamily(family); const template = familyEntry.templates.find((item) => item.id === templateId) || familyEntry.templates[0];
  if (!ACTIVITY_GRADES.includes(grade) || !ACTIVITY_PHASES.includes(phase)) throw new RangeError('Grado o fase no habilitado.');
  const context = objectiveContext ? createObjectiveContext(objectiveContext) : null;
  const isB07Representation = family === 'multiplicacion' && ['multiplicacion-template-2', 'multiplicacion-template-3'].includes(template.id);
  let payload;
  if (isB07Representation && context?.b10 !== false) {
    const policy = getB10GradePolicy(grade);
    const requestedB = context?.b ?? b;
    const candidates = [];
    if (in10(requestedB) && requestedB >= policy.minSecondFactor && requestedB <= policy.maxSecondFactor) candidates.push(requestedB);
    const rng = random(`${B10_GRADE_POLICY_VERSION}:${family}:${grade}:${seed}:${context?.table ?? table ?? ''}:retry`);
    const range = Array.from({ length: policy.maxSecondFactor - policy.minSecondFactor + 1 }, (_, index) => policy.minSecondFactor + index);
    while (candidates.length < range.length) { const candidate = range[Math.floor(rng() * range.length)]; if (!candidates.includes(candidate)) candidates.push(candidate); }
    let generated = null;
    for (const candidateB of candidates) {
      try {
        generated = createMultiplicationRepresentationActivity({ templateId: template.id, grade, seed: String(seed), table: context?.table ?? table, a: context?.a ?? a, b: candidateB, strictFactors: true });
        if (generated.b !== candidateB) throw new RangeError('La representación mutó el segundo factor.');
        break;
      } catch (cause) {
        if (!(cause instanceof RangeError)) throw cause;
      }
    }
    if (!generated) throw new RangeError('No existe una representación B10 válida para el objetivo solicitado.');
    payload = withB10Payload(generated, { family, grade, seed: String(seed), a: generated.a, b: generated.b });
  } else {
    payload = createPayload(family, template, grade, String(seed), context);
  }
  const activity = { catalogVersion: ACTIVITY_CATALOG_VERSION, id: `${template.id}:${grade}:${seed}`, family, templateId: template.id, grade, phase, seed: String(seed), mechanics: family === 'agrupaciones' ? [payload.mechanics, 'seleccionar'] : template.mechanics, payload: family === 'multiplicacion' && payload.version === 'b07.multiplication-representation.v1' ? { ...payload, templateId: template.id } : payload, text: template.text, audio_id: template.audio_id, solution: payload.answer ?? payload.product ?? payload.leftMeaning ?? (Array.isArray(payload.groups) ? (payload.a * payload.b) : null), ...(family === 'agrupaciones' ? { interaction: 'grouping-practice-v2', source: 'agrupaciones-manipulable' } : {}), ...(family === 'multiplicacion' && template.id === 'multiplicacion-template-2' ? { interaction: 'multiplication-operation-choice-v1' } : {}), ...(family === 'multiplicacion' && template.id === 'multiplicacion-template-3' ? { interaction: 'multiplication-expression-choice-v1' } : {}), ...(family === 'series-conteo' ? { support: payload.support, guidance: payload.guidance, hintAvailable: payload.hintAvailable, initialHint: payload.initialHint } : {}) };
  validateActivity(activity); return freeze(activity);
}

export function selectCatalogActivities({ seed = 'ai03', count = 4, exclude = [] } = {}) {
  const rng = random(seed); const result = []; const used = new Set(exclude); const candidates = ACTIVITY_CATALOG.flatMap((family) => family.templates.flatMap((template) => ACTIVITY_GRADES.map((grade) => ({ family: family.family, templateId: template.id, grade }))));
  while (result.length < count && used.size < candidates.length) { const candidate = candidates[Math.floor(rng() * candidates.length)]; const activity = generateCatalogActivity({ ...candidate, seed: `${seed}:${result.length}` }); if (!used.has(activity.id)) { result.push(activity); used.add(activity.id); } }
  return freeze(result);
}

export function getCatalogCoverage() { return ACTIVITY_CATALOG.map((family) => ({ family: family.family, templates: family.templates.length, grades: family.grades.length, mechanics: new Set(family.templates.flatMap((template) => template.mechanics)).size, instances: family.templates.reduce((sum, template) => sum + template.inventory.length * ACTIVITY_GRADES.length, 0) })); }

export function renderAdventureCatalog(container, onSelect) {
  if (!container) return;
  const cards = ACTIVITY_CATALOG.map((family) => `<article class="optional-card adventure-activity-card" data-activity-family="${family.family}"><h3>${family.title}</h3><p>${family.objectives.map((item) => item.text).join(' · ')}</p><span>Tres grados · ${family.templates.length} plantillas</span><button type="button" class="btn btn-secondary adventure-activity-start" data-activity-family="${family.family}">Practicar</button></article>`).join('');
  container.insertAdjacentHTML('beforeend', cards);
  container.querySelectorAll('[data-activity-family]').forEach((button) => button.addEventListener('click', () => { if (button.matches('button')) onSelect?.(button.dataset.activityFamily); }));
}
