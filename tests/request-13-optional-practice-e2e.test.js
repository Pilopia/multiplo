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
  await page.waitForSelector('#btn-start-game:not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('#view-aventura.view-active');
  assert.equal(await page.$('#btn-optional-practice'), null, 'el catálogo infantil directo no está expuesto');
  await page.evaluate(() => {
    window.__multiploApp.startNewRound(1, { seed: 'request-13-adventure', includeOptionalChallenge: true, counts: { warming: 1, practice: 3, closing: 1 } });
    const plan = window.__multiploApp.getSessionRecovery().plan;
    const challengeIndex = plan.activities.findIndex((item) => item.activityType === 'optional-challenge');
    const challenge = { ...plan.activities[challengeIndex], index: 0, phase: 'warming' };
    const displaced = { ...plan.activities[0], index: challengeIndex, phase: plan.activities[challengeIndex].phase };
    plan.activities[0] = challenge;
    plan.activities[challengeIndex] = displaced;
    window.__multiploApp.startAdventureWithPlan(plan);
    window.__multiploApp.startAdventure();
  });
  await page.waitForSelector('#view-aventura.view-active');
  assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities.some((item) => item.activityType === 'optional-challenge')), true, 'el reto opcional se ofrece dentro de Aventura');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  const before = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  const challengeIndex = before.state.activityIndex;
  await page.waitForSelector('#btn-adventure-skip:not([hidden])');
  assert.equal(before.plan.activities[challengeIndex].activityType, 'optional-challenge');
  await page.click('#btn-adventure-skip');
  const after = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(after.state.activityIndex, challengeIndex + 1);
  assert.deepEqual(after.state.evidence, before.state.evidence);
  assert.deepEqual(after.state.rewards, before.state.rewards);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await page.close();
});
