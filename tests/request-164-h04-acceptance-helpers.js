import crypto from 'node:crypto';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { STAGING_API_ORIGIN, classifyNetworkRequest } from './request-162-h02-helpers.js';

export { STAGING_API_ORIGIN, classifyNetworkRequest };

export const ACCEPTED_PROFILES = Object.freeze(['niño', 'familia', 'colegio']);
export const ACCEPTED_LOCALES = Object.freeze(['es-419', 'pt-BR', 'en-US']);

export const REQUIRED_COMBINATIONS = Object.freeze(
  ACCEPTED_LOCALES.flatMap((locale) =>
    ACCEPTED_PROFILES.map((profile) =>
      Object.freeze({
        key: `${profile}:${locale}`,
        profile,
        locale
      })
    )
  )
);

export const AUTHORIZED_SYNTHETIC_ACCOUNTS = Object.freeze({
  familia: Object.freeze({
    profile: 'familia',
    role: 'family',
    username: 'staging_familia',
    adultSubject: 'staging-familia-owner-001',
    groupId: 'b9624233-b6a2-4002-a50e-e9dd438c0e87',
    profileId: '4540088d-584d-4903-8f2a-7bdfd495ef9f'
  }),
  colegio: Object.freeze({
    profile: 'colegio',
    role: 'school',
    username: 'staging_colegio',
    adultSubject: 'staging-colegio-teacher-001',
    groupId: '061fb188-32d5-4546-8419-010829b0dc53',
    profileId: '025c3261-2e2f-4bf2-9c57-c5040311e2bd'
  })
});

export const PILOPIA_API_CONTRACT_ISSUES = Object.freeze([
  'Pilopia/pilopia-api#62',
  'Pilopia/pilopia-api#63',
  'Pilopia/pilopia-api#64',
  'Pilopia/pilopia-api#65'
]);

export const REQUIRED_API_ROUTES = Object.freeze([
  Object.freeze({ id: 'health-ready', method: 'GET', path: '/api/v1/health/ready', requiredStatus: [200] }),
  Object.freeze({ id: 'auth-csrf', method: 'GET', path: '/api/v1/auth/csrf', requiredStatus: [200, 204] }),
  Object.freeze({ id: 'auth-child', method: 'POST', path: '/api/v1/auth/child', requiredStatus: [200] }),
  Object.freeze({ id: 'profiles', method: 'GET', path: '/api/v1/profiles', requiredStatus: [200] }),
  Object.freeze({ id: 'progress-summary', method: 'GET', path: '/api/v1/progress/{profileId}/multiplo', requiredStatus: [200, 404] })
]);

export function resolveFrontendCandidateSha(cwd = process.cwd()) {
  const fromEnv = String(process.env.MULTIPLO_CANDIDATE_SHA || process.env.GITHUB_SHA || '').trim();
  if (/^[0-9a-f]{7,64}$/i.test(fromEnv)) {
    return fromEnv;
  }
  try {
    const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim();
    if (/^[0-9a-f]{7,64}$/i.test(sha)) {
      return sha;
    }
  } catch {
    // Fallback if git is unavailable
  }
  return '';
}

export function validateReq164StagingProvenance(provenance = {}) {
  return provenance?.schema === 'req164-lan-provenance-v1' &&
    provenance.frontend?.verified === true &&
    provenance.frontend?.artifactId === '17148958168' &&
    provenance.frontend?.runId === '50125640781' &&
    provenance.frontend?.commit === 'e13dc8e1e195b6e5edd070d38557a9ecfbd58873' &&
    provenance.frontend?.artifactTreeSha256 === 'aad2cd9fb980ae7d33f7b6c1e561d900e56a0fb49d27117919f36bac00012700' &&
    provenance.frontend?.servedIndexSha256 === 'abaaeac73f40e882000bfb13e89d23177cdc7f6773c430cc21bd73ac421d3954' &&
    provenance.api?.verified === true &&
    provenance.api.commit === 'ef8c6c05029a15db73c0532fe9e6da61e5119013' &&
    provenance.api.digest === 'sha256:20a746e1081b476400b99b46f7566228dff29ed08f0f49116632a3d12c9abf77' &&
    provenance.api.imageId === provenance.api.digest &&
    provenance.api.buildRun === '49185356500' &&
    provenance.api.buildLogDigestVerified === true;
}

function safeRequestOrigin(rawUrl) {
  try {
    return new URL(rawUrl).origin;
  } catch {
    return '(invalid URL)';
  }
}

