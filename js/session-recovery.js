/** Recuperación local de sesiones de práctica (#17). No usa red ni servicios externos. */
import { createCheckpointStore, MAX_JSON_BYTES, PROGRESS_PRODUCT_ID } from './progress-sync.js';
import { isCanonicalProfileId } from './auth-context.js';

export const SESSION_CHECKPOINT_VERSION = 1;
export const SESSION_PHASES = Object.freeze(['warming', 'practice', 'reinforcement', 'closing']);
export const SESSION_STATE_MAX_BYTES = MAX_JSON_BYTES;

const record = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const clone = (value) => structuredClone(value);
const bytes = (value) => new TextEncoder().encode(JSON.stringify(value)).byteLength;
const id = (prefix = 'session') => globalThis.crypto?.randomUUID?.() || `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
const error = (message, code = 'invalid-checkpoint') => Object.assign(new TypeError(message), { code });

export function validateSessionPlan(plan) {
  if (!record(plan) || typeof plan.sessionId !== 'string' || !plan.sessionId || typeof plan.seed !== 'string' || !plan.seed || !Number.isInteger(plan.table) || plan.table < 1 || plan.table > 10 || !Array.isArray(plan.activities) || plan.activities.length !== 4) throw error('Plan de sesión inválido.');
  if (plan.version !== SESSION_CHECKPOINT_VERSION) throw error('Versión de plan incompatible.', 'incompatible-version');
  if (plan.phases && JSON.stringify(plan.phases) !== JSON.stringify(SESSION_PHASES)) throw error('Fases de sesión inválidas.');
  return plan;
}

export function validateSessionState(state) {
  if (!record(state) || !SESSION_PHASES.includes(state.phase) || !Number.isInteger(state.activityIndex) || state.activityIndex < 0 || state.activityIndex > 4 || !Number.isInteger(state.roundIndex) || state.roundIndex < 0 || !Array.isArray(state.attempts) || !Array.isArray(state.resolvedQuestionIndexes)) throw error('Estado de sesión inválido.');
  if (bytes(state) > SESSION_STATE_MAX_BYTES) throw error('state supera el límite de 16384 bytes.', 'state-too-large');
  return state;
}

export function validateSessionCheckpoint(checkpoint) {
  if (!record(checkpoint) || checkpoint.version !== SESSION_CHECKPOINT_VERSION || typeof checkpoint.sessionId !== 'string' || !checkpoint.sessionId || typeof checkpoint.namespace !== 'string' || !record(checkpoint.state) || !record(checkpoint.plan)) throw error('Checkpoint inválido.');
  if (checkpoint.namespace !== 'guest' && !isCanonicalProfileId(checkpoint.namespace)) throw error('Namespace de checkpoint inválido.');
  if (checkpoint.namespace === 'guest' && checkpoint.profileId !== null) throw error('El invitado no puede tener profileId.');
  if (checkpoint.namespace !== 'guest' && !isCanonicalProfileId(checkpoint.profileId)) throw error('profileId inválido.');
  if (checkpoint.cycleId !== undefined && checkpoint.cycleId !== checkpoint.sessionId) throw error('cycleId fuera de la sesión.');
  if (checkpoint.productId !== undefined && checkpoint.productId !== PROGRESS_PRODUCT_ID) throw error('Producto de checkpoint inválido.');
  if (checkpoint.terminal !== undefined && typeof checkpoint.terminal !== 'boolean') throw error('terminal inválido.');
  validateSessionPlan(checkpoint.plan);
  if (checkpoint.plan.sessionId !== checkpoint.sessionId) throw error('Plan fuera de la sesión.');
  validateSessionState(checkpoint.state);
  if (checkpoint.terminal === true) throw error('Checkpoint terminal.', 'terminal');
  return checkpoint;
}

function defaultState() {
  return { phase: 'warming', activityIndex: 0, roundIndex: 0, currentActivity: 0, seed: null, attempts: [], firstAttempt: [], hints: [], audio: { enabled: true }, review: [], activeSeconds: 0, resolvedQuestionIndexes: [], evidence: [], pendingOperations: [], idempotency: {}, events: {}, consecutiveErrors: 0 };
}

export function createMonotonicClock({ monotonicNow = () => globalThis.performance?.now?.() ?? Date.now(), isVisible = () => globalThis.document?.visibilityState !== 'hidden' } = {}) {
  let started = null;
  let total = 0;
  return Object.freeze({
    start() { if (started === null && isVisible()) started = monotonicNow(); },
    pause() { if (started !== null) { total += Math.max(0, monotonicNow() - started) / 1000; started = null; } return total; },
    resume() { this.start(); },
    seconds() { return total + (started === null ? 0 : Math.max(0, monotonicNow() - started) / 1000); },
    reset() { started = null; total = 0; }
  });
}

export function createSessionOrchestrator({ storage = globalThis.localStorage, namespace = 'guest', productId = PROGRESS_PRODUCT_ID, nowUtc = () => new Date(), monotonicNow, isVisible, uuid = id, onWarning = () => {}, onRecover = () => {}, onInterrupt = () => {}, checkpointStore } = {}) {
  const store = checkpointStore || createCheckpointStore({ storage, namespace, productId });
  const clock = createMonotonicClock({ monotonicNow, isVisible });
  let current = null;
  let memoryOnly = false;
  const warn = (message) => { memoryOnly = true; onWarning(message); };
  const makeCheckpoint = (source = current, terminal = false) => ({ version: SESSION_CHECKPOINT_VERSION, sessionId: source.sessionId, cycleId: source.sessionId, namespace, profileId: namespace === 'guest' ? null : namespace, productId, terminal, updatedAtUtc: nowUtc().toISOString(), plan: clone(source.plan), state: { ...clone(source.state), activeSeconds: clock.seconds() } });
  function persist(source = current, terminal = false) { if (!source) return false; const checkpoint = makeCheckpoint(source, terminal); try { const ok = memoryOnly ? false : store.write(checkpoint); if (!ok) warn('No se pudo guardar la sesión; continúa en memoria.'); return ok; } catch (cause) { warn('El almacenamiento de la sesión no está disponible; continúa en memoria.'); return false; } }
  function commit(next) { const saved = persist(next); current = next; return saved; }
  function start(planInput = {}) { const plan = validateSessionPlan({ version: SESSION_CHECKPOINT_VERSION, sessionId: planInput.sessionId || uuid('session'), seed: String(planInput.seed || uuid('seed')), table: Number(planInput.table || 1), activities: clone(planInput.activities || []), phases: SESSION_PHASES }); current = { sessionId: plan.sessionId, plan, state: { ...defaultState(), seed: plan.seed } }; clock.reset(); clock.start(); persist(); return clone(current); }
  function transition(phase, patch = {}) { if (!current || !SESSION_PHASES.includes(phase)) throw error('Transición de sesión inválida.'); const next = { ...current, state: { ...clone(current.state), ...clone(patch), phase } }; validateSessionState(next.state); commit(next); return clone(current); }
  function snapshot() { return current ? clone(makeCheckpoint()) : null; }
  function recover() { let candidate; try { const status = store.readStatus?.(); candidate = status ? status.value : store.read(); if (status?.error) throw error('El checkpoint contiene JSON corrupto.', 'corrupt'); if (!candidate) return { status: 'none', session: null }; validateSessionCheckpoint(candidate); if (candidate.namespace !== namespace || candidate.productId !== productId || candidate.profileId !== (namespace === 'guest' ? null : namespace)) throw error('Checkpoint fuera de contexto.', 'context'); if (candidate.terminal === true) return { status: 'none', session: null }; current = { sessionId: candidate.sessionId, plan: clone(candidate.plan), state: clone(candidate.state) }; clock.reset(); clock.start(); onRecover(clone(current)); return { status: 'recovered', session: clone(current) }; } catch (cause) { if (cause?.code === 'terminal') return { status: 'none', session: null }; if (candidate || cause?.code === 'corrupt') onWarning('La sesión guardada no se puede recuperar. Puedes comenzar una nueva.'); return { status: candidate || cause?.code === 'corrupt' ? 'invalid' : 'none', session: null, error: cause }; } }
  function explicitExit() { if (!current) return false; const completed = Boolean(current.state.events?.close); clock.pause(); try { store.write(makeCheckpoint(current, true)); } catch (_) {} store.clear(); current.state.events = { ...current.state.events, exit: `${current.sessionId}:${current.state.roundIndex}` }; if (!completed) onInterrupt(clone(current)); current = null; return true; }
  function complete() { if (!current || current.state.events?.close) return false; clock.pause(); current.state.phase = 'closing'; current.state.events = { ...current.state.events, close: `${current.sessionId}:${current.state.roundIndex}` }; persist(); return true; }
  function handleVisibility(visible) { if (visible) clock.resume(); else { clock.pause(); persist(); } }
  return Object.freeze({ start, transition, snapshot, recover, explicitExit, complete, handleVisibility, persist, clock, get current() { return current ? clone(current) : null; }, isMemoryOnly: () => memoryOnly });
}

export const createSessionRecoveryOrchestrator = createSessionOrchestrator;
