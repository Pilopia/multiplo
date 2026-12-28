import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionOrchestrator, migrateSessionCheckpoint, validateSessionCheckpoint } from '../js/session-recovery.js';
import { createGroupingState, isGroupingStateValid } from '../js/agrupaciones.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';

const profile = '11111111-1111-4111-8111-111111111111';
const storage = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key) };
};
const plan = (sessionId = 'req152-cycle') => ({ version: 1, sessionId, seed: 'req152-seed', table: 3, activities: Array.from({ length: 4 }, (_, index) => ({ index, id: `activity-${index}`, a: 3, b: 2 })), phases: ['warming', 'practice', 'reinforcement', 'closing'] });

test('A01 checkpoint extendido conserva identidad, parcial, ayuda, feedback y plan fuera de state', () => {
  const backing = storage();
  const recovery = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  recovery.start(generateAdventurePlan({ seed: 'req152-seed', sessionId: 'req152-cycle', table: 3, counts: { warming: 1, practice: 3, closing: 1 } }));
  const grouping = createGroupingState({ a: 3, b: 2, initialGroups: [2, 1, 0], variant: 'construir' });
  recovery.confirmInteraction({ activityId: 'activity-1', kind: 'partial', state: { variant: 'construir', orientation: 'rows', groups: grouping.groups, position: 1, attempt: 1, hints: ['hint-1'], feedback: 'corrige', continuable: true } });
  const checkpoint = recovery.snapshot();
  assert.equal(checkpoint.version, 2);
  assert.equal(checkpoint.plan.sessionId, 'req152-cycle');
  assert.deepEqual(checkpoint.state.activityStates['activity-1'].groups, [2, 1, 0]);
  assert.equal(checkpoint.state.activityStates['activity-1'].continuable, true);
  assert.doesNotThrow(() => validateSessionCheckpoint(checkpoint));
  assert.ok(new TextEncoder().encode(JSON.stringify(checkpoint.state)).byteLength < 16384);
});

test('A01 agrupación parcial sobrevive a recarga y permanece aislada por namespace', () => {
  const backing = storage();
  const guest = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  guest.start(plan('legacy-grouping'));
  guest.transition('practice', { activityIndex: 1 });
  guest.confirmInteraction({ activityId: 'activity-1', kind: 'partial', key: 'group-1', state: { groups: [2, 1, 0], continuable: true } });
  const reloadedGuest = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover();
  assert.deepEqual(reloadedGuest.session.state.activityStates?.['activity-1'].groups, [2, 1, 0]);
  assert.equal(reloadedGuest.session.state.confirmedInteractions.length, 1);
  assert.equal(createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().session.state.confirmedInteractions.length, 1, 'recargar no debe duplicar la interacción parcial');
  assert.equal(createSessionOrchestrator({ storage: backing, namespace: profile }).recover().status, 'none', 'cambiar namespace no debe mezclar la agrupación');
});

test('A01 escritura fallida continúa en memoria y conserva el último snapshot válido', () => {
  const writes = [];
  const blocked = { getItem: () => writes.at(-1)?.[0] ? writes.at(-1)[1] : null, setItem(key, value) { if (writes.length > 0) throw new DOMException('full', 'QuotaExceededError'); writes.push([key, String(value)]); }, removeItem() {} };
  const warnings = [];
  const recovery = createSessionOrchestrator({ storage: blocked, namespace: 'guest', onWarning: (message) => warnings.push(message) });
  recovery.start(plan('memory'));
  const before = recovery.snapshot();
  recovery.confirmInteraction({ activityId: 'activity-1', state: { groups: [1, 0, 0], continuable: true } });
  assert.deepEqual(recovery.snapshot().state.activityStates['activity-1'].groups, [1, 0, 0]);
  assert.ok(warnings.length > 0);
  assert.equal(before.plan.sessionId, 'memory');
});

