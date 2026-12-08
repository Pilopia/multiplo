import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function server() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

test('M09 E2E local: semilla estable, variación, almacenamiento tolerante y responsive', async (t) => {
  const httpServer = server();
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  const unexpectedPublicRequests = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (!request.url().startsWith(base) && !request.url().startsWith('data:')) {
      // La página declara Google Fonts como mejora opcional; se aborta localmente.
      // Cualquier otro destino público sería una regresión del contrato offline/local.
      if (!request.url().startsWith('https://fonts.googleapis.com/') && !request.url().startsWith('https://fonts.gstatic.com/')) unexpectedPublicRequests.push(request.url());
      request.abort();
    }
    else request.continue();
  });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const first = await page.evaluate(() => {
    window.__multiploApp.startNewRound(1, { seed: 'browser-fixture-16' });
    const round = window.__multiploApp.getQuestionRound();
    return { plan: round.plan, questions: round.questions.map(({ a, b, modalidad, source, alternatives }) => ({ a, b, modalidad, source, alternatives })) };
  });
  assert.equal(first.plan.seed, 'browser-fixture-16');
  assert.equal(first.questions.length, 4);
  assert.equal(await page.evaluate(() => localStorage.getItem('multiplo_activity_plan_v1') !== null), true);
  const second = await page.evaluate(() => {
    window.__multiploApp.startNewRound(1, { seed: 'browser-fixture-16' });
    return window.__multiploApp.getQuestionRound().questions.map(({ a, b, modalidad, source, alternatives }) => ({ a, b, modalidad, source, alternatives }));
  });
  assert.deepEqual(second, first.questions);
  await page.setViewport({ width: 375, height: 667 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  assert.deepEqual(unexpectedPublicRequests, [], 'la prueba no debe llamar servicios públicos');
  await page.close();
});
