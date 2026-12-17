import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  ACCEPTED_LOCALES,
  AUTHORIZED_SYNTHETIC_ACCOUNTS,
  PILOPIA_API_CONTRACT_ISSUES,
  REQUIRED_COMBINATIONS,
  STAGING_API_ORIGIN,
  classifyNetworkRequest,
  evaluateAcceptanceVerdicts,
  evaluateApiRoutesReport,
  validateH04PackageScripts,
  validateSyntheticCredential,
  verifyStagingApiRoutes
} from './request-164-h04-acceptance-helpers.js';

const ROOT_DIR = process.cwd();
const SAMPLE_CANDIDATE_SHA = '1234567890abcdef1234567890abcdef12345678';
const SAMPLE_SCREENSHOT_SHA256 = 'a'.repeat(64);

function makeValidCombinations(candidateSha = SAMPLE_CANDIDATE_SHA) {
  return REQUIRED_COMBINATIONS.map(({ profile, locale }) => ({
    profile,
    locale,
    username: profile === 'niño' ? null : AUTHORIZED_SYNTHETIC_ACCOUNTS[profile].username,
    passed: true,
    frontendSha: candidateSha,
    screenshotPath: `/tmp/req164-${profile}-${locale}.png`,
    screenshotSha256: SAMPLE_SCREENSHOT_SHA256
  }));
}

function makeValidApiReport() {
  return {
    healthReady: { status: 200, ok: true, sha: 'api-sha-1234', version: '1.2.3' },
    apiServer: { sha: 'api-sha-1234', version: '1.2.3' },
    mockSubstituted: false,
    routes: [
      { id: 'auth-csrf', path: '/api/v1/auth/csrf', status: 200, ok: true, mocked: false },
      { id: 'auth-child', path: '/api/v1/auth/child', status: 200, ok: true, mocked: false },
      { id: 'profiles', path: '/api/v1/profiles', status: 200, ok: true, mocked: false },
      { id: 'progress-summary', path: '/api/v1/progress/4540088d-584d-4903-8f2a-7bdfd495ef9f/multiplo', status: 200, ok: true, mocked: false }
    ]
  };
}

test('H04 positiva: emite tres dictámenes APTO por idioma y dictamen global APTO para el mismo SHA candidato', () => {
  const result = evaluateAcceptanceVerdicts({
    mode: 'local',
    frontendCandidateSha: SAMPLE_CANDIDATE_SHA,
    combinations: makeValidCombinations(SAMPLE_CANDIDATE_SHA),
    apiReport: makeValidApiReport(),
    forbiddenRequests: [],
    commands: ['npm run test:req164:unit', 'npm run test:req164:e2e'],
    environment: { mode: 'local' }
  });

  assert.equal(result.globalVerdict, 'APTO');
  assert.equal(result.passed, true);
  assert.equal(result.blocked, false);
  assert.equal(result.frontendCandidateSha, SAMPLE_CANDIDATE_SHA);
  assert.equal(result.apiServer.sha, 'api-sha-1234');
  assert.equal(result.apiServer.version, '1.2.3');
  assert.deepEqual(result.crossServerEvidence, [...PILOPIA_API_CONTRACT_ISSUES]);

  for (const locale of ACCEPTED_LOCALES) {
    assert.equal(result.localeVerdicts[locale].verdict, 'APTO');
    assert.equal(result.localeVerdicts[locale].passed, true);
    assert.equal(result.localeVerdicts[locale].combinations.length, 3);
  }
  assert.equal(result.matrix.length, 11);
  assert.ok(result.matrix.every((row) => row.dictamen === 'APTO'));
});

test('H04 negativa: combinación faltante (colegio:pt-BR) marca pt-BR y dictamen global como NO APTO', () => {
  const combinations = makeValidCombinations().filter(
    (c) => !(c.profile === 'colegio' && c.locale === 'pt-BR')
  );
  const result = evaluateAcceptanceVerdicts({
    mode: 'local',
    frontendCandidateSha: SAMPLE_CANDIDATE_SHA,
    combinations,
    apiReport: makeValidApiReport(),
    forbiddenRequests: []
  });

  assert.equal(result.localeVerdicts['es-419'].verdict, 'APTO');
  assert.equal(result.localeVerdicts['en-US'].verdict, 'APTO');
  assert.equal(result.localeVerdicts['pt-BR'].verdict, 'NO APTO');
  assert.equal(result.globalVerdict, 'NO APTO');
  assert.equal(result.passed, false);
  assert.ok(result.diagnostics.some((d) => d.includes('colegio:pt-BR')));
});

test('H04 negativa: desajuste de SHA entre evidencia y candidato provoca NO APTO aunque suites pasen', () => {
  const combinations = makeValidCombinations(SAMPLE_CANDIDATE_SHA);
  combinations[0].frontendSha = 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef';

  const result = evaluateAcceptanceVerdicts({
    mode: 'local',
    frontendCandidateSha: SAMPLE_CANDIDATE_SHA,
    combinations,
    apiReport: makeValidApiReport(),
    forbiddenRequests: []
  });

  assert.equal(result.globalVerdict, 'NO APTO');
  assert.equal(result.passed, false);
  assert.ok(result.diagnostics.some((d) => /Desajuste de SHA/i.test(d)));
});

