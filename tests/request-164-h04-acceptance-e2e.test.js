import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import {
  ACCEPTED_LOCALES,
  ACCEPTED_PROFILES,
  AUTHORIZED_SYNTHETIC_ACCOUNTS,
  STAGING_API_ORIGIN,
  classifyNetworkRequest,
  evaluateAcceptanceVerdicts,
  resolveFrontendCandidateSha,
  validateSyntheticCredential,
  verifyStagingApiRoutes
} from './request-164-h04-acceptance-helpers.js';

const ROOT_DIR = process.cwd();
const STAGING_URL = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '') || '';
const MODE = STAGING_URL ? 'staging' : 'local';
const EVIDENCE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), `req164-h04-e2e-${process.pid}-`));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png'
};

const EXPECTED_LOCALE_UI = Object.freeze({
  'es-419': {
    htmlLang: 'es',
    phaseLabel: 'Calentamiento',
    exitLabel: 'Volver después'
  },
  'pt-BR': {
    htmlLang: 'pt-BR',
    phaseLabel: 'Aquecimento',
    exitLabel: 'Voltar depois'
  },
  'en-US': {
    htmlLang: 'en-US',
    phaseLabel: 'Warm-up',
    exitLabel: 'Come back later'
  }
});

function createStaticServer() {
  return http.createServer((request, response) => {
    const cleanPath = decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(ROOT_DIR, cleanPath);
    if (!file.startsWith(`${ROOT_DIR}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404);
      response.end();
      return;
    }
    const ext = path.extname(file).toLowerCase();
    response.writeHead(200, { 'content-type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

function createSyntheticApiServer() {
  const accountsByUsername = {
    [AUTHORIZED_SYNTHETIC_ACCOUNTS.familia.username]: AUTHORIZED_SYNTHETIC_ACCOUNTS.familia,
    [AUTHORIZED_SYNTHETIC_ACCOUNTS.colegio.username]: AUTHORIZED_SYNTHETIC_ACCOUNTS.colegio
  };

  return http.createServer((req, res) => {
    const origin = req.headers.origin || '*';
    const corsHeaders = {
      'access-control-allow-origin': origin,
      'access-control-allow-credentials': 'true',
      'access-control-allow-methods': 'GET, POST, PUT, PATCH, OPTIONS',
      'access-control-allow-headers': 'content-type, authorization, x-csrf-token'
    };

    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders);
      res.end();
      return;
    }

    const pathname = (req.url || '/').split('?')[0];
    const sendJson = (status, payload) => {
      res.writeHead(status, { ...corsHeaders, 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(payload));
    };

    if (pathname === '/api/v1/health/ready' && req.method === 'GET') {
      sendJson(200, { status: 'ready', sha: 'synthetic-local-api', version: '1.0.0-synthetic' });
      return;
    }

    if (pathname === '/api/v1/auth/csrf' && req.method === 'GET') {
      sendJson(200, { csrfToken: 'synthetic-csrf-token' });
      return;
    }

    if (pathname === '/api/v1/auth/child' && req.method === 'POST') {
      let raw = '';
      req.on('data', (chunk) => { raw += chunk; });
      req.on('end', () => {
        let body = {};
        try {
          body = raw ? JSON.parse(raw) : {};
        } catch {
          sendJson(400, { error: 'invalid-json' });
          return;
        }
        const account = accountsByUsername[String(body.username || '').trim()];
        if (!account || !body.password) {
          sendJson(401, { error: 'invalid-credentials' });
          return;
        }
        sendJson(200, {
          profileId: account.profileId,
          accessToken: `synthetic-token-${account.role}`,
          identity: {
            role: account.role,
            adultSubject: account.adultSubject,
            groupId: account.groupId,
            username: account.username
          }
        });
      });
      return;
    }

    if (pathname === '/api/v1/profiles' && req.method === 'GET') {
      sendJson(200, {
        profiles: Object.values(AUTHORIZED_SYNTHETIC_ACCOUNTS).map((acc) => ({
          id: acc.profileId,
          identifier: acc.username,
          role: acc.role
        }))
      });
      return;
    }

    if (pathname === '/api/v1/auth/revoke' && req.method === 'POST') {
      sendJson(204, {});
      return;
    }

    if (/^\/api\/v1\/progress\/[^/]+\/multiplo$/.test(pathname) && req.method === 'GET') {
      sendJson(200, { summary: {}, version: 1 });
      return;
    }

    if (/^\/api\/v1\/progress\/[^/]+\/multiplo\/sessions\/resume$/.test(pathname) && req.method === 'GET') {
      sendJson(200, { sessionId: null, state: null });
      return;
    }

    sendJson(404, { error: 'not-found', path: pathname });
  });
}

async function saveEvidenceScreenshot(page, name) {
  const filePath = path.join(EVIDENCE_DIR, `${name}.png`);
  await page.screenshot({ path: filePath, optimizeForSpeed: true });
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
  console.log(`H04 E2E evidence: ${filePath} sha256=${sha256}`);
  return { filePath, sha256 };
}

async function enterAdventureFromHome(page) {
  const alreadyHasAdventureStart = await page.$eval('#btn-adventure-start', (el) => !el.hidden).catch(() => false);
  if (!alreadyHasAdventureStart) {
    await page.waitForSelector('#btn-start-game:not([hidden])');
    await page.click('#btn-start-game');
  }
  await page.waitForSelector('#btn-adventure-start:not([hidden])');
  await page.click('#btn-adventure-start');
  await page.waitForSelector('#view-aventura.view-active');
  await page.waitForSelector('#adventure-activity');
}

function resolveCredentialsForMode() {
  const resolved =
    MODE === 'local'
      ? {
          familia: { username: AUTHORIZED_SYNTHETIC_ACCOUNTS.familia.username, password: 'synthetic-local-pass-family' },
          colegio: { username: AUTHORIZED_SYNTHETIC_ACCOUNTS.colegio.username, password: 'synthetic-local-pass-school' }
        }
      : (() => {
          const famUser = process.env.MULTIPLO_STAGING_FAMILY_USER || '';
          const famPass = process.env.MULTIPLO_STAGING_FAMILY_PASS || '';
          const schUser = process.env.MULTIPLO_STAGING_SCHOOL_USER || '';
          const schPass = process.env.MULTIPLO_STAGING_SCHOOL_PASS || '';
          if (!famUser || !famPass || !schUser || !schPass) {
            throw new Error(
              'NO APTO / BLOQUEADO: faltan MULTIPLO_STAGING_FAMILY_* o MULTIPLO_STAGING_SCHOOL_* para e2e-staging'
            );
          }
          return {
            familia: { username: famUser, password: famPass },
            colegio: { username: schUser, password: schPass }
          };
        })();

  for (const profile of ['familia', 'colegio']) {
    const check = validateSyntheticCredential({
      profile,
      username: resolved[profile].username
    });
    if (!check.ok) {
      throw new Error(`NO APTO / BLOQUEADO: ${check.reason}`);
    }
  }
  return resolved;
}

test('Request #164 H04 E2E: nueve combinaciones (niño, familia, colegio x es-419, pt-BR, en-US) y tres dictámenes por idioma', async (t) => {
  const candidateSha = resolveFrontendCandidateSha(ROOT_DIR);
  assert.ok(candidateSha, 'Debe existir SHA del candidato frontend');

  const staticServer = MODE === 'local' ? createStaticServer() : null;
  const syntheticApiServer = MODE === 'local' ? createSyntheticApiServer() : null;
  let browser = null;

  t.after(async () => {
    if (browser) {
      await browser.close();
    }
    if (staticServer) {
      staticServer.closeAllConnections?.();
      if (staticServer.listening) {
        await new Promise((resolve) => staticServer.close(resolve));
      }
    }
    if (syntheticApiServer) {
      syntheticApiServer.closeAllConnections?.();
      if (syntheticApiServer.listening) {
        await new Promise((resolve) => syntheticApiServer.close(resolve));
      }
    }
  });

  if (staticServer) await new Promise((resolve) => staticServer.listen(0, '127.0.0.1', resolve));
  if (syntheticApiServer) await new Promise((resolve) => syntheticApiServer.listen(0, '127.0.0.1', resolve));

  const baseUrl = MODE === 'staging' ? STAGING_URL : `http://127.0.0.1:${staticServer.address().port}`;
  const apiBaseUrl =
    MODE === 'staging'
      ? (process.env.MULTIPLO_STAGING_API_URL || STAGING_API_ORIGIN).replace(/\/+$/, '')
      : `http://127.0.0.1:${syntheticApiServer.address().port}`;

  const credentials = resolveCredentialsForMode();

  const apiReport = await verifyStagingApiRoutes({
    apiBaseUrl,
    mode: MODE,
    familyCredentials: credentials.familia,
    schoolCredentials: credentials.colegio
  });
  // Run the browser matrix even when an API capability is policy-blocked.
  // The final verdict still includes apiReport and remains fail-closed; stopping
  // here would hide all nine UI outcomes and leave no actionable evidence.
  browser = await puppeteer.launch({
    executablePath: chromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  const forbiddenRequests = [];
  const browserApiResponses = [];

  page.on('response', (response) => {
    try {
      const url = new URL(response.url());
      if (url.origin !== new URL(apiBaseUrl).origin) return;
      browserApiResponses.push({
        method: response.request().method(),
        path: url.pathname.replace(/\/[0-9a-f-]{36}(?=\/|$)/gi, '/{id}'),
        status: response.status()
      });
    } catch {
      // Keep only well-formed API responses in the evidence report.
    }
  });

  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const reqUrl = request.url();
    if (MODE === 'local') {
      try {
        if (new URL(reqUrl).origin === new URL(apiBaseUrl).origin) {
          request.continue();
          return;
        }
      } catch {
        // Fall through to classifyNetworkRequest
      }
    }
    const decision = classifyNetworkRequest(reqUrl, {
      mode: MODE,
      baseUrl,
      stagingApiUrl: apiBaseUrl
    });
    if (decision.allowed) {
      request.continue();
      return;
    }
    if (decision.forbidden) {
      let origin = '(invalid URL)';
      try { origin = new URL(reqUrl).origin; } catch { /* keep redacted fallback */ }
      forbiddenRequests.push({ origin, reason: decision.reason });
    }
    request.abort();
  });

  await page.evaluateOnNewDocument((injectedApiBase) => {
    window.__MULTIPLO_API_BASE_URL = injectedApiBase;
    HTMLMediaElement.prototype.play = () => Promise.reject(new Error('audio-fallback'));
  }, apiBaseUrl);

  await page.setViewport({ width: 1280, height: 800 });

  const combinationResults = [];

  let isFirstIteration = true;
  for (const locale of ACCEPTED_LOCALES) {
    for (const profile of ACCEPTED_PROFILES) {
      if (!isFirstIteration) {
        await page.evaluate(() => {
          localStorage.clear();
          sessionStorage.clear();
        });
      }
      isFirstIteration = false;
      await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });

      await page.waitForSelector('#language-selector-header select.language-selector');
      await page.select('#language-selector-header select.language-selector', locale);
      await page.waitForFunction(
        (expectedLang) => document.documentElement.lang === expectedLang,
        {},
        EXPECTED_LOCALE_UI[locale].htmlLang
      );

      let username = null;
      if (profile === 'familia' || profile === 'colegio') {
        const creds = credentials[profile];
        username = creds.username;
        await page.waitForSelector('#btn-save-progress:not([hidden])');
        await page.click('#btn-save-progress');
        await page.waitForSelector('#identity-surface:not([hidden])');
        await page.click('#btn-child-login');
        await page.waitForSelector('#child-login-form:not([hidden])');
        await page.evaluate((user, pass) => {
          const userEl = document.getElementById('child-username');
          const passEl = document.getElementById('child-password');
          userEl.value = user;
          userEl.dispatchEvent(new Event('input', { bubbles: true }));
          passEl.value = pass;
          passEl.dispatchEvent(new Event('input', { bubbles: true }));
        }, creds.username, creds.password);
        await page.click('#child-login-form button[type="submit"]');
        await page.waitForSelector('#btn-logout:not([hidden])');
        await page.click('#btn-adult-back');
        await page.waitForSelector('#identity-surface[hidden]');
      }

      await enterAdventureFromHome(page);

      const uiState = await page.evaluate(() => ({
        lang: document.documentElement.lang,
        adventureVisible: !document.getElementById('view-aventura')?.hidden,
        phaseLabel: document.getElementById('adventure-phase-label')?.textContent?.trim() || '',
        exitLabel: document.getElementById('btn-adventure-exit')?.textContent?.trim() || '',
        activityText: document.getElementById('adventure-activity')?.textContent?.trim() || ''
      }));

      const shot = await saveEvidenceScreenshot(page, `req164-${profile}-${locale}`);

      const expectedUi = EXPECTED_LOCALE_UI[locale];
      const passed =
        uiState.lang === expectedUi.htmlLang &&
        uiState.adventureVisible === true &&
        uiState.phaseLabel === expectedUi.phaseLabel &&
        uiState.exitLabel === expectedUi.exitLabel &&
        uiState.activityText.length > 0;

      combinationResults.push({
        profile,
        locale,
        username,
        passed,
        frontendSha: candidateSha,
        screenshotPath: shot.filePath,
        screenshotSha256: shot.sha256,
        error: passed
          ? null
          : `Estado UI inválido en ${profile}:${locale} (lang=${uiState.lang}, phase=${uiState.phaseLabel}, exit=${uiState.exitLabel})`
      });
    }
  }

  const verdict = evaluateAcceptanceVerdicts({
    mode: MODE,
    frontendCandidateSha: candidateSha,
    combinations: combinationResults,
    apiReport,
    forbiddenRequests,
    commands: [
      MODE === 'staging' ? 'npm run test:req164:e2e:staging' : 'npm run test:req164:e2e'
    ],
    environment: {
      mode: MODE,
      baseUrl,
      apiBaseUrl
    }
  });

  console.log(
    `H04 Acceptance Verdicts [sha=${candidateSha}, apiSha=${verdict.apiServer.sha}, apiVersion=${verdict.apiServer.version}]: ` +
      `es-419=${verdict.localeVerdicts['es-419'].verdict}, ` +
      `pt-BR=${verdict.localeVerdicts['pt-BR'].verdict}, ` +
      `en-US=${verdict.localeVerdicts['en-US'].verdict}, ` +
      `GLOBAL=${verdict.globalVerdict}`
  );

  const reportPath = process.env.REQ164_REPORT_PATH || path.join(EVIDENCE_DIR, 'req164-acceptance-report.json');
  fs.writeFileSync(reportPath, `${JSON.stringify({
    command: 'npm run test:req164:e2e:staging',
    recordedAt: new Date().toISOString(),
    frontendSha: candidateSha,
    apiServer: verdict.apiServer,
    apiRoutes: apiReport.routes.map((route) => ({
      ...route,
      path: route.path
    })),
    browserApiResponses,
    combinations: combinationResults.map(({ profile, locale, passed, frontendSha, screenshotPath, screenshotSha256, error }) => ({
      profile, locale, passed, frontendSha, screenshotPath, screenshotSha256, error
    })),
    localeVerdicts: verdict.localeVerdicts,
    globalVerdict: verdict.globalVerdict,
    audioListeningCertified: false
  }, null, 2)}\n`);

  assert.deepEqual(forbiddenRequests, [], `Tráfico prohibido detectado: ${JSON.stringify(forbiddenRequests)}`);
  const successfulChildLogins = browserApiResponses.filter((response) =>
    response.method === 'POST' && response.path === '/api/v1/auth/child' && response.status === 200
  );
  assert.equal(
    successfulChildLogins.length,
    ACCEPTED_LOCALES.length * 2,
    'familia y colegio deben autenticarse en el navegador en los tres idiomas'
  );
  assert.equal(
    verdict.globalVerdict,
    'APTO',
    `Dictamen global no fue APTO: ${verdict.diagnostics.join('; ')}`
  );
});
