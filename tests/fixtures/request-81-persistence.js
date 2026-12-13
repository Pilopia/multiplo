export const PROFILE_IDS = Object.freeze({
  one: '11111111-1111-4111-8111-111111111111',
  two: '22222222-2222-4222-8222-222222222222'
});

export const REQUEST_81_FIXTURES = Object.freeze({
  seed: 'qa-81-fixed-seed',
  legacyHistory: {
    version: 1,
    nextId: 3,
    sessions: [{
      id: 1, status: 'completed', startedAtUtc: '2026-12-01T10:00:00.000Z', endedAtUtc: '2026-12-01T10:01:00.000Z', activeSeconds: 60,
      rounds: [{ id: 2, table: 2, status: 'completed', startedAtUtc: '2026-12-01T10:00:00.000Z', completedAtUtc: '2026-12-01T10:01:00.000Z', activeSeconds: 60,
        questions: [{ index: 0, a: 2, b: 3, source: 'actual', firstAttemptCorrect: true, attemptsCount: 1, hintShown: false, activeSeconds: 2, occurredAtUtc: '2026-12-01T10:00:30.000Z' }]
      }]
    }]
  },
  guest: { namespace: 'guest', preference: 'es-419', stars: 2, cycleId: 'qa-81-cycle-guest' },
  profiles: {
    one: { namespace: PROFILE_IDS.one, preference: 'pt-BR', unlocked: 3 },
    two: { namespace: PROFILE_IDS.two, preference: 'en-US', unlocked: 5 }
  },
  instrumentation: { event: 'attempt', activity: 'qa-81-table-2', competency: 'qa-81-factor-3', synthetic: true }
});

export function cloneRequest81Fixtures() {
  return structuredClone(REQUEST_81_FIXTURES);
}