test('H04 negativa: /api/v1/health/ready en 200 con ruta real en 404 emite NO APTO / BLOQUEADO sin mocks', async () => {
  const apiServer = http.createServer((req, res) => {
    const pathname = (req.url || '/').split('?')[0];
    if (pathname === '/api/v1/health/ready') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status: 'ready', sha: 'staging-api-sha', version: '2.0.0' }));
      return;
    }
    if (pathname === '/api/v1/auth/csrf') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ csrfToken: 'csrf-123' }));
      return;
    }
    if (pathname === '/api/v1/auth/child') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({
        profileId: AUTHORIZED_SYNTHETIC_ACCOUNTS.familia.profileId,
        accessToken: 'tok-123'
      }));
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  });

  await new Promise((resolve) => apiServer.listen(0, '127.0.0.1', resolve));
  try {
    const port = apiServer.address().port;
    const apiReport = await verifyStagingApiRoutes({
      apiBaseUrl: `http://127.0.0.1:${port}`,
      familyCredentials: { username: 'staging_familia', password: 'synthetic-password' }
    });
    assert.equal(apiReport.ok, false);
    assert.equal(apiReport.blocked, true);
    assert.equal(apiReport.verdict, 'NO APTO / BLOQUEADO');
    assert.ok(apiReport.diagnostics.some((d) => d.includes('404')));

    const verdict = evaluateAcceptanceVerdicts({
      mode: 'staging',
      frontendCandidateSha: SAMPLE_CANDIDATE_SHA,
      combinations: makeValidCombinations(SAMPLE_CANDIDATE_SHA),
      apiReport,
      forbiddenRequests: []
    });
    assert.equal(verdict.globalVerdict, 'NO APTO / BLOQUEADO');
    assert.equal(verdict.blocked, true);
  } finally {
    await new Promise((resolve) => apiServer.close(resolve));
  }

  const mockInStaging = evaluateApiRoutesReport({
    mode: 'staging',
    healthReady: { status: 200, ok: true, sha: 'api-sha', version: '1.0' },
    mockSubstituted: true,
    routes: makeValidApiReport().routes,
    apiServer: { sha: 'api-sha', version: '1.0' }
  });
  assert.equal(mockInStaging.ok, false);
  assert.equal(mockInStaging.verdict, 'NO APTO / BLOQUEADO');
});

test('H04 negativa: rechaza credenciales fuera de inventario sintético y tráfico prohibido en pre-PR1/staging', () => {
  const badFam = validateSyntheticCredential({ profile: 'familia', username: 'real_parent@example.com' });
  assert.equal(badFam.ok, false);
  assert.match(badFam.reason, /familia/);
  assert.match(badFam.reason, /staging_familia/);
  assert.doesNotMatch(badFam.reason, /real_parent@example\.com/);
  const badChild = validateSyntheticCredential({ profile: 'niño', username: 'staging_familia' });
  assert.equal(badChild.ok, false);
  assert.match(badChild.reason, /niño/);
  assert.doesNotMatch(badChild.reason, /staging_familia/);
  assert.equal(validateSyntheticCredential({ profile: 'familia', username: 'staging_familia' }).ok, true);
  assert.equal(validateSyntheticCredential({ profile: 'colegio', username: 'staging_colegio' }).ok, true);

  const localToStaging = classifyNetworkRequest(`${STAGING_API_ORIGIN}/api/v1/health/ready`, {
    mode: 'local',
    baseUrl: 'http://127.0.0.1:4173'
  });
  assert.equal(localToStaging.forbidden, true);

  const stagingToLocalhost = classifyNetworkRequest('http://127.0.0.1:8104/api/v1/health/ready', {
    mode: 'staging',
    baseUrl: 'http://192.168.0.194:8101',
    stagingApiUrl: STAGING_API_ORIGIN
  });
  assert.equal(stagingToLocalhost.forbidden, true);

  const stagingToProd = classifyNetworkRequest('https://api.pilopia.com/api/v1/profiles', {
    mode: 'staging',
    baseUrl: 'http://192.168.0.194:8101',
    stagingApiUrl: STAGING_API_ORIGIN
  });
  assert.equal(stagingToProd.forbidden, true);

  const verdict = evaluateAcceptanceVerdicts({
    mode: 'staging',
    frontendCandidateSha: SAMPLE_CANDIDATE_SHA,
    combinations: makeValidCombinations(SAMPLE_CANDIDATE_SHA),
    apiReport: makeValidApiReport(),
    forbiddenRequests: [{ url: 'https://api.pilopia.com/api/v1/profiles', reason: 'forbidden-production-api' }]
  });
  assert.equal(verdict.globalVerdict, 'NO APTO');
  assert.equal(verdict.passed, false);
});

test('H04: package.json integra scripts req164 y docs de calidad y trazabilidad documentan matriz y dependencias', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const scriptCheck = validateH04PackageScripts(pkg);
  assert.equal(scriptCheck.ok, true, scriptCheck.errors.join('; '));

  const qualityDoc = fs.readFileSync(path.join(ROOT_DIR, 'docs/QUALITY_AND_VALIDATION.md'), 'utf8');
  const traceDoc = fs.readFileSync(path.join(ROOT_DIR, 'docs/TRACEABILITY.md'), 'utf8');
  for (const token of ['#164', 'H-QA-01', 'H-QA-03', 'H-PROCESO-01', 'Pilopia/pilopia-api#62', 'es-419', 'pt-BR', 'en-US']) {
    assert.ok(qualityDoc.includes(token), `QUALITY_AND_VALIDATION.md debe incluir ${token}`);
    assert.ok(traceDoc.includes(token), `TRACEABILITY.md debe incluir ${token}`);
  }
  for (const dep of ['#153', '#154', '#155', '#161', '#162', '#163']) {
    assert.ok(traceDoc.includes(dep), `TRACEABILITY.md debe referenciar dependencia ${dep}`);
  }

  const diffFiles = execFileSync('git', ['diff', '--name-only'], { cwd: ROOT_DIR, encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);
  assert.equal(
    diffFiles.some((f) => f.startsWith('.github/workflows/')),
    false,
    'No se debe modificar .github/workflows/*'
  );
});
