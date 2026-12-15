import test from 'node:test';
import os from 'node:os';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
function server() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(response);
  });
}

test('Request #147 A03 E2E local: respuesta real, reintento, continuar idempotente y sin omisión ficticia', async (t) => {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const external = [];
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue();
    else if (/^https:\/\/fonts\.(googleapis\.com|gstatic\.com)\//.test(request.url())) request.abort();
    else { external.push(request.url()); request.abort(); }
  });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
  await page.click('#btn-start-game');
  await page.waitForFunction(() => !document.querySelector('#btn-welcome-continue').hidden || !document.querySelector('#levels-section').hidden);
  if (await page.$eval('#btn-welcome-continue', (node) => !node.hidden)) await page.click('#btn-welcome-continue');
  await page.waitForSelector('#btn-adventure-start:not([hidden])'); await page.click('#btn-adventure-start');
  await page.waitForSelector('#view-aventura.view-active');

  const first = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  const firstActivity = first.plan.activities[first.state.activityIndex];
  const wrong = firstActivity.payload.options.find((value) => value !== firstActivity.payload.product);
  await page.click(`[data-answer="${wrong}"]`);
  const afterWrong = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.evidence);
  assert.deepEqual(afterWrong.map(({ attempt, result, firstAttemptCorrect }) => ({ attempt, result, firstAttemptCorrect })), [{ attempt: 1, result: 'incorrect', firstAttemptCorrect: false }]);
  await page.click(`[data-answer="${firstActivity.payload.product}"]`);
  const afterCorrect = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.evidence);
  assert.deepEqual(afterCorrect.map(({ attempt, result, firstAttemptCorrect }) => ({ attempt, result, firstAttemptCorrect })), [
    { attempt: 1, result: 'incorrect', firstAttemptCorrect: false },
    { attempt: 2, result: 'correct', firstAttemptCorrect: false }
  ]);
  const indexBeforeContinue = (await page.evaluate(() => window.__multiploApp.getSessionRecovery())).state.activityIndex;
  await page.click('#btn-adventure-next');
  const indexAfterContinue = (await page.evaluate(() => window.__multiploApp.getSessionRecovery())).state.activityIndex;
  assert.equal(indexAfterContinue, indexBeforeContinue + 1);
  await page.click('#btn-adventure-next');
  assert.equal((await page.evaluate(() => window.__multiploApp.getSessionRecovery())).state.activityIndex, indexAfterContinue);

  for (let step = 0; step < 10; step += 1) {
    assert.equal(await page.$eval('#btn-adventure-skip', (node) => node.hidden), true);
    const choice = await page.evaluate(() => {
      const session = window.__multiploApp.getSessionRecovery();
      const activity = session.plan.activities[session.state.activityIndex];
      const expected = activity.payload.product ?? activity.payload.answer ?? activity.payload.value;
      const buttons = [...document.querySelectorAll('[data-answer], [data-series-answer]')];
      const match = buttons.find((button) => String(button.dataset.answer ?? button.dataset.seriesAnswer) === String(expected));
      return match ? (match.dataset.answer !== undefined ? `[data-answer="${match.dataset.answer}"]` : `[data-series-answer="${match.dataset.seriesAnswer}"]`) : null;
    });
    if (!choice) break;
    await page.click(choice);
    if (!(await page.$('#btn-adventure-next:not([disabled])'))) break;
    await page.click('#btn-adventure-next');
  }
  await page.screenshot({ path: path.join(os.tmpdir(), `request-147-a03-adventure-${process.pid}.png`), fullPage: true });
  assert.deepEqual(external, []);
});
