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
    response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #18 E2E local: reto opcional, ayuda, recuperación y aislamiento', async (t) => {
  const httpServer = server();
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (!request.url().startsWith(base) && !request.url().startsWith('data:')) { if (!request.url().startsWith('https://fonts.googleapis.com/') && !request.url().startsWith('https://fonts.gstatic.com/')) external.push(request.url()); request.abort(); } else request.continue(); });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const before = await page.evaluate(() => {
    window.__multiploApp.startNewRound(1, { seed: 'e2e-transition-18' });
    const progression = window.__multiploApp.getProgressionState();
    window.__multiploApp.navigateTo('fin');
    window.__multiploApp.startTransitionChallenge();
    return { progression, challenge: window.__multiploApp.getTransitionChallenge(), state: window.__multiploApp.getTransitionState() };
  });
  assert.equal(before.challenge.activities.length, 4);
  assert.equal(before.state.activityIndex, 0);
  await page.click('#btn-transition-help');
  assert.notEqual(await page.$eval('#transition-challenge-feedback', (node) => node.textContent), '');
  await page.focus('#btn-transition-abandon');
  await page.keyboard.press('Enter');
  assert.equal(await page.$eval('#transition-challenge-activity', (node) => node.hidden), true);
  await page.evaluate(() => window.__multiploApp.startTransitionChallenge());
  for (let index = 0; index < 4; index += 1) {
    const answer = await page.evaluate(() => {
      const state = window.__multiploApp.getTransitionState();
      const activity = window.__multiploApp.getTransitionChallenge().activities[state.activityIndex];
      return activity.answer;
    });
    await page.evaluate((value) => {
      [...document.querySelectorAll('#transition-challenge-options button')].find((button) => Number(button.textContent) === value)?.click();
    }, answer);
  }
  assert.equal(await page.evaluate(() => window.__multiploApp.getTransitionState().status), 'completed');
  assert.deepEqual(await page.evaluate(() => window.__multiploApp.getProgressionState()), before.progression);
  await page.setViewport({ width: 360, height: 800 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  assert.deepEqual(external, []);
});
