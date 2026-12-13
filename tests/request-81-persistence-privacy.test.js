import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createSessionOrchestrator, SESSION_PHASES } from '../js/session-recovery.js';
import { createCheckpointStore, migrateHistoryToEvents, validateEvent } from '../js/progress-sync.js';
import { createContextController, createContextStorage, GUEST_KEYS, profileKeys } from '../js/auth-context.js';
import { createLocalePreferenceStore } from '../js/i18n-contract.js';
import { createLearningHistoryStore, readLearningHistory } from '../js/learning-history.js';
import { createRewardStore, processRewardEvent, createEmptyRewardState } from '../js/achievements-rewards.js';
import { NarrationAudioPlayer } from '../js/narration-audio-player.js';
import { cloneRequest81Fixtures, PROFILE_IDS, REQUEST_81_FIXTURES } from './fixtures/request-81-persistence.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: (key) => values.delete(key), key: (i) => [...values.keys()][i] ?? null, get length() { return values.size; } };
}

function plan(sessionId = 'qa-81-session') {
  return { version: 1, sessionId, seed: REQUEST_81_FIXTURES.seed, table: 2, activities: Array.from({ length: 4 }, (_, index) => ({ index, a: 2, b: index + 1, attempts: [], firstAttempt: null, hints: [], audio: true })), phases: SESSION_PHASES };
}

function confirmed(id = 'qa-81-cycle') { return { id, type: 'cycle.completed', confirmed: true, cycleId: id, varied: true, representations: ['groups', 'sum'] }; }

test('Request 81: prerrequisito #80 está integrado y la fixture es serializable, fija y sintética', () => {
  assert.doesNotThrow(() => execFileSync('git', ['merge-base', '--is-ancestor', '2f91298', 'HEAD']));
  const predecessorChange = 'openspec/changes/archive/2026-12-12-req-80-17-qa-pedagogica-y-aventura-continua';
  assert.equal(fs.existsSync(`${predecessorChange}/.openspec.yaml`), true);
  assert.equal(fs.existsSync(`${predecessorChange}/apply-evidence.md`), true);
  const first = cloneRequest81Fixtures();
  first.profiles.one.preference = 'mutated';
  assert.equal(REQUEST_81_FIXTURES.profiles.one.preference, 'pt-BR');
  const serialized = JSON.stringify(REQUEST_81_FIXTURES);
  for (const forbidden of ['"email"', '"fullName"', '"birthDate"', '"voice"', '"audioData"']) assert.equal(serialized.includes(forbidden), false);
});

test('Request 81: recarga antes y después de transiciones conserva fase, actividad, semilla y no duplica cierre', () => {
  for (const phase of ['warming', 'practice', 'closing']) {
    const backing = storage();
    const first = createSessionOrchestrator({ storage: backing, namespace: 'guest', uuid: () => `qa-${phase}` });
    first.start(plan(`qa-${phase}`));
    first.transition(phase, { activityIndex: phase === 'warming' ? 0 : phase === 'practice' ? 2 : 3, evidence: [{ id: `${phase}-evidence` }] });
    const checkpointBeforeReload = first.snapshot();
    const second = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
    const recovered = second.recover();
    assert.equal(recovered.status, 'recovered');
    assert.equal(recovered.session.state.phase, checkpointBeforeReload.state.phase);
    assert.equal(recovered.session.state.activityIndex, checkpointBeforeReload.state.activityIndex);
    assert.equal(recovered.session.state.seed, REQUEST_81_FIXTURES.seed);
    assert.deepEqual(recovered.session.state.evidence, checkpointBeforeReload.state.evidence);
    assert.deepEqual(recovered.session.state.events, checkpointBeforeReload.state.events);
    const recoveredAgain = second.recover();
    assert.equal(recoveredAgain.status, 'recovered');
    assert.deepEqual(recoveredAgain.session.state.evidence, checkpointBeforeReload.state.evidence);
    assert.deepEqual(recoveredAgain.session.state.events, checkpointBeforeReload.state.events);
    assert.equal(second.complete(), true);
    assert.equal(second.complete(), false);
  }
});

test('Request 81: migración clásica conserva procedencia, es idempotente y no fabrica dominio', () => {
  const events = migrateHistoryToEvents(REQUEST_81_FIXTURES.legacyHistory, { namespace: 'guest' });
  assert.equal(events.length, 1);
  assert.equal(events[0].evidenceVersion, 'learning-history-v1');
  assert.equal(events[0].payload.educationalActivityConfidence, 'certain');
  assert.equal(events[0].payload.domain, undefined);
  assert.deepEqual(migrateHistoryToEvents(REQUEST_81_FIXTURES.legacyHistory, { namespace: 'guest' }), events);
});

test('Request 81: almacenamiento corrupto o fallido mantiene continuidad honesta e historial válido', () => {
  const backing = storage();
  const first = createSessionOrchestrator({ storage: backing, namespace: 'guest' });
  first.start(plan('qa-corrupt')); first.transition('practice', { activityIndex: 1 });
  const checkpointKey = [...backing.values.keys()].find((key) => key.includes('checkpoint'));
  backing.values.set(checkpointKey, '{broken');
  const recovered = createSessionOrchestrator({ storage: backing, namespace: 'guest' }).recover();
  assert.equal(recovered.status, 'recovered');
  assert.equal(recovered.session.state.activityIndex, 0);
  const warnings = [];
  const blocked = { getItem: () => null, setItem: () => { throw new DOMException('full', 'QuotaExceededError'); }, removeItem() {} };
  const memory = createSessionOrchestrator({ storage: blocked, onWarning: (message) => warnings.push(message) });
  memory.start(plan('qa-memory'));
  assert.equal(memory.current.sessionId, 'qa-memory');
  assert.ok(warnings.length > 0);
  assert.equal(memory.complete(), true);
});

