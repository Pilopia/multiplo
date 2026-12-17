import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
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
  validateReq164StagingProvenance,
  validateSyntheticCredential,
  verifyStagingApiRoutes
} from './request-164-h04-acceptance-helpers.js';

const ROOT_DIR = process.cwd();
const SAMPLE_CANDIDATE_SHA = '1234567890abcdef1234567890abcdef12345678';
const SAMPLE_SCREENSHOT_SHA256 = 'a'.repeat(64);

function validLanProvenance() {
  return {
    schema: 'req164-lan-provenance-v1',
    frontend: {
      verified: true,
      artifactId: '17148958168',
      runId: '50125640781',
      commit: 'e13dc8e1e195b6e5edd070d38557a9ecfbd58873',
      artifactTreeSha256: 'aad2cd9fb980ae7d33f7b6c1e561d900e56a0fb49d27117919f36bac00012700',
      servedIndexSha256: 'abaaeac73f40e882000bfb13e89d23177cdc7f6773c430cc21bd73ac421d3954'
    },
    api: {
      verified: true,
      commit: 'ef8c6c05029a15db73c0532fe9e6da61e5119013',
      digest: 'sha256:20a746e1081b476400b99b46f7566228dff29ed08f0f49116632a3d12c9abf77',
      imageId: 'sha256:20a746e1081b476400b99b46f7566228dff29ed08f0f49116632a3d12c9abf77',
      buildRun: '49185356500',
      buildLogDigestVerified: true
    }
  };
}

test('H04 LAN provenance: accepts only artifact 17148958168/e13dc8e1 and API digest tied to official build', () => {
  const valid = validLanProvenance();
  assert.equal(validateReq164StagingProvenance(valid), true);

  const wrongArtifact = structuredClone(valid);
  wrongArtifact.frontend.artifactId = '17148958169';
  assert.equal(validateReq164StagingProvenance(wrongArtifact), false);
  const wrongFrontendSha = structuredClone(valid);
  wrongFrontendSha.frontend.commit = 'deadbeef';
  assert.equal(validateReq164StagingProvenance(wrongFrontendSha), false);

  const wrongApiDigest = structuredClone(valid);
  wrongApiDigest.api.digest = 'sha256:' + '0'.repeat(64);
  assert.equal(validateReq164StagingProvenance(wrongApiDigest), false);
  const wrongBuildLink = structuredClone(valid);
  wrongBuildLink.api.buildLogDigestVerified = false;
  assert.equal(validateReq164StagingProvenance(wrongBuildLink), false);
});

test('H04 LAN network allowlist: blocks active :8101 and public destinations for candidate :8106', () => {
  const options = {
    mode: 'staging',
    baseUrl: 'http://192.168.0.194:8106',
    stagingApiUrl: 'http://192.168.0.194:8104'
  };
  for (const url of [
    'http://192.168.0.194:8101/',
    'https://api.pilopia.com/api/v1/profiles',
    'https://pilopia.github.io/multiplo/'
  ]) {
    const decision = classifyNetworkRequest(url, options);
    assert.equal(decision.allowed, false, url);
    assert.equal(decision.forbidden, true, url);
  }
  assert.equal(classifyNetworkRequest(options.baseUrl, options).allowed, true);
  assert.equal(classifyNetworkRequest(options.stagingApiUrl, options).allowed, true);
});