test('A01 migración repetible conserva desconocidos y no mezcla namespaces ni respuestas tardías', () => {
  const legacy = { version: 2, sessionId: 'legacy', cycleId: 'legacy', namespace: 'guest', profileId: null, productId: 'multiplo', terminal: false, plan: plan('legacy'), state: { phase: 'practice', activityIndex: 1, roundIndex: 0, attempts: [{ id: 'first' }], resolvedQuestionIndexes: [], unknownField: { keep: true } }, unknownEnvelope: 'keep-me' };
  const first = migrateSessionCheckpoint(legacy);
  const second = migrateSessionCheckpoint(first);
  assert.deepEqual(second, first);
  assert.deepEqual(second.state.unknownField, { keep: true });
  assert.equal(second.unknownEnvelope, 'keep-me');
  const recovery = createSessionOrchestrator({ storage: storage(), namespace: 'guest' });
  recovery.start(plan('generation'));
  recovery.setContextGeneration(2);
  assert.equal(recovery.confirmInteraction({ activityId: 'activity-1', generation: 1, state: { groups: [9] } }).ignored, true);
  assert.equal(recovery.confirmInteraction({ activityId: 'activity-1', generation: 2, state: { groups: [1] } }).accepted, true);
  assert.deepEqual(recovery.current.state.activityStates['activity-1'].groups, [1]);
});

test('A01 recuperación v1 reescrita conserva el sobre desconocido y el progreso original', () => {
  const checkpoint = {
    version: 1,
    sessionId: 'legacy-envelope',
    cycleId: 'legacy-envelope',
    namespace: 'guest',
    profileId: null,
    productId: 'multiplo',
    terminal: false,
    plan: { ...plan('legacy-envelope'), originalPlanMarker: { keep: true } },
    state: {
      phase: 'practice',
      activityIndex: 1,
      roundIndex: 0,
      attempts: [{ id: 'legacy-attempt', result: 'incorrect' }],
      resolvedQuestionIndexes: [],
      originalProgress: { completed: 1, pending: ['activity-1'] }
    },
    originalSnapshot: { source: 'legacy', revision: 7 },
    vendorEnvelope: { preserve: ['attempts', 'progress'] }
  };
  const backing = storage({ multiplo_checkpoint_v1_guest_multiplo: JSON.stringify(checkpoint) });
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover();
  assert.equal(first.status, 'recovered');
  assert.equal(first.migrated, true);
  const rewritten = JSON.parse(backing.values.get('multiplo_checkpoint_v1_guest_multiplo'));
  assert.equal(rewritten.version, 2);
  assert.deepEqual(rewritten.originalSnapshot, checkpoint.originalSnapshot);
  assert.deepEqual(rewritten.vendorEnvelope, checkpoint.vendorEnvelope);
  assert.deepEqual(rewritten.plan.originalPlanMarker, checkpoint.plan.originalPlanMarker);
  assert.deepEqual(rewritten.state.originalProgress, checkpoint.state.originalProgress);
  assert.deepEqual(rewritten.state.attempts, checkpoint.state.attempts);

  const second = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover();
  assert.equal(second.status, 'recovered');
  assert.deepEqual(second.session.state.attempts, checkpoint.state.attempts);
  assert.deepEqual(JSON.parse(backing.values.get('multiplo_checkpoint_v1_guest_multiplo')), rewritten);
});

test('A01 snapshot con versión no soportada queda intacto y fuera de recuperación activa', () => {
  const unsupported = {
    version: 99,
    sessionId: 'unsupported-version',
    cycleId: 'unsupported-version',
    namespace: 'guest',
    profileId: null,
    productId: 'multiplo',
    terminal: false,
    plan: plan('unsupported-version'),
    state: { phase: 'practice', activityIndex: 1, roundIndex: 0, attempts: [], resolvedQuestionIndexes: [] },
    unknownEnvelope: { preserve: true }
  };
  const original = JSON.stringify(unsupported);
  const values = new Map([['multiplo_checkpoint_v1_guest_multiplo', original]]);
  let writes = 0;
  const backing = {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { writes += 1; values.set(key, String(value)); },
    removeItem: (key) => values.delete(key)
  };

  assert.throws(() => migrateSessionCheckpoint(unsupported), (cause) => cause.code === 'incompatible-version');
  const recovered = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover();
  assert.equal(recovered.status, 'invalid');
  assert.equal(recovered.error.code, 'incompatible-version');
  assert.equal(writes, 0);
  assert.equal(values.get('multiplo_checkpoint_v1_guest_multiplo'), original);
  assert.equal(JSON.parse(values.get('multiplo_checkpoint_v1_guest_multiplo')).version, 99);
});

