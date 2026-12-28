import { openAdultsFromMap } from './world-map-entry-helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');

test('E2E local: invitado juega y la sincronización permanece apagada hasta acción adulta', async (t) => {
  const root = process.cwd(); const server = http.createServer((req, res) => { const pathname = decodeURI(req.url.split('?')[0]); const file = path.join(root, pathname === '/' ? 'index.html' : pathname.slice(1)); if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } const type = file.endsWith('.js') ? 'application/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html'; res.writeHead(200, { 'content-type': `${type}; charset=utf-8` }); fs.createReadStream(file).pipe(res); });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); const calls = []; await page.setRequestInterception(true); page.on('request', (request) => { if (request.url().startsWith('https://api.pilopia.com')) calls.push(request.url()); request.continue(); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await openAdultsFromMap(page);
  assert.equal(await page.$eval('#progress-sync-panel', (node) => node.hidden), true);
  assert.equal(calls.length, 0);
  await page.close();
});

test('E2E local: resume usa solo la ruta canónica y bloquea tráfico externo', async (t) => {
  const root = process.cwd();
  const observed = [];
  const server = http.createServer((req, res) => {
    const pathname = decodeURI(req.url.split('?')[0]);
    if (pathname === '/api/v1/progress/11111111-1111-4111-8111-111111111111/multiplo/sessions/resume') {
      observed.push({ method: req.method, url: req.url });
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ profileId: '11111111-1111-4111-8111-111111111111', productId: 'multiplo', sessionId: 'fixture-session-1', state: { questionIndex: 1 } }));
      return;
    }
    const file = path.join(root, pathname === '/' ? 'index.html' : pathname.slice(1));
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    const type = file.endsWith('.js') ? 'application/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html';
    res.writeHead(200, { 'content-type': `${type}; charset=utf-8` }); fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const localBase = `http://127.0.0.1:${server.address().port}`;
  const target = stagingUrl || localBase;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const external = [];
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(localBase) || request.url().startsWith(target) || request.url().startsWith('data:')) request.continue(); else if (/^https:\/\/fonts\.(googleapis\.com|gstatic\.com)\//.test(request.url())) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.goto(`${localBase}/`, { waitUntil: 'domcontentloaded' });
  const response = await page.evaluate(async (baseUrl) => {
    const { createProgressApi } = await import('/js/progress-sync.js');
    return createProgressApi({ baseUrl }).resumeSession('11111111-1111-4111-8111-111111111111', 'fixture-session-1');
  }, localBase);
  assert.equal(response.sessionId, 'fixture-session-1');
  assert.deepEqual(observed, [{ method: 'GET', url: '/api/v1/progress/11111111-1111-4111-8111-111111111111/multiplo/sessions/resume' }]);
  assert.deepEqual(external, []);
});
