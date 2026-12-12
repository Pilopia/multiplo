import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { PEDAGOGICAL_QA_FIXTURES } from './fixtures/pedagogical-adventure-qa.js';
import { assertQaScope, runPedagogicalQa, compareProfiles, verifyVariety, skipContextualChallenge, audioFixture } from './pedagogical-adventure-qa.js';

const root = process.cwd();
const traceability = readFileSync(`${root}/docs/TRACEABILITY.md`, 'utf8');
const integratedScope = Object.freeze({ gitLog: execFileSync('git', ['log', '--all', '--oneline', '--grep=Merge pull request #120'], { encoding: 'utf8' }), traceability });

test('issue 80 bloquea si no está integrado el predecesor 79', () => {
  assert.throws(() => assertQaScope({ gitLog: 'sin merge', traceability }), /BLOQUEADO/);
  assert.throws(() => runPedagogicalQa(), /BLOQUEADO/);
  assert.throws(() => runPedagogicalQa({ scope: { gitLog: 'sin merge', traceability } }), /BLOQUEADO/);
  assert.equal(assertQaScope(integratedScope).integrated, true);
});

test('fixtures sintéticos son cuatro perfiles versionados y aislados', () => {
  assert.deepEqual(PEDAGOGICAL_QA_FIXTURES.map((fixture) => fixture.id), ['principiante', 'dificultad-repetida', 'autonomo', 'regreso']);
  const first = structuredClone(PEDAGOGICAL_QA_FIXTURES[0]);
  first.history.push({ real: false });
  assert.equal(PEDAGOGICAL_QA_FIXTURES[0].history.length, 0);
  assert.equal(JSON.stringify(PEDAGOGICAL_QA_FIXTURES).includes('@'), false);
});

test('recorre tres ciclos, traza fases y es determinista', () => {
  const first = runPedagogicalQa({ scope: integratedScope });
  const second = runPedagogicalQa({ scope: integratedScope });
  assert.deepEqual(first, second);
  assert.equal(first.profiles.length, 4);
  for (const profile of first.profiles) {
    assert.equal(profile.runs.length, 3);
    assert.deepEqual(new Set(profile.runs.flatMap((run) => run.plan.phases)), new Set(['warming', 'practice', 'closing']));
    assert.ok(profile.runs.flatMap((run) => run.trace).every((entry) => entry.profile && entry.cycle && entry.seed && entry.phase && entry.objective && entry.reason && entry.family && entry.mechanics && 'difficulty' in entry && 'review' in entry));
  }
});

test('compara perfiles con el mismo objetivo sin mezclar historial y registra variedad', () => {
  const result = runPedagogicalQa({ scope: integratedScope });
  const comparison = compareProfiles(result, 'principiante', 'dificultad-repetida');
  assert.equal(comparison.sameObjective, true);
  assert.equal(comparison.isolated, true);
  assert.ok(comparison.differences > 0);
  const variety = verifyVariety(result);
  assert.ok(variety.families.length >= 2);
  assert.ok(variety.mechanics.length >= 2);
});

test('omitir reto contextual conserva contexto y continuidad sin penalización', () => {
  const result = skipContextualChallenge();
  assert.equal(result.skipped.status, 'skipped');
  assert.equal(result.skipped.penalty, 0);
  assert.equal(result.skipped.blocked, false);
  assert.equal(result.contextAfter, result.contextBefore);
  assert.equal(result.domainChanged, false);
});

test('audio ausente conserva texto, controles, locale y continuidad sin reintentos', () => {
  assert.deepEqual(audioFixture({ available: false }), { audio: { status: 'missing', url: null }, text: 'Seguimos con el reto.', controls: ['repetir', 'silenciar'], locale: 'es-419', retries: 0, continued: true });
  assert.deepEqual(audioFixture({ available: true }).audio, { status: 'available', url: 'assets/audio/acierto.wav' });
  assert.equal(existsSync('assets/audio/acierto.wav'), true);
});