test('A01 confirmación repetida tras recarga no duplica intento y conserva procedencia', () => {
  const backing = storage();
  const recovery = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  recovery.start(plan('idempotent'));
  const incorrect = { attempts: [{ key: 'attempt-1', result: 'incorrect', first: true }], feedback: 'corrige', continuable: true };
  assert.equal(recovery.confirmInteraction({ activityId: 'activity-1', kind: 'attempt', key: 'attempt-1', state: incorrect }).accepted, true);
  const reloaded = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  assert.equal(reloaded.recover().status, 'recovered');
  assert.equal(reloaded.confirmInteraction({ activityId: 'activity-1', kind: 'attempt', key: 'attempt-1', state: incorrect }).duplicate, true);
  assert.equal(reloaded.confirmInteraction({ activityId: 'activity-1', kind: 'attempt', key: 'attempt-2', state: { attempts: [...incorrect.attempts, { key: 'attempt-2', result: 'correct', first: false }] } }).accepted, true);
  assert.deepEqual(reloaded.current.state.activityStates['activity-1'].attempts.map((item) => item.key), ['attempt-1', 'attempt-2']);
});

test('A01 checkpoint manipulado con confirmaciones no textuales se degrada sin romper la recuperación', () => {
  const backing = storage();
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  first.start(plan('invalid-confirmations'));
  const checkpoint = first.snapshot();
  checkpoint.state.confirmedInteractions = ['valid-key', { malformed: true }];
  backing.values.set('multiplo_checkpoint_v1_guest_multiplo', JSON.stringify(checkpoint));

  const recovered = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover();
  assert.equal(recovered.status, 'invalid');
  assert.equal(recovered.error.message, 'confirmedInteractions inválido.');
});

test('A01 migración v1 añade compatibilidad después del cierre y conserva activityIndex 3', () => {
  const legacy = { version: 1, sessionId: 'legacy-order', cycleId: 'legacy-order', namespace: 'guest', profileId: null, productId: 'multiplo', terminal: false, plan: plan('legacy-order'), state: { phase: 'closing', activityIndex: 3, roundIndex: 0, attempts: [], resolvedQuestionIndexes: [] } };
  const migrated = migrateSessionCheckpoint(legacy);
  assert.equal(migrated.plan.activities[3].phase, 'closing');
  assert.equal(migrated.plan.activities[4].family, 'compatibilidad');
  assert.equal(migrated.state.activityIndex, 3);
});

test('A01 rechaza estado parcial de agrupación inválido sin fabricar resolución', () => {
  const backing = storage();
  const adventure = generateAdventurePlan({ seed: 'invalid-recovery', sessionId: 'invalid-recovery', table: 3, counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true });
  const activity = adventure.activities.find((item) => item.family === 'agrupaciones');
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  first.start(adventure);
  first.confirmInteraction({ activityId: activity.id, state: { variant: activity.payload.variant, orientation: 'rows', groups: [999], status: 'correct', accepted: true } });
  const recovered = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover();
  const state = recovered.session.state.activityStates[activity.id];
  assert.equal(state.recoveryInvalid, true);
  assert.equal(state.continuable, false);
  assert.equal(state.accepted, false);
  assert.notEqual(state.status, 'correct');
});

test('A01 operaciones sin clave explícita no deduplican estados mutables', () => {
  const backing = storage();
  const recovery = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  recovery.start(plan('monotonic-operations'));
  assert.equal(recovery.confirmInteraction({ activityId: 'activity-1', kind: 'partial', state: { groups: [1, 0, 0] } }).accepted, true);
  const reloaded = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  assert.equal(reloaded.recover().status, 'recovered');
  assert.equal(reloaded.confirmInteraction({ activityId: 'activity-1', kind: 'partial', state: { groups: [0, 1, 0] } }).accepted, true);
  assert.deepEqual(reloaded.current.state.activityStates['activity-1'].groups, [0, 1, 0]);
  assert.equal(reloaded.current.state.confirmedInteractions.length, 2);
  assert.equal(reloaded.current.state.operationSequence, 2);
});

