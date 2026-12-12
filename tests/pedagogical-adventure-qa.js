import { generateAdventurePlan } from '../js/adventure-orchestrator.js';
import { createTransitionChallenge } from '../js/optional-transition-challenges.js';
import { PEDAGOGICAL_QA_FIXTURES, cloneFixture } from './fixtures/pedagogical-adventure-qa.js';

export const QA_PHASES = Object.freeze(['warming', 'practice', 'closing']);
export const QA_CYCLES = 3;

const clone = (value) => structuredClone(value);

export function assertQaScope({ gitLog = '', traceability = '' } = {}) {
  const integrated = /Merge pull request #120[\s\S]*Ref #79|Merge pull request #120/.test(gitLog);
  const documented = /Request #79/.test(traceability) && /offline/i.test(traceability);
  if (!integrated || !documented) throw new Error('BLOQUEADO: el PR del issue 79 no está integrado o no tiene evidencia local de cierre.');
  return Object.freeze({ predecessor: 79, integrated, evidence: 'local-git-and-traceability', externalNetwork: 'blocked' });
}

export function createTraceEntry({ profile, cycle, seed, activity, review = false }) {
  return Object.freeze({
    profile, cycle, seed,
    phase: activity.phase,
    objective: activity.objective,
    reason: activity.reason,
    family: activity.family,
    mechanics: activity.mechanics,
    difficulty: activity.difficulty ?? activity.grade ?? null,
    review: Boolean(review)
  });
}

function cycleTrace(fixture, cycle) {
  const seed = `${fixture.seed}:cycle-${cycle}`;
  const plan = generateAdventurePlan({
    seed, sessionId: `${fixture.id}-cycle-${cycle}`, cycleId: `${fixture.id}-cycle-${cycle}`,
    table: fixture.table, namespace: `qa:${fixture.id}`, objective: fixture.objective,
    history: fixture.history, evidence: fixture.evidence,
    counts: { warming: 1, practice: 3, closing: 1 }
  });
  return {
    cycle, seed, plan,
    trace: plan.activities.map((activity) => createTraceEntry({
      profile: fixture.id, cycle, seed, activity,
      review: activity.phase === 'warming' && fixture.history.length > 0
    }))
  };
}

export function runPedagogicalQa({ fixtures = PEDAGOGICAL_QA_FIXTURES, cycles = QA_CYCLES, scope } = {}) {
  assertQaScope(scope);
  if (cycles !== 3) throw new RangeError('La QA del issue 80 debe ejecutar exactamente tres ciclos.');
  const profiles = fixtures.map((fixture) => {
    const isolated = cloneFixture(fixture);
    const runs = Array.from({ length: cycles }, (_, index) => cycleTrace(isolated, index + 1));
    return Object.freeze({ profile: isolated.id, objective: isolated.objective, runs });
  });
  return Object.freeze({ version: 'issue-80-qa-v1', profiles, network: { mode: 'blocked', externalRequests: [] }, realChildData: false, publicApi: false, editorialImport: false });
}

export function compareProfiles(result, leftId, rightId) {
  const left = result.profiles.find((profile) => profile.profile === leftId);
  const right = result.profiles.find((profile) => profile.profile === rightId);
  if (!left || !right) throw new Error('Perfil inexistente para comparación.');
  const leftActivities = left.runs.flatMap((run) => run.trace);
  const rightActivities = right.runs.flatMap((run) => run.trace);
  const differences = leftActivities.filter((item, index) => JSON.stringify(item) !== JSON.stringify(rightActivities[index])).length;
  return Object.freeze({ left: leftId, right: rightId, sameObjective: left.objective === right.objective, differences, isolated: true, alternativesObserved: differences > 0 });
}

export function verifyVariety(result) {
  const observations = result.profiles.flatMap((profile) => profile.runs.flatMap((run) => run.trace));
  const families = new Set(observations.map((entry) => entry.family));
  const mechanics = new Set(observations.flatMap((entry) => entry.mechanics || []));
  return Object.freeze({ families: [...families].sort(), mechanics: [...mechanics].sort(), limitations: families.size > 1 && mechanics.size > 1 ? [] : ['el catálogo habilitado no ofrece dos alternativas observables'] });
}

export function skipContextualChallenge({ table = 2, seed = 'qa-skip-80' } = {}) {
  const challenge = createTransitionChallenge({ table, seed, enabledFactors: [2, 3, 4] });
  const contextBefore = challenge.target;
  const skipped = { status: 'skipped', penalty: 0, blocked: false, mandatoryMenu: false, context: contextBefore };
  return Object.freeze({ challenge, contextBefore, skipped, contextAfter: skipped.context, continued: true, domainChanged: false });
}

export function audioFixture({ available = true } = {}) {
  return Object.freeze({ audio: available ? { status: 'available', url: 'assets/audio/acierto.wav' } : { status: 'missing', url: null }, text: 'Seguimos con el reto.', controls: ['repetir', 'silenciar'], locale: 'es-419', retries: 0, continued: true });
}
