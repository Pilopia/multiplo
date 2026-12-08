import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function startServer() {
  return http.createServer((request, response) => {
    const requested = request.url === '/' ? '/index.html' : request.url.split('?')[0];
    const file = path.join(root, requested.replace(/^\//, ''));
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

async function openQuestion(page) {
  await page.evaluate(() => {
    localStorage.clear();
    window.__multiploApp.startNewRound(1, { bValues: [1, 2, 3, 4], modalities: [4, 2, 3, 5], randomFn: () => 0 });
    window.__multiploApp.navigateTo('aprende', { speak: false });
  });
  await page.click('#btn-aprende-continue');
  await page.waitForSelector('#view-juego.view-active');
}

test('Request #14 E2E local: pistas repetibles, audio fallido y responsive sin red pública', async (t) => {
  const server = startServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  const publicRequests = [];
  page.on('request', (request) => { if (!request.url().startsWith(`http://127.0.0.1:${server.address().port}`)) publicRequests.push(request.url()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await openQuestion(page);

  await page.click('#btn-juego-hint');
  const first = await page.evaluate(() => ({
    q: window.__multiploApp.getCurrentQuestion(),
    text: document.querySelector('#juego-feedback-box').textContent,
    groups: document.querySelectorAll('#juego-groups-container .item-group').length
  }));
  assert.equal(first.q.hintLevel, 1);
  assert.equal(first.groups, first.q.a);
  assert.doesNotMatch(first.text, new RegExp(String(first.q.product)));
  await page.click('#btn-juego-sound');
  const repeated = await page.evaluate(() => window.__multiploApp.getCurrentQuestion().hintLevel);
  assert.equal(repeated, 1, 'repetir voz no consume otra pista');
  await page.click('#btn-juego-hint');
  const second = await page.evaluate(() => ({ level: window.__multiploApp.getCurrentQuestion().hintLevel, text: document.querySelector('#juego-feedback-box').textContent }));
  assert.equal(second.level, 2);
  assert.match(second.text, /hueco/);
  await page.click('#btn-juego-hint');
  const full = await page.evaluate(() => { const q = window.__multiploApp.getCurrentQuestion(); return { level: q.hintLevel, product: q.product, text: document.querySelector('#juego-feedback-box').textContent }; });
  assert.equal(full.level, 3);
  assert.match(full.text, new RegExp(String(full.product)));

  await page.evaluate(() => window.__multiploApp.toggleSound());
  await page.click('#btn-juego-hint');
  assert.equal(await page.evaluate(() => window.__multiploApp.getCurrentQuestion().hintLevel), 3);
  assert.equal(publicRequests.some((url) => url.includes('api.pilopia.com')), false, 'el flujo de pistas no llama la API pública');

  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    const layout = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, client: document.documentElement.clientWidth, hintText: document.querySelector('#btn-juego-hint').textContent }));
    assert.ok(layout.width <= layout.client, `sin overflow en ${viewport.width}x${viewport.height}`);
    assert.match(layout.hintText, /Pista/);
  }
  await page.close();
});