test('A01 rehidratación conserva pendiente sin fabricar acierto y respeta opciones dirigidas', () => {
  const adventure = generateAdventurePlan({ seed: 'pending-recovery', sessionId: 'pending-recovery', table: 3, counts: { warming: 1, practice: 6, closing: 1 }, includeB07: true, includeB10: true, includeRepeatedSums: true });
  const sum = adventure.activities.find((item) => item.family === 'sumas-repetidas' && item.payload.variant === 'construir');
  const representation = adventure.activities.find((item) => item.family === 'multiplicacion' && item.payload.version === 'b07.multiplication-representation.v1');
  assert.ok(sum); assert.ok(representation);
  const backing = storage();
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  first.start(adventure);
  first.confirmInteraction({ activityId: sum.id, state: { variant: 'construir', terms: [sum.payload.options[0]], status: 'pending', accepted: false, continuable: true } });
  first.confirmInteraction({ activityId: representation.id, state: { selected: 'valid', status: 'correct', accepted: true, continuable: true } });
  const recovered = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().session.state.activityStates;
  assert.equal(recovered[sum.id].status, 'pending');
  assert.equal(recovered[sum.id].accepted, false);
  assert.equal(recovered[sum.id].recoveryInvalid, undefined);
  assert.equal(recovered[representation.id].status, 'correct');

  const atLimit = Array.from({ length: sum.payload.groups }, () => sum.payload.options[0]);
  first.confirmInteraction({ activityId: sum.id, key: 'terms-at-limit', state: { variant: 'construir', terms: atLimit, status: 'pending', accepted: false, continuable: true } });
  assert.equal(createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().session.state.activityStates[sum.id].recoveryInvalid, undefined);
  first.confirmInteraction({ activityId: sum.id, key: 'terms-over-limit', state: { variant: 'construir', terms: [...atLimit, sum.payload.options[0]], status: 'pending', accepted: false, continuable: true } });
  assert.equal(createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().session.state.activityStates[sum.id].recoveryInvalid, true);
});

test('A01 recuperación de memoria exige pares y tarjetas coherentes', () => {
  const adventure = generateAdventurePlan({ seed: 'memory-recovery', sessionId: 'memory-recovery', table: 3, counts: { warming: 1, practice: 6, closing: 1 }, includeMemory: true });
  const activity = adventure.activities.find((item) => item.family === 'memoria-asociacion');
  assert.ok(activity);
  const backing = storage();
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  first.start(adventure);
  const pair = activity.payload.pairs[0];
  const cards = Object.fromEntries(activity.payload.cards.map((card) => [card.id, pair.cards.some((item) => item.id === card.id) ? 'resolved' : 'hidden']));
  first.confirmInteraction({ activityId: activity.id, state: { cards, selected: [], resolvedPairIds: [pair.pairId], status: 'pending', accepted: false, continuable: true } });
  const state = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().session.state.activityStates[activity.id];
  assert.equal(state.recoveryInvalid, undefined);
  assert.deepEqual(state.resolvedPairIds, [pair.pairId]);
});

test('A01 confirmación que supera 16 KiB queda en memoria y no reemplaza el checkpoint persistido', () => {
  const backing = storage();
  const warnings = [];
  const recovery = createSessionOrchestrator({ storage: backing, namespace: 'guest', onWarning: (message) => warnings.push(message) });
  recovery.start(plan('size-limit'));
  const persisted = recovery.snapshot();
  const result = recovery.confirmInteraction({ activityId: 'activity-1', state: { payload: 'x'.repeat(17000), continuable: true } });
  assert.equal(result.memoryOnly, true);
  assert.equal(recovery.isMemoryOnly(), true);
  assert.ok(warnings.some((message) => /límite local/.test(message)));
  const stored = JSON.parse(backing.values.get('multiplo_checkpoint_v1_guest_multiplo'));
  assert.deepEqual(stored.state.activityStates, persisted.state.activityStates);
  assert.equal(recovery.current.state.activityStates['activity-1'].payload.length, 17000);
});

