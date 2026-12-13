import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();

test('Request 81 E2E: Chromium local recupera invitado en warming/practice/closing con red externa bloqueada', async (t) => {
  const serverRequests = [];
  const server = http.createServer((request, response) => {
    serverRequests.push(request.url);
    const filename = path.join(root, request.url === '/' ? 'index.html' : request.url.split('?')[0].replace(/^\//, ''));
    if (!fs.existsSync(filename) || fs.statSync(filename).isDirectory()) { response.writeHead(404); response.end(); return; }
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };
    response.writeHead(200, { 'Content-Type': types[path.extname(filename)] || 'application/octet-stream' });
    fs.createReadStream(filename).pipe(response);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  const externalRequests = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(`http://127.0.0.1:${server.address().port}`)) { externalRequests.push(url); request.abort(); } else request.continue();
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const { createSessionOrchestrator } = await import('/js/session-recovery.js');
    const plan = { version: 1, sessionId: 'qa-81-browser', seed: 'qa-81-fixed-seed', table: 2, activities: Array.from({ length: 4 }, (_, index) => ({ index, a: 2, b: index + 1, attempts: [], firstAttempt: null, hints: [], audio: true })), phases: ['warming', 'practice', 'reinforcement', 'closing'] };
    const phases = [];
    const first = createSessionOrchestrator({ storage: localStorage, namespace: 'guest' });
    first.start(plan);
    for (const phase of ['warming', 'practice', 'closing']) { first.transition(phase, { activityIndex: phase === 'warming' ? 0 : phase === 'practice' ? 2 : 3 }); phases.push(first.snapshot().state.phase); }
    const second = createSessionOrchestrator({ storage: localStorage, namespace: 'guest' });
    const recovered = second.recover();
    return { phases, recovered: recovered.status, phase: recovered.session.state.phase, seed: recovered.session.state.seed, complete: second.complete(), duplicateComplete: second.complete() };
  });
  assert.deepEqual(result.phases, ['warming', 'practice', 'closing']);
  assert.equal(result.recovered, 'recovered');
  assert.equal(result.phase, 'closing');
  assert.equal(result.seed, 'qa-81-fixed-seed');
  assert.equal(result.complete, true); assert.equal(result.duplicateComplete, false);
  assert.ok(externalRequests.length >= 1, 'la prueba debe observar y bloquear recursos externos');
  assert.ok(externalRequests.every((url) => url.startsWith('https://fonts.googleapis.com/')), 'no se permiten API, audio ni editoriales externas');
  assert.ok(serverRequests.some((url) => url === '/'));
  await page.close();
});
