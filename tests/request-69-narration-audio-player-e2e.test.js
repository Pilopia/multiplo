import { selectGameLanguage } from './world-map-entry-helpers.js';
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
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.json': 'application/json' };
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #69 E2E local: cambio de locale cancela voz antes de continuar la transición', async (t) => {
  const httpServer = server();
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const external = [];
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) { request.abort(); return; }
    if (!request.url().startsWith(base) && !request.url().startsWith('data:')) { external.push(request.url()); request.abort(); } else request.continue();
  });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForFunction(() => window.__multiploApp?.guide);
  assert.deepEqual(pageErrors, [], `errores de página: ${JSON.stringify(pageErrors)}`);
  await selectGameLanguage(page, 'es-419');
  await page.evaluate(() => {
    const audio = { paused: false, currentTime: 0, pause() { this.paused = true; } };
    window.__multiploApp.guide.currentAudio = audio;
    window.__multiploApp.guide.setState('hablando');
    window.__syntheticNarration = audio;
  });
  const before = await page.evaluate(() => ({ active: Boolean(window.__multiploApp.guide.currentAudio), view: window.__multiploApp.getCurrentView() }));
  await selectGameLanguage(page, 'en-US');
  const after = await page.evaluate(() => ({ active: Boolean(window.__multiploApp.guide.currentAudio), paused: window.__syntheticNarration.paused, lang: document.documentElement.lang, view: window.__multiploApp.getCurrentView() }));
  assert.equal(before.active, true);
  assert.equal(after.active, false);
  assert.equal(after.paused, true);
  assert.equal(after.lang, 'en-US');
  assert.equal(after.view, before.view);
  assert.deepEqual(external, []);
});