test('A01 aislamiento positivo: dos perfiles y regreso a invitado recuperan solo su namespace', () => {
  const backing = storage();
  const guest = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  const firstProfile = createSessionOrchestrator({ storage: backing, namespace: profile });
  const secondProfileId = '22222222-2222-4222-8222-222222222222';
  const secondProfile = createSessionOrchestrator({ storage: backing, namespace: secondProfileId });
  guest.start(plan('guest-isolated'));
  guest.confirmInteraction({ activityId: 'activity-1', state: { groups: [1, 0, 0], continuable: true } });
  firstProfile.start(plan('profile-one'));
  firstProfile.confirmInteraction({ activityId: 'activity-1', state: { groups: [2, 0, 0], continuable: true } });
  secondProfile.start(plan('profile-two'));
  secondProfile.confirmInteraction({ activityId: 'activity-1', state: { groups: [3, 0, 0], continuable: true } });
  assert.deepEqual(createSessionOrchestrator({ storage: backing, namespace: profile }).recover().session.state.activityStates['activity-1'].groups, [2, 0, 0]);
  assert.deepEqual(createSessionOrchestrator({ storage: backing, namespace: secondProfileId }).recover().session.state.activityStates['activity-1'].groups, [3, 0, 0]);
  assert.deepEqual(createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().session.state.activityStates['activity-1'].groups, [1, 0, 0]);
});

test('A01 interacciones confirmadas quedan acotadas a la actividad activa', () => {
  const backing = storage();
  const recovery = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  recovery.start(plan('bounded-interactions'));
  recovery.confirmInteraction({ activityId: 'activity-1', key: 'first', state: { groups: [1, 0, 0] } });
  recovery.transition('practice', { activityIndex: 2 });
  recovery.confirmInteraction({ activityId: 'activity-2', key: 'second', state: { groups: [0, 1, 0] } });
  assert.deepEqual(recovery.current.state.confirmedInteractions, ['bounded-interactions:activity-2:interaction:second']);
});

test('A01 transición demasiado grande conserva la sesión en memoria', () => {
  const backing = storage();
  const warnings = [];
  const recovery = createSessionOrchestrator({ storage: backing, namespace: 'guest', onWarning: (message) => warnings.push(message) });
  recovery.start(plan('transition-size-limit'));
  const persisted = recovery.snapshot();
  assert.doesNotThrow(() => recovery.transition('practice', { payload: 'x'.repeat(17000) }));
  assert.equal(recovery.isMemoryOnly(), true);
  assert.ok(warnings.some((message) => /límite local/.test(message)));
  const storedState = JSON.parse(backing.values.get('multiplo_checkpoint_v1_guest_multiplo')).state;
  const { activeSeconds: _storedSeconds, ...storedWithoutClock } = storedState;
  const { activeSeconds: _persistedSeconds, ...persistedWithoutClock } = persisted.state;
  assert.deepEqual(storedWithoutClock, persistedWithoutClock);
  assert.equal(recovery.current.state.payload.length, 17000);
});

test('A01 recuperación de agrupación valida payload y deriva accepted del status', () => {
  const adventure = generateAdventurePlan({ seed: 'grouping-validation', sessionId: 'grouping-validation', table: 3, counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true });
  const activity = adventure.activities.find((item) => item.family === 'agrupaciones');
  const backing = storage();
  const recovery = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  recovery.start(adventure);
  recovery.confirmInteraction({ activityId: activity.id, state: {
    a: activity.payload.a, b: activity.payload.b, variant: activity.payload.variant, orientation: 'rows',
    groups: activity.payload.initialGroups.slice(), initialGroups: activity.payload.initialGroups.slice(),
    totalFixed: activity.payload.variant === 'redistribuir' ? activity.payload.product : null, selectedGroup: 0,
    status: 'pending', accepted: true, continuable: true
  } });
  const recovered = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover().session.state.activityStates[activity.id];
  assert.equal(recovered.recoveryInvalid, undefined);
  assert.equal(recovered.accepted, false);
  assert.equal(recovered.status, 'pending');
});

test('Una ronda nueva vuelve a persistir tras alcanzar el límite de la ronda anterior', () => {
  const backing = storage();
  const recovery = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  recovery.start(plan('large-round'));
  assert.equal(recovery.confirmInteraction({ activityId:'activity-1', state:{ payload:'x'.repeat(17000) } }).memoryOnly,true);
  recovery.explicitExit();
  recovery.start(plan('next-round'));
  assert.equal(recovery.isMemoryOnly(),false);
  recovery.confirmInteraction({ activityId:'activity-1', state:{ groups:[2,0,0], continuable:true } });
  const resumed = createSessionOrchestrator({ storage:backing, namespace:'guest' }).recover();
  assert.equal(resumed.session.sessionId,'next-round');
  assert.deepEqual(resumed.session.state.activityStates['activity-1'].groups,[2,0,0]);
});