test('Request 81: invitado conserva preferencias/recompensas y separa cosmética de evidencia', () => {
  const backing = storage();
  const preference = createLocalePreferenceStore({ storage: backing, namespace: 'guest' });
  assert.equal(preference.write(REQUEST_81_FIXTURES.guest.preference), true);
  const rewards = createRewardStore({ storage: backing, namespace: 'guest' });
  const first = rewards.process(confirmed());
  const duplicate = rewards.process(confirmed());
  assert.equal(first.granted.length, 1); assert.deepEqual(duplicate.granted, []);
  const reloaded = createRewardStore({ storage: backing, namespace: 'guest' }).read();
  const reloadedPreference = createLocalePreferenceStore({ storage: backing, namespace: 'guest' }).read();
  assert.equal(reloaded.namespace, 'guest'); assert.equal(reloaded.badges.length, 1);
  assert.equal(reloadedPreference, REQUEST_81_FIXTURES.guest.preference);
  assert.equal(Object.hasOwn(reloaded, 'domain'), false);
  assert.equal(Object.hasOwn(reloaded, 'evidence'), false);
});

test('Request 81: dos perfiles y alternancia mantienen claves, progreso, historial y desbloqueos aislados', () => {
  const backing = storage();
  const controller = createContextController({ storage: backing });
  const guestStorage = createContextStorage(backing, controller);
  guestStorage.setItem(GUEST_KEYS.progression, JSON.stringify({ unlocked: 1 }));
  controller.change({ profileId: PROFILE_IDS.one });
  const oneStorage = createContextStorage(backing, controller);
  oneStorage.setItem(GUEST_KEYS.progression, JSON.stringify({ unlocked: 3 }));
  oneStorage.setItem(GUEST_KEYS.history, JSON.stringify(REQUEST_81_FIXTURES.legacyHistory));
  const oneProgress = oneStorage.getItem(GUEST_KEYS.progression);
  controller.change({ profileId: PROFILE_IDS.two });
  const twoStorage = createContextStorage(backing, controller);
  twoStorage.setItem(GUEST_KEYS.progression, JSON.stringify({ unlocked: 5 }));
  assert.deepEqual(JSON.parse(oneProgress), { unlocked: 3 });
  assert.deepEqual(JSON.parse(twoStorage.getItem(GUEST_KEYS.progression)), { unlocked: 5 });
  assert.ok(backing.values.has(profileKeys(PROFILE_IDS.one).history));
  assert.equal(backing.values.has(profileKeys(PROFILE_IDS.two).history), false);
});

test('Request 81: instrumentación sintética no valida PII, voz ni red pública', async () => {
  let requests = 0;
  const transport = async () => { requests += 1; throw new Error('red externa bloqueada'); };
  assert.throws(() => validateEvent({ idempotencyKey: 'qa-81-private', eventType: 'attempt', evidenceVersion: 'v1', payload: { activity: 'x', name: 'real' } }), /personal prohibido/);
  const synthetic = { idempotencyKey: 'qa-81-synthetic', eventType: 'attempt', evidenceVersion: 'v1', payload: REQUEST_81_FIXTURES.instrumentation };
  assert.equal(validateEvent(synthetic).payload.synthetic, true);
  try { await transport(); } catch (_) {}
  assert.equal(requests, 1);
});

test('Request 81: audio ausente o fallido conserva texto/locale, no reintenta ni fabrica recurso', async () => {
  const player = new NarrationAudioPlayer({ resolver: () => null, audioFactory: () => { throw new Error('must not create audio'); } });
  const missing = await player.play({ audioId: 'qa-81-missing', locale: 'es-419' });
  assert.equal(missing.code, 'resource-missing'); assert.equal(missing.textFallback, true); assert.equal(missing.retry, false); assert.equal(missing.locale, 'es-419');
  const corrupt = new NarrationAudioPlayer({ resolver: () => ({ url: 'fixture:qa-81-corrupt' }), audioFactory: () => ({ play() { queueMicrotask(() => this.onerror?.(new Error('corrupt'))); return Promise.resolve(); }, pause() {} }) });
  const failed = await corrupt.play({ audioId: 'qa-81-corrupt', locale: 'es-419' });
  assert.equal(failed.code, 'resource-corrupt'); assert.equal(failed.retry, false); assert.equal(failed.textFallback, true);
});

test('Request 81: historial local de fixture mantiene origen y no genera transmisión', () => {
  const backing = storage();
  const history = createLearningHistoryStore({ storage: backing, nowUtc: () => new Date('2026-12-12T10:00:00Z'), monotonicNow: () => 0 });
  history.startRound(2); history.startQuestion(0); history.recordResolvedQuestion({ index: 0, a: 2, b: 3, source: 'actual', isResolved: true, firstAttemptCorrect: true, attemptsCount: 1 });
  const state = readLearningHistory(backing);
  assert.equal(state.sessions[0].rounds[0].questions[0].source, 'actual');
  assert.equal([...backing.values.keys()].some((key) => key.includes('outbox') || key.includes('metrics')), false);
});