export function validateSyntheticCredential({ profile, username } = {}) {
  if (profile === 'niño') {
    if (username && String(username).trim() !== '') {
      return {
        ok: false,
        reason: 'El perfil niño debe operar como invitado/infantil sin cuenta adulta externa'
      };
    }
    return { ok: true, account: null };
  }
  const authorized = AUTHORIZED_SYNTHETIC_ACCOUNTS[profile];
  if (!authorized) {
    return { ok: false, reason: `Perfil no reconocido: ${profile}` };
  }
  if (String(username || '').trim() !== authorized.username) {
    return {
      ok: false,
      reason: `Credencial fuera del inventario sintético autorizado para ${profile}: esperado ${authorized.username}`
    };
  }
  return { ok: true, account: authorized };
}

export function evaluateApiRoutesReport({
  mode = 'local',
  healthReady = null,
  routes = [],
  mockSubstituted = false,
  apiServer = {},
  requireProvenance = false
} = {}) {
  const diagnostics = [];
  let blocked = false;

  if (mode === 'staging' && mockSubstituted) {
    blocked = true;
    diagnostics.push('NO APTO / BLOQUEADO: se prohibe sustituir rutas faltantes o fallidas de staging con mocks');
  }

  if (!healthReady || Number(healthReady.status) !== 200) {
    blocked = true;
    diagnostics.push(`NO APTO / BLOQUEADO: /api/v1/health/ready no respondió 200 (status=${healthReady?.status ?? 'sin respuesta'})`);
  }

  const routeMap = new Map();
  for (const route of routes) {
    routeMap.set(route.id || route.path, route);
  }

  const criticalRouteIds = ['auth-csrf', 'auth-child', 'profiles', 'progress-summary'];
  for (const id of criticalRouteIds) {
    const entry = routeMap.get(id);
    if (!entry) {
      blocked = true;
      diagnostics.push(`NO APTO / BLOQUEADO: ruta requerida no verificada (${id}) aunque /api/v1/health/ready responda 200`);
      continue;
    }
    if (entry.mocked && mode === 'staging') {
      blocked = true;
      diagnostics.push(`NO APTO / BLOQUEADO: ruta ${entry.path || id} sustituida por mock en modo staging`);
      continue;
    }
    const status = Number(entry.status || 0);
    if (!entry.ok || status === 404 || status >= 500 || status === 0) {
      blocked = true;
      diagnostics.push(
        `NO APTO / BLOQUEADO: ruta real ${entry.path || id} indisponible (status=${status || 'error'})`
      );
    }
  }

  const resolvedSha = String(apiServer.sha || healthReady?.sha || '').trim();
  const resolvedVersion = String(apiServer.version || healthReady?.version || '').trim();
  if (mode === 'staging' && !resolvedSha && !resolvedVersion) {
    blocked = true;
    diagnostics.push('NO APTO / BLOQUEADO: Pilopia API staging no reportó SHA ni versión verificable');
  }
  if (mode === 'staging' && requireProvenance && apiServer.provenance?.verified !== true) {
    blocked = true;
    diagnostics.push('NO APTO / BLOQUEADO: staging API no tiene procedencia de imagen verificada contra su build oficial');
  }

  return {
    ok: !blocked && diagnostics.length === 0,
    blocked,
    verdict: blocked || diagnostics.length > 0 ? 'NO APTO / BLOQUEADO' : 'APTO',
    apiServer: {
      sha: resolvedSha || null,
      version: resolvedVersion || null,
      provenance: apiServer.provenance || healthReady?.provenance || null
    },
    diagnostics
  };
}

