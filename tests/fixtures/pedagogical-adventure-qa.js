export const PEDAGOGICAL_QA_FIXTURES = Object.freeze([
  Object.freeze({ id: 'principiante', seed: 'qa-principiante-80', objective: 'tabla-2', table: 2, history: [], evidence: {}, expectedMode: 'warming' }),
  Object.freeze({ id: 'dificultad-repetida', seed: 'qa-dificultad-80', objective: 'tabla-2', table: 2, history: [{ objective: 'tabla-2', table: 2, cycleId: 'previo-1' }], evidence: { difficulties: [{ objective: 'tabla-2' }] }, expectedMode: 'support' }),
  Object.freeze({ id: 'autonomo', seed: 'qa-autonomo-80', objective: 'tabla-2', table: 2, history: [{ objective: 'tabla-2', table: 2, cycleId: 'previo-1' }], evidence: { difficulties: [] }, expectedMode: 'standard' }),
  Object.freeze({ id: 'regreso', seed: 'qa-regreso-80', objective: 'tabla-2', table: 2, history: [{ objective: 'tabla-2', table: 2, cycleId: 'previo-1' }, { objective: 'tabla-2', table: 2, cycleId: 'previo-2' }], evidence: { difficulties: [] }, expectedMode: 'review' })
]);

export function cloneFixture(fixture) {
  return structuredClone(fixture);
}