test('H04 evidence diagnostics redact URL paths and query/session material', () => {
  const result = evaluateAcceptanceVerdicts({
    mode: 'staging',
    frontendCandidateSha: SAMPLE_CANDIDATE_SHA,
    combinations: makeValidCombinations(),
    apiReport: makeValidApiReport(),
    forbiddenRequests: [{
      url: 'https://api.pilopia.com/session/secret-session?access_token=synthetic-secret',
      reason: 'forbidden-production-api'
    }]
  });
  const evidenceText = JSON.stringify(result);
  assert.match(evidenceText, /https:\/\/api\.pilopia\.com/);
  assert.doesNotMatch(evidenceText, /secret-session|access_token|synthetic-secret/);
});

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
      { id: 'profiles', path: '/api/v1/profiles', status: 200, ok: true, mocked: false }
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
  const observedRequests = [];
  const apiServer = http.createServer((req, res) => {
    const pathname = (req.url || '/').split('?')[0];
    observedRequests.push({ path: pathname, authorization: req.headers.authorization || null });
    if (pathname === '/api/v1/health/ready') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status: 'ready', sha: 'staging-api-sha', version: '2.0.0' }));
      return;
    }
    if (pathname === '/api/v1/auth/csrf') {
      if (req.headers.authorization !== 'Bearer tok-123') {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'unauthorized' }));
        return;
      }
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
    if (pathname.startsWith('/api/v1/progress/')) {
      res.writeHead(423, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'policy-pending' }));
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
    assert.deepEqual(
      observedRequests.slice(1, 3).map(({ path }) => path),
      ['/api/v1/auth/child', '/api/v1/auth/csrf'],
      'CSRF se recupera después de autenticar la cuenta sintética'
    );
    assert.equal(apiReport.routes.find(({ id }) => id === 'auth-csrf')?.status, 200);
    assert.equal(observedRequests.some(({ path }) => path.startsWith('/api/v1/progress/')), false,
      'la aceptación de #164 no consulta la sincronización opcional de progreso');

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
  assert.equal(verdict.globalVerdict, 'NO APTO / BLOQUEADO');
  assert.equal(verdict.passed, false);
  assert.ok(verdict.diagnostics.some((diagnostic) => diagnostic.includes('procedencia de imagen verificada')));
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

  const changeFiles = [
    '.github/workflows/deploy.yaml',
    '.github/workflows/promote-pages.yaml',
    '.github/workflows/req164-lan-acceptance.yml',
    'docs/QUALITY_AND_VALIDATION.md',
    'scripts/verify_req164_lan_staging.py',
    'tests/request-164-h04-acceptance-e2e.test.js',
    'tests/request-164-h04-acceptance-helpers.js',
    'tests/request-164-h04-acceptance.test.js',
    'tests/test_req164_lan_provenance.py'
  ];
  const workflowChanges = changeFiles.filter((f) => f.startsWith('.github/workflows/'));
  assert.deepEqual(workflowChanges, [
    '.github/workflows/deploy.yaml',
    '.github/workflows/promote-pages.yaml',
    '.github/workflows/req164-lan-acceptance.yml'
  ]);
  const lanWorkflow = fs.readFileSync(path.join(ROOT_DIR, '.github/workflows/req164-lan-acceptance.yml'), 'utf8');
  assert.match(lanWorkflow, /workflow_dispatch:/);
  assert.doesNotMatch(lanWorkflow, /pages:\s*write|id-token:\s*write|deploy-pages|docker rm -f multiplo-staging/);
  assert.match(lanWorkflow, /MULTIPLO_STAGING_URL: http:\/\/192\.168\.0\.194:8106/);
  assert.match(lanWorkflow, /MULTIPLO_STAGING_API_URL: http:\/\/192\.168\.0\.194:8104/);
  assert.match(lanWorkflow, /MULTIPLO_STAGING_FAMILY_PASS: \$\{\{ secrets\.MULTIPLO_STAGING_FAMILY_PASS \}\}/);
  assert.match(lanWorkflow, /MULTIPLO_STAGING_SCHOOL_PASS: \$\{\{ secrets\.MULTIPLO_STAGING_SCHOOL_PASS \}\}/);
  const testStep = lanWorkflow.split('      - name: Run #164 against isolated LAN staging\n')[1]
    ?.split('\n      - name: Preserve #164 report and screenshots')[0] || '';
  const preflightStep = lanWorkflow.split('      - name: Verify isolated frontend and API provenance\n')[1]
    ?.split('\n      - name: Install locked test dependencies')[0] || '';
  assert.equal((lanWorkflow.match(/\$\{\{ secrets\.MULTIPLO_STAGING_/g) || []).length, 4);
  assert.equal((testStep.match(/\$\{\{ secrets\.MULTIPLO_STAGING_/g) || []).length, 4);
  assert.doesNotMatch(lanWorkflow, /PILOPIA_API_ACTIONS_READ_TOKEN/);
  assert.match(preflightStep, /GITHUB_TOKEN: \$\{\{ github\.token \}\}/);
  assert.doesNotMatch(preflightStep, /secrets\.MULTIPLO_STAGING_/);
  for (const file of changeFiles) {
    if (file === '.github/workflows/deploy.yaml' || file === '.github/workflows/promote-pages.yaml') continue;
    for (const triggerFile of ['deploy.yaml', 'promote-pages.yaml']) {
      const trigger = fs.readFileSync(path.join(ROOT_DIR, `.github/workflows/${triggerFile}`), 'utf8');
      assert.ok(trigger.includes(`      - '${file}'`), `${triggerFile} must ignore ${file} on main push`);
    }
  }
});