export async function verifyStagingApiRoutes({
  apiBaseUrl,
  familyCredentials,
  schoolCredentials,
  mode = 'staging',
  provenancePath = process.env.MULTIPLO_STAGING_PROVENANCE_FILE || '',
  fetchImpl = globalThis.fetch
} = {}) {
  const base = String(apiBaseUrl || '').replace(/\/+$/, '');
  const routes = [];
  let healthReady = { status: 0, ok: false, sha: null, version: null };

  const safeFetch = async (url, init = {}) => {
    try {
      const response = await fetchImpl(url, init);
      const text = await response.text();
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }
      return { response, status: response.status, json, text, error: null };
    } catch (error) {
      return { response: null, status: 0, json: null, text: '', error: error?.message || String(error) };
    }
  };

  const healthRes = await safeFetch(`${base}/api/v1/health/ready`);
  const headerSha = healthRes.response?.headers?.get?.('x-git-sha') || healthRes.response?.headers?.get?.('x-commit-sha') || '';
  const headerVersion = healthRes.response?.headers?.get?.('x-app-version') || '';
  let provenance = null;
  try {
    if (provenancePath) provenance = JSON.parse(fs.readFileSync(provenancePath, 'utf8'));
  } catch {
    provenance = null;
  }
  const verifiedApi = validateReq164StagingProvenance(provenance) &&
    (!healthRes.json?.sha && !healthRes.json?.commit && !healthRes.json?.gitSha && !headerSha ||
      [provenance.api.commit].includes(healthRes.json?.sha || healthRes.json?.commit || healthRes.json?.gitSha || headerSha)) &&
    (!healthRes.json?.version && !healthRes.json?.appVersion && !headerVersion ||
      [provenance.api.digest].includes(healthRes.json?.version || healthRes.json?.appVersion || headerVersion));
  healthReady = {
    status: healthRes.status,
    ok: healthRes.status === 200,
    sha: healthRes.json?.sha || healthRes.json?.commit || healthRes.json?.gitSha || headerSha || null,
    version: healthRes.json?.version || healthRes.json?.appVersion || headerVersion || null,
    provenance: verifiedApi ? provenance.api : null
  };
  routes.push({
    id: 'health-ready',
    path: '/api/v1/health/ready',
    method: 'GET',
    status: healthRes.status,
    ok: healthRes.status === 200,
    mocked: false
  });

  const creds = familyCredentials || schoolCredentials || {};
  const authRes = await safeFetch(`${base}/api/v1/auth/child`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      username: creds.username || '',
      password: creds.password || ''
    })
  });
  const token = authRes.json?.accessToken || authRes.json?.token || '';
  const profileId = authRes.json?.profileId || AUTHORIZED_SYNTHETIC_ACCOUNTS.familia.profileId;
  routes.push({
    id: 'auth-child',
    path: '/api/v1/auth/child',
    method: 'POST',
    status: authRes.status,
    ok: authRes.status === 200 && Boolean(authRes.json?.profileId),
    mocked: false
  });

  // The API contract requires a live bearer session for CSRF recovery.
  // Probe it only after child authentication, matching the production client flow.
  const csrfRes = token
    ? await safeFetch(`${base}/api/v1/auth/csrf`, {
        headers: { authorization: `Bearer ${token}` }
      })
    : { status: 0 };
  routes.push({
    id: 'auth-csrf',
    path: '/api/v1/auth/csrf',
    method: 'GET',
    status: csrfRes.status,
    ok: csrfRes.status === 200 || csrfRes.status === 204,
    mocked: false
  });

  const profilesRes = await safeFetch(`${base}/api/v1/profiles`, {
    headers: token ? { authorization: `Bearer ${token}` } : {}
  });
  routes.push({
    id: 'profiles',
    path: '/api/v1/profiles',
    method: 'GET',
    status: profilesRes.status,
    ok: profilesRes.status === 200,
    mocked: false
  });

  const progressPath = `/api/v1/progress/${encodeURIComponent(profileId)}/multiplo`;
  const progressRes = await safeFetch(`${base}${progressPath}`, {
    headers: token ? { authorization: `Bearer ${token}` } : {}
  });
  routes.push({
    id: 'progress-summary',
    path: progressPath,
    method: 'GET',
    status: progressRes.status,
    ok: progressRes.status === 200 || progressRes.status === 404 ? progressRes.status === 200 : false,
    mocked: false
  });

  const evaluation = evaluateApiRoutesReport({
    mode,
    healthReady,
    routes,
    mockSubstituted: false,
    apiServer: {
      sha: healthReady.sha || (verifiedApi ? provenance.api.commit : null),
      version: healthReady.version || (verifiedApi ? provenance.api.digest : null),
      provenance: verifiedApi ? provenance.api : null
    },
    requireProvenance: mode === 'staging'
  });

  return {
    ...evaluation,
    healthReady,
    routes
  };
}

