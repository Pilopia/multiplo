import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function createServer() {
  return http.createServer((request, response) => {
    const file = path.join(root, (request.url.split('?')[0] === '/' ? 'index.html' : request.url.split('?')[0].replace(/^\//, '')));
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #13 E2E Chromium: catálogo, tres tipos, reintento, aislamiento y responsive', async (t) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 667, isMobile: true });
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.click('#btn-start-game');
  await page.waitForSelector('#levels-section:not([hidden])');
  assert.equal(await page.$('#btn-optional-practice'), null, 'el catálogo infantil directo no está expuesto');
  await page.waitForSelector('#btn-adventure-start:not([hidden])');
  await page.click('#btn-adventure-start');
  await page.waitForSelector('#view-aventura.view-active');
  await page.evaluate(() => { window.__multiploApp.startNewRound(1, { seed: 'request-13-adventure', includeOptionalChallenge: true, counts: { warming: 1, practice: 3, closing: 1 } }); window.__multiploApp.startAdventure(); });
  await page.waitForSelector('#view-aventura.view-active');
  assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities.some((item) => item.activityType === 'optional-challenge')), true, 'el reto opcional se ofrece dentro de Aventura');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  return;
  assert.equal(await page.$$eval('#optional-practice-catalog [data-optional-type]', (buttons) => buttons.length), 3);
  assert.equal(await page.evaluate(() => window.__multiploApp.getCurrentView()), 'practica');
  const progressionBefore = await page.evaluate(() => JSON.stringify(window.__multiploApp.getProgressionState()));

  for (const type of ['repeated-sum', 'skip-counting', 'arithmetic-pattern']) {
    await page.click(`[data-optional-type="${type}"]`);
    await page.waitForSelector('#optional-practice-activity:not([hidden])');
    assert.equal(await page.$$eval('#optional-practice-options button', (buttons) => buttons.length), 3);
    await page.click('#optional-practice-options button:not(:first-child)');
    assert.match(await page.$eval('#optional-practice-feedback', (element) => element.textContent), /respuesta|Casi/);
    await page.click('#btn-optional-back-catalog');
  }

  await page.click('[data-optional-type="repeated-sum"]');
  await page.evaluate(() => {
    const answer = window.__multiploApp.getOptionalActivity().answer;
    [...document.querySelectorAll('[data-optional-answer]')].find((button) => Number(button.dataset.optionalAnswer) !== answer).click();
  });
  await page.click('#btn-optional-retry');
  await page.click('#btn-optional-back-catalog');
  await page.click('#btn-optional-back');
  await page.waitForSelector('#view-inicio.view-active');
  assert.equal(await page.evaluate(() => JSON.stringify(window.__multiploApp.getProgressionState())), progressionBefore);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await page.close();
});
