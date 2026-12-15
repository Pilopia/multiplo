import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MEMORY_GRADES, MEMORY_RELATIONS, createMemoryAssociationActivity,
  createMemoryAssociationState, evaluateMemorySelection, selectMemoryCard,
  validateMemoryAssociationPayload
} from '../js/memory-association-activity.js';
import { generateCatalogActivity, validateActivity } from '../js/activity-catalog.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';

test('Request #142 B06: relaciones, grados y semillas son explícitos y deterministas', () => {
  for (const relation of MEMORY_RELATIONS) for (const [grade, pairCount] of Object.entries(MEMORY_GRADES)) {
    const first = createMemoryAssociationActivity({ relation, grade, seed: 'b06-fixed' });
    assert.deepEqual(first, createMemoryAssociationActivity({ relation, grade, seed: 'b06-fixed' }));
    assert.equal(first.pairCount, pairCount);
    assert.equal(first.cards.length, pairCount * 2);
    assert.equal(new Set(first.cards.map((card) => card.id)).size, pairCount * 2);
    assert.ok(first.factors.every(({ a, b }) => a >= 1 && a <= 10 && b >= 1 && b <= 10));
    assert.equal(first.resolvedPairIds.length, 0);
    assert.equal(validateMemoryAssociationPayload(first), true);
  }
});

test('Request #142 B06: las tres relaciones respetan la orientación dirigida', () => {
  for (const relation of MEMORY_RELATIONS) {
    const payload = createMemoryAssociationActivity({ relation, grade: 'exploración visual', seed: `relation:${relation}` });
    for (const pair of payload.pairs) {
      const cards = pair.cards.map((card) => card.kind);
      assert.equal(new Set(cards).size, 2);
      assert.ok(pair.cards.every((card) => card.text.length > 0));
      assert.equal(pair.product, pair.a * pair.b);
      assert.ok(!pair.cards.some((card) => card.text === `${pair.b} × ${pair.a}` && pair.a !== pair.b));
    }
  }
});

test('Request #142 B06: compara las tarjetas elegidas y rechaza payload manipulado', () => {
  const payload = createMemoryAssociationActivity({ relation: 'sum-product', grade: 'exploración visual', seed: 'compare' });
  const state = createMemoryAssociationState(payload);
  const incompatible = [payload.cards[0], payload.cards.find((card) => card.pairId !== payload.cards[0].pairId)];
  const failed = evaluateMemorySelection(payload, state, incompatible.map((card) => card.id));
  assert.equal(failed.correct, false);
  assert.equal(failed.state.resolvedPairIds.length, 0);
  assert.ok(Object.values(failed.state.cards).every((status) => status !== 'revealed'));
  const pair = payload.pairs[0].cards;
  const accepted = evaluateMemorySelection(payload, state, pair.map((card) => card.id));
  assert.equal(accepted.correct, true);
  assert.equal(accepted.state.resolvedPairIds.length, 1);
  assert.equal(evaluateMemorySelection({ ...payload, cards: payload.cards.map((card) => ({ ...card, pairId: payload.pairs[0].pairId })) }, state, pair.map((card) => card.id)).applicable, false);
});

test('Request #142 B06: la transición real conserva incompatibles disponibles y completa una sola vez', () => {
  const payload = createMemoryAssociationActivity({ relation: 'operation-product', grade: 'exploración visual', seed: 'transition' });
  const state = createMemoryAssociationState(payload);
  const first = payload.cards[0];
  const other = payload.cards.find((card) => card.pairId !== first.pairId);
  const negative = selectMemoryCard(payload, state, first.id);
  assert.equal(negative.complete, false);
  const rejected = selectMemoryCard(payload, state, other.id);
  assert.equal(rejected.compatible, false);
  assert.equal(state.resolvedPairIds.length, 0);
  assert.ok(Object.values(state.cards).every((status) => status === 'hidden'));
  const pair = payload.pairs[0].cards;
  selectMemoryCard(payload, state, pair[0].id);
  const accepted = selectMemoryCard(payload, state, pair[1].id);
  assert.equal(accepted.compatible, true);
  assert.equal(state.resolvedPairIds.length, 1);
  assert.equal(selectMemoryCard(payload, state, pair[0].id).applicable, false);
});

test('A04 B06: conserva si el primer intento real falló sin emitir evaluaciones intermedias', () => {
  const payload = createMemoryAssociationActivity({ relation: 'operation-product', grade: 'exploración visual', seed: 'a04-first-attempt' });
  const state = createMemoryAssociationState(payload);
  const first = payload.cards[0];
  const other = payload.cards.find((card) => card.pairId !== first.pairId);
  selectMemoryCard(payload, state, first.id);
  const rejected = selectMemoryCard(payload, state, other.id);
  assert.equal(rejected.complete, true);
  assert.equal(state.firstAttemptCorrect, false);
  assert.equal(state.resolvedPairIds.length, 0);
});

test('A04 B06: no reemplaza un primer intento correcto con un intento incompatible posterior', () => {
  const payload = createMemoryAssociationActivity({ relation: 'operation-product', grade: 'autónoma', seed: 'a04-first-success' });
  const state = createMemoryAssociationState(payload);
  const pair = payload.pairs[0].cards;
  selectMemoryCard(payload, state, pair[0].id);
  selectMemoryCard(payload, state, pair[1].id);
  assert.equal(state.firstAttemptCorrect, true);

  const first = payload.cards.find((card) => state.cards[card.id] !== 'resolved');
  const other = payload.cards.find((card) => card.pairId !== first.pairId && state.cards[card.id] !== 'resolved');
  selectMemoryCard(payload, state, first.id);
  selectMemoryCard(payload, state, other.id);
  assert.equal(state.firstAttemptCorrect, true);
});

test('Request #142 B06: catálogo y entrada de Aventura reservan B06 sin volverlo evaluable', () => {
  const activity = generateCatalogActivity({ family: 'memoria-asociacion', templateId: 'memoria-asociacion-template-1', grade: 'autónoma', seed: 'catalog' });
  assert.doesNotThrow(() => validateActivity(activity));
  assert.equal(activity.payload.relation, 'group-sum');
  const plan = generateAdventurePlan({ seed: 'b06-normal', table: 1, counts: { warming: 1, practice: 4, closing: 1 }, includeMemory: true });
  const memory = plan.activities.find((item) => item.family === 'memoria-asociacion');
  assert.ok(memory);
  assert.equal(memory.optional, false);
  assert.equal(memory.kind, 'practice');
  assert.equal(plan.activities.filter((item) => item.family === 'memoria-asociacion').length, 1);
});

test('A04: una memoria seleccionada por catálogo conserva un adaptador válido aunque no lleve marcador B06', () => {
  const plan = generateAdventurePlan({ seed: 'a04-catalog-memory-0', table: 1, counts: { warming: 1, practice: 3, closing: 1 } });
  const memory = plan.activities.find((item) => item.family === 'memoria-asociacion');
  assert.ok(memory, 'el catálogo debe poder seleccionar memoria en una fase obligatoria');
  assert.equal(memory.interaction, undefined);
  assert.equal(validateMemoryAssociationPayload(memory.payload), true);
});