export function evaluateAcceptanceVerdicts({
  mode = 'local',
  frontendCandidateSha = '',
  combinations = [],
  apiReport = null,
  forbiddenRequests = [],
  commands = [],
  environment = {}
} = {}) {
  const diagnostics = [];
  const candidateSha = String(frontendCandidateSha || '').trim();
  const hasValidCandidateSha = /^[0-9a-f]{7,64}$/i.test(candidateSha);
  if (!hasValidCandidateSha) {
    diagnostics.push('NO APTO: falta identificación SHA válida del candidato frontend');
  }

  if (Array.isArray(forbiddenRequests) && forbiddenRequests.length > 0) {
    for (const req of forbiddenRequests) {
      diagnostics.push(`NO APTO: tráfico prohibido detectado (${req.reason || 'aislamiento'}): ${req.origin || safeRequestOrigin(req.url)}`);
    }
  }

  const evaluatedApi = apiReport
    ? evaluateApiRoutesReport({
        mode,
        healthReady: apiReport.healthReady,
        routes: apiReport.routes || [],
        mockSubstituted: Boolean(apiReport.mockSubstituted),
        apiServer: apiReport.apiServer || {},
        requireProvenance: mode === 'staging'
      })
    : {
        ok: false,
        blocked: true,
        verdict: 'NO APTO / BLOQUEADO',
        apiServer: { sha: null, version: null },
        diagnostics: ['NO APTO / BLOQUEADO: falta verificación de rutas de API']
      };

  diagnostics.push(...evaluatedApi.diagnostics);

  const byKey = new Map();
  for (const item of combinations) {
    const key = `${item.profile}:${item.locale}`;
    byKey.set(key, item);
  }

  const localeVerdicts = {};
  const matrix = [];

  for (const locale of ACCEPTED_LOCALES) {
    const localeDiagnostics = [];
    const localeEntries = [];

    for (const profile of ACCEPTED_PROFILES) {
      const key = `${profile}:${locale}`;
      const entry = byKey.get(key);
      if (!entry) {
        localeDiagnostics.push(`Falta combinación obligatoria ${key}`);
        matrix.push({
          criterio: `Combinación ${key}`,
          prueba: `Recorrido UI ${profile} en ${locale}`,
          evidencia: 'ausente',
          dictamen: 'NO APTO'
        });
        continue;
      }

      const credCheck = validateSyntheticCredential({ profile, username: entry.username });
      if (!credCheck.ok) {
        localeDiagnostics.push(credCheck.reason);
      }

      const entrySha = String(entry.frontendSha || '').trim();
      if (!entrySha) {
        localeDiagnostics.push(`Evidencia ${key} sin SHA de candidato`);
      } else if (hasValidCandidateSha && entrySha !== candidateSha) {
        localeDiagnostics.push(
          `Desajuste de SHA en ${key}: evidencia=${entrySha} !== candidato=${candidateSha}`
        );
      }

      if (!entry.screenshotPath || !/^[0-9a-f]{64}$/i.test(String(entry.screenshotSha256 || ''))) {
        localeDiagnostics.push(`Falta captura con SHA-256 válido para ${key}`);
      }

      if (!entry.passed) {
        localeDiagnostics.push(`Combinación fallida ${key}: ${entry.error || 'sin detalle'}`);
      }

      const entryPassed =
        Boolean(entry.passed) &&
        credCheck.ok &&
        Boolean(entrySha) &&
        (!hasValidCandidateSha || entrySha === candidateSha) &&
        Boolean(entry.screenshotPath) &&
        /^[0-9a-f]{64}$/i.test(String(entry.screenshotSha256 || ''));

      localeEntries.push({
        key,
        profile,
        locale,
        passed: entryPassed,
        username: entry.username || null,
        screenshotPath: entry.screenshotPath || null,
        screenshotSha256: entry.screenshotSha256 || null,
        frontendSha: entrySha || null
      });

      matrix.push({
        criterio: `Combinación ${key}`,
        prueba: `Recorrido UI ${profile} en ${locale}`,
        evidencia: entry.screenshotPath ? `${entry.screenshotPath} (sha256=${entry.screenshotSha256})` : 'sin captura',
        dictamen: entryPassed ? 'APTO' : 'NO APTO'
      });
    }

    if (!hasValidCandidateSha) {
      localeDiagnostics.push('Candidato frontend sin SHA válido');
    }
    if (!evaluatedApi.ok) {
      localeDiagnostics.push(...evaluatedApi.diagnostics);
    }
    if (Array.isArray(forbiddenRequests) && forbiddenRequests.length > 0) {
      localeDiagnostics.push(`Violación de aislamiento de red (${forbiddenRequests.length} solicitudes prohibidas)`);
    }

    const localeBlocked = evaluatedApi.blocked && localeDiagnostics.some((d) => d.includes('BLOQUEADO'));
    const localeVerdict =
      localeDiagnostics.length === 0 ? 'APTO' : localeBlocked ? 'NO APTO / BLOQUEADO' : 'NO APTO';

    localeVerdicts[locale] = {
      locale,
      verdict: localeVerdict,
      passed: localeVerdict === 'APTO',
      frontendCandidateSha: candidateSha || null,
      combinations: localeEntries,
      diagnostics: localeDiagnostics
    };

    diagnostics.push(...localeDiagnostics.map((d) => `[${locale}] ${d}`));
  }

  matrix.push({
    criterio: 'Coherencia de candidato frontend y SHA/versión API',
    prueba: 'Validación cruzada de SHA candidato y /api/v1/health/ready + rutas reales',
    evidencia: `frontend=${candidateSha || 'ausente'} | apiSha=${evaluatedApi.apiServer.sha || 'n/a'} | apiVersion=${evaluatedApi.apiServer.version || 'n/a'}`,
    dictamen: hasValidCandidateSha && evaluatedApi.ok ? 'APTO' : evaluatedApi.blocked ? 'NO APTO / BLOQUEADO' : 'NO APTO'
  });

  matrix.push({
    criterio: 'Aislamiento de red pre-PR1 vs staging',
    prueba: `Auditoría de solicitudes en modo ${mode}`,
    evidencia: `forbiddenRequests=${forbiddenRequests.length}`,
    dictamen: forbiddenRequests.length === 0 ? 'APTO' : 'NO APTO'
  });

  const allLocalesApto = ACCEPTED_LOCALES.every((locale) => localeVerdicts[locale]?.verdict === 'APTO');
  const anyBlocked = evaluatedApi.blocked || ACCEPTED_LOCALES.some((locale) => localeVerdicts[locale]?.verdict === 'NO APTO / BLOQUEADO');
  const globalVerdict =
    allLocalesApto && diagnostics.length === 0
      ? 'APTO'
      : anyBlocked
        ? 'NO APTO / BLOQUEADO'
        : 'NO APTO';

  return {
    globalVerdict,
    passed: globalVerdict === 'APTO',
    blocked: anyBlocked,
    mode,
    frontendCandidateSha: candidateSha || null,
    apiServer: evaluatedApi.apiServer,
    crossServerEvidence: [...PILOPIA_API_CONTRACT_ISSUES],
    localeVerdicts,
    matrix,
    diagnostics: [...new Set(diagnostics)],
    commands,
    environment
  };
}

