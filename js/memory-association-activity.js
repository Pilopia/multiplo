/** Contrato puro de B06: memoria/asociación dirigida y determinista. */

export const MEMORY_RELATIONS = Object.freeze(['group-sum', 'sum-product', 'operation-product']);
export const MEMORY_GRADES = Object.freeze({
  'exploración visual': 2,
  'resolución con apoyo': 3,
  autónoma: 4
});
const VERSION = 'b06.memory-association.v1';
const FACTOR_MIN = 1;
const FACTOR_MAX = 10;

const integerFactor = (value) => Number.isInteger(value) && value >= FACTOR_MIN && value <= FACTOR_MAX;
const record = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));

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

function shuffle(values, seed) {
  const result = [...values];
  const rng = random(seed);
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(rng() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function targetFor(a, b) { return { a, b, product: a * b, expression: `${a} × ${b}` }; }

function representations(relation, target) {
  const { a, b, product, expression } = target;
  const sum = Array.from({ length: a }, () => b).join(' + ') + ` = ${product}`;
  if (relation === 'group-sum') return [{ kind: 'group', text: `${a} grupos de ${b}` }, { kind: 'sum', text: sum }];
  if (relation === 'sum-product') return [{ kind: 'sum', text: sum }, { kind: 'product', text: expression }];
  return [{ kind: 'operation', text: expression }, { kind: 'product', text: String(product) }];
}

export function createMemoryAssociationActivity({ relation = 'group-sum', grade = 'exploración visual', seed = 'b06', table = null, a = null, b = null } = {}) {
  if (!MEMORY_RELATIONS.includes(relation)) throw new RangeError(`Relación B06 inválida: ${relation}`);
  if (!Object.hasOwn(MEMORY_GRADES, grade)) throw new RangeError(`Grado B06 inválido: ${grade}`);
  const pairCount = MEMORY_GRADES[grade];
  const rng = random(`${VERSION}:${relation}:${grade}:${seed}`);
  const pairs = [];
  const usedTargets = new Set();
  while (pairs.length < pairCount) {
    const directedA = integerFactor(a) ? a : (integerFactor(table) ? table : 1 + Math.floor(rng() * 10));
    const directedB = pairs.length === 0 && integerFactor(b) ? b : 1 + Math.floor(rng() * 10);
    const target = targetFor(directedA, directedB);
    const key = `${directedA}×${directedB}`;
    if (usedTargets.has(key)) continue;
    usedTargets.add(key);
    const pairId = `pair-${pairs.length + 1}`;
    pairs.push(Object.freeze({ pairId, ...target, cards: Object.freeze(representations(relation, target).map((card, index) => Object.freeze({
      id: `${pairId}-${index + 1}`, pairId, kind: card.kind, text: card.text
    }))) }));
  }
  const cards = shuffle(pairs.flatMap((pair) => pair.cards), `${VERSION}:cards:${relation}:${grade}:${seed}`)
    .map((card, index) => Object.freeze({ ...card, position: index }));
  return Object.freeze({
    version: VERSION, relation, grade, pairCount, seed: String(seed), factors: Object.freeze(pairs.map(({ a, b }) => Object.freeze({ a, b }))),
    pairs: Object.freeze(pairs), cards: Object.freeze(cards), resolvedPairIds: Object.freeze([])
  });
}

export function validateMemoryAssociationPayload(payload) {
  if (!record(payload) || payload.version !== VERSION || !MEMORY_RELATIONS.includes(payload.relation) || !Object.hasOwn(MEMORY_GRADES, payload.grade)) return false;
  const expected = MEMORY_GRADES[payload.grade];
  if (payload.pairCount !== expected || !Array.isArray(payload.pairs) || payload.pairs.length !== expected || !Array.isArray(payload.cards) || payload.cards.length !== expected * 2 || new Set(payload.cards.map((card) => card.id)).size !== payload.cards.length) return false;
  const pairIds = new Set(payload.pairs.map((pair) => pair.pairId));
  if (pairIds.size !== expected || payload.pairs.some((pair) => !record(pair) || !pairIds.has(pair.pairId) || !integerFactor(pair.a) || !integerFactor(pair.b) || pair.product !== pair.a * pair.b || !Array.isArray(pair.cards) || pair.cards.length !== 2)) return false;
  const cards = payload.cards;
  if (cards.some((card) => !record(card) || !pairIds.has(card.pairId) || typeof card.id !== 'string' || typeof card.kind !== 'string' || typeof card.text !== 'string')) return false;
  if (payload.pairs.some((pair) => cards.filter((card) => card.pairId === pair.pairId).length !== 2)) return false;
  const keys = new Set(payload.pairs.map((pair) => `${pair.a}×${pair.b}`));
  return keys.size === expected && payload.pairs.every((pair) => representations(payload.relation, pair).every((expectedCard) => pair.cards.some((card) => card.kind === expectedCard.kind && card.text === expectedCard.text)));
}

export function createMemoryAssociationState(payload) {
  if (!validateMemoryAssociationPayload(payload)) return null;
  return { status: 'pending', selected: [], resolvedPairIds: [], cards: Object.fromEntries(payload.cards.map((card) => [card.id, 'hidden'])), lastAttempt: null, firstAttemptCorrect: null };
}

export function selectMemoryCard(payload, state, cardId) {
  if (!validateMemoryAssociationPayload(payload) || !record(state) || !Object.hasOwn(state.cards, cardId) || state.cards[cardId] === 'resolved' || state.selected.includes(cardId) || state.selected.length >= 2) return { applicable: false, state };
  state.cards[cardId] = 'revealed';
  state.selected.push(cardId);
  if (state.selected.length < 2) return { applicable: true, complete: false, compatible: null, state };
  const [first, second] = state.selected.map((id) => payload.cards.find((card) => card.id === id));
  const compatible = first.pairId === second.pairId;
  state.lastAttempt = { cardIds: [first.id, second.id], compatible };
  if (!compatible) state.firstAttemptCorrect = false;
  else if (state.firstAttemptCorrect === null) state.firstAttemptCorrect = true;
  if (compatible) {
    state.cards[first.id] = 'resolved'; state.cards[second.id] = 'resolved';
    state.resolvedPairIds.push(first.pairId); state.status = state.resolvedPairIds.length === payload.pairCount ? 'correct' : 'pending';
  } else {
    state.cards[first.id] = 'hidden'; state.cards[second.id] = 'hidden'; state.status = 'error';
  }
  state.selected = [];
  return { applicable: true, complete: true, compatible, state };
}

export function evaluateMemorySelection(payload, state, cardIds) {
  if (!Array.isArray(cardIds) || cardIds.length !== 2) return { applicable: false, correct: false };
  const copy = { ...state, cards: { ...state.cards }, selected: [] , resolvedPairIds: [...state.resolvedPairIds] };
  const first = selectMemoryCard(payload, copy, cardIds[0]);
  const second = selectMemoryCard(payload, copy, cardIds[1]);
  return second.applicable ? { applicable: true, correct: second.compatible, state: copy } : { applicable: false, correct: false };
}

export const MEMORY_ASSOCIATION_CONTRACT = Object.freeze({ version: VERSION, relations: MEMORY_RELATIONS, pairsByGrade: MEMORY_GRADES });
