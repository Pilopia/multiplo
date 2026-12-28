import { openAdultsFromMap } from './world-map-entry-helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const profileId = '11111111-1111-4111-8111-111111111111';
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');

test('Request #154 Chromium: área adulta importa una sola vez desde la UI', async (t) => {
  const root = process.cwd();
  let importCalls = 0;
  let releaseImport;
  const server = http.createServer((request, response) => {
    const pathname = decodeURI((request.url || '/').split('?')[0]);
    if (pathname.startsWith('/api/')) {
      response.setHeader('access-control-allow-origin', request.headers.origin || '*');
      response.setHeader('access-control-allow-credentials', 'true');
      response.setHeader('access-control-allow-headers', 'content-type, x-csrf-token, authorization');
      response.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
      if (request.method === 'OPTIONS') { response.writeHead(204); response.end(); return; }
    }
    if (pathname === '/api/v1/auth/csrf') {
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ csrfToken: 'synthetic-csrf' }));
      return;
    }
    if (pathname === '/api/v1/auth/refresh') {
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ accessToken: 'synthetic-adult-token', csrfToken: 'synthetic-csrf', expiresIn: 3600 }));
      return;
    }
    if (pathname === '/api/v1/profiles') {
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ profiles: [{ id: profileId, identifier: 'Perfil sintético', createdAt: '2026-12-16T12:00:00Z' }] }));
      return;
    }
    if (pathname === `/api/v1/progress/${profileId}/multiplo/import`) {
      importCalls += 1;
      let body = '';
      request.on('data', (chunk) => { body += chunk; });
      request.on('end', async () => {
        assert.equal(JSON.parse(body).consent, true);
        await new Promise((resolve) => { releaseImport = resolve; });
        response.writeHead(200, { 'content-type': 'application/json' });
        response.end(JSON.stringify({ imported: 1, duplicates: 0, rejected: 0 }));
      });
      return;
    }
    const file = path.resolve(root, pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, ''));
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const type = file.endsWith('.js') ? 'application/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html';
    response.writeHead(200, { 'content-type': `${type}; charset=utf-8` });
    fs.createReadStream(file).pipe(response);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const localBase = `http://127.0.0.1:${server.address().port}`;
  const target = stagingUrl || localBase;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const external = [];
  const artifactDir = path.join(os.tmpdir(), `multiplo-request-154-${process.pid}`);
  fs.mkdirSync(artifactDir, { recursive: true });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });

  const page = await browser.newPage();
  await page.evaluateOnNewDocument((baseUrl) => { window.__MULTIPLO_API_BASE_URL__ = baseUrl; }, localBase);
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith('https://api.pilopia.com/')) request.continue({ url: `${localBase}${new URL(request.url()).pathname}` });
    else if (request.url().startsWith(target) || request.url().startsWith('data:')) request.continue();
    else if (/^https:\/\/fonts\.(googleapis\.com|gstatic\.com)\//.test(request.url())) request.abort();
    else { external.push(request.url()); request.abort(); }
  });
  await page.goto(`${target}/`, { waitUntil: 'domcontentloaded' });
  await openAdultsFromMap(page);
  await page.evaluate((id) => {
    sessionStorage.setItem('multiplo_auth_state', 'sesion-activa');
    localStorage.setItem(`multiplo_progress_outbox_v1_profile:${id}`, JSON.stringify({ version: 1, pending: [{ idempotencyKey: 'event-0001', eventType: 'attempt', evidenceVersion: 'learning-history-v1', payload: { activity: 'table-2', competency: 'factor-3', first_attempt: true }, source: 'learning-history', occurredAtUtc: '2026-12-16T12:00:00.000Z', enqueuedAtUtc: '2026-12-16T12:00:00.000Z', attempts: 0, status: 'pending' }], rejected: [] }));
  }, profileId);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await openAdultsFromMap(page);
  await page.waitForSelector('#adult-profiles:not([hidden])');
  await page.click(`[data-profile-id="${profileId}"]`);
  await page.click('#btn-enable-progress-sync');
  const importButton = await page.$('#btn-import-progress');
  await importButton.click();
  await page.waitForFunction(() => document.querySelector('#btn-import-progress')?.disabled === true);
  await importButton.click();
  assert.equal(importCalls, 1);
  await page.screenshot({ path: path.join(artifactDir, 'import-in-flight.png'), fullPage: true });
  assert.match(await page.$eval('#progress-sync-status', (node) => node.textContent), /Importación en curso/);
  releaseImport();
  await page.waitForFunction(() => /Importación completada/.test(document.querySelector('#progress-sync-status')?.textContent || ''));
  assert.match(await page.$eval('#progress-sync-status', (node) => node.textContent), /Pendientes: 0/);
  await page.screenshot({ path: path.join(artifactDir, 'import-complete.png'), fullPage: true });
  assert.deepEqual(external, []);
  assert.equal(importCalls, 1);
});