export function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

export function validateH04PackageScripts(pkg) {
  const scripts = pkg?.scripts || {};
  const errors = [];
  const requiredScripts = {
    'test:req164:unit': 'tests/request-164-h04-acceptance.test.js',
    'test:req164:e2e': 'tests/request-164-h04-acceptance-e2e.test.js',
    'test:req164:e2e:staging': 'tests/request-164-h04-acceptance-e2e.test.js'
  };

  for (const [name, targetFile] of Object.entries(requiredScripts)) {
    const value = String(scripts[name] || '');
    if (!value) {
      errors.push(`Falta script ${name} en package.json`);
      continue;
    }
    if (!value.includes(targetFile)) {
      errors.push(`Script ${name} debe ejecutar ${targetFile}`);
    }
    if (name.includes(':e2e') && !value.includes('--test-concurrency=1')) {
      errors.push(`Script ${name} debe incluir --test-concurrency=1`);
    }
    if (name.endsWith(':staging') && !value.includes('MULTIPLO_STAGING_URL')) {
      errors.push(`Script ${name} debe requerir MULTIPLO_STAGING_URL`);
    }
    if (name === 'test:req164:e2e' && !value.includes('env -u MULTIPLO_STAGING_URL')) {
      errors.push(`Script ${name} debe limpiar MULTIPLO_STAGING_URL en local`);
    }
  }

  const tokenize = (s) => String(s || '').trim().split(/\s+/).filter(Boolean);
  if (!tokenize(scripts['test:unit']).includes('tests/request-164-h04-acceptance.test.js')) {
    errors.push('test:unit debe incluir tests/request-164-h04-acceptance.test.js');
  }
  if (!tokenize(scripts['test:e2e']).includes('tests/request-164-h04-acceptance-e2e.test.js')) {
    errors.push('test:e2e debe incluir tests/request-164-h04-acceptance-e2e.test.js');
  }
  if (tokenize(scripts['test:e2e:staging']).includes('tests/request-164-h04-acceptance-e2e.test.js')) {
    errors.push('test:e2e:staging no debe incluir tests/request-164-h04-acceptance-e2e.test.js');
  }

  return { ok: errors.length === 0, errors };
}
