import { enterAppleWorld } from './world-map-entry-helpers.js';
import test from 'node:test';
import os from 'node:os';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry, advanceUntilProductActivity } from './e2e-tabla1-helper.js';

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
  await enterAppleWorld(page);
  await page.waitForSelector('#view-aventura.view-active');
  await completeTabla1Entry(page);
  await advanceUntilProductActivity(page);

  const first = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  const firstActivity = first.plan.activities[first.state.activityIndex];
  const beforeCount = first.state.evidence.length;
  const wrongOpt = await page.$eval('.mm-choice [data-answer]:not([data-answer="' + firstActivity.payload.product + '"])', (el) => Number(el.dataset.answer)).catch(() => firstActivity.payload.options.find((opt) => (typeof opt === 'object' ? !opt.valid : opt !== firstActivity.payload.product)));
  const rightOpt = firstActivity.payload.options.find((opt) => (typeof opt === 'object' ? opt.valid : opt === firstActivity.payload.product));
  const wrong = typeof wrongOpt === 'object' ? wrongOpt.id : wrongOpt;
  const right = typeof rightOpt === 'object' ? rightOpt.id : rightOpt;
  await page.click(`[data-answer="${wrong}"]`);
  const afterWrong = await page.evaluate((n) => window.__multiploApp.getSessionRecovery().state.evidence.slice(n), beforeCount);
  assert.deepEqual(afterWrong.map(({ attempt, result, firstAttemptCorrect }) => ({ attempt, result, firstAttemptCorrect })), [{ attempt: 1, result: 'incorrect', firstAttemptCorrect: false }]);
  await page.click(`[data-answer="${right}"]`);
  const afterCorrect = await page.evaluate((n) => window.__multiploApp.getSessionRecovery().state.evidence.slice(n), beforeCount);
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
    if (!(await page.$('#view-aventura.view-active'))) break;
    const meta = await page.evaluate(() => {
      const s = window.__multiploApp.getSessionRecovery();
      const act = s?.plan?.activities?.[s?.state?.activityIndex];
      return {
        index: s?.state?.activityIndex ?? -1,
        isOptional: Boolean(act && (act.optional === true || act.activityType === 'optional-challenge'))
      };
    });
    const skipVisible = await page.$eval('#btn-adventure-skip', (node) => !node.hidden);
    assert.equal(skipVisible, meta.isOptional, 'La visibilidad de #btn-adventure-skip debe coincidir exactamente con el plan');
    if (meta.isOptional) {
      await page.click('#btn-adventure-skip');
      await page.waitForFunction((prev) => window.__multiploApp.getSessionRecovery()?.state?.activityIndex !== prev || document.querySelector('#view-fin.view-active'), {}, meta.index);
      continue;
    }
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

test('Request #147 A03 E2E reproducible: semilla req147-opt-0 activa reto opcional, lo omite y alcanza obligatorio posterior', async (t) => {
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
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('multiplo_tabla1_coverage_v1_guest', JSON.stringify({
      version: 1,
      namespace: 'guest',
      introCompleted: true,
      commuteCompleted: true,
      coveredFactors: []
    }));
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    window.__multiploApp.startAdventure(1, {
      seed: 'req147-opt-0',
      includeB10: true,
      includeTabla1Scene: true,
      optionalChallengePolicy: 'deterministic',
      counts: { warming: 1, practice: 6, closing: 1 }
    });
  });
  await page.waitForSelector('#view-aventura.view-active');

  let skippedOptional = false;
  let reachedRequiredAfterOptional = false;
  for (let step = 0; step < 10; step += 1) {
    if (!(await page.$('#view-aventura.view-active'))) break;
    const meta = await page.evaluate(() => {
      const s = window.__multiploApp.getSessionRecovery();
      const act = s?.plan?.activities?.[s?.state?.activityIndex];
      return {
        index: s?.state?.activityIndex ?? -1,
        isOptional: Boolean(act && (act.optional === true || act.activityType === 'optional-challenge'))
      };
    });
    const skipVisible = await page.$eval('#btn-adventure-skip', (node) => !node.hidden);
    assert.equal(skipVisible, meta.isOptional, 'La visibilidad de #btn-adventure-skip debe coincidir exactamente con el plan');
    if (meta.isOptional) {
      await page.click('#btn-adventure-skip');
      await page.waitForFunction((prev) => window.__multiploApp.getSessionRecovery()?.state?.activityIndex !== prev, {}, meta.index);
      assert.equal(await page.evaluate(() => window.scrollY), 0,
        'La actividad siguiente empieza arriba y la cabecera fija no tapa sus controles');
      skippedOptional = true;
      continue;
    }
    if (skippedOptional) reachedRequiredAfterOptional = true;
    assert.equal(await page.$eval('#btn-adventure-skip', (node) => node.hidden), true);
    const choice = await page.evaluate(() => {
      const session = window.__multiploApp.getSessionRecovery();
      const activity = session.plan.activities[session.state.activityIndex];
      const expected = activity.payload.product ?? activity.payload.answer ?? activity.payload.value;
      return `[data-answer="${expected}"]`;
    });
    await page.click(choice);
    await page.waitForSelector('#btn-adventure-next:not([disabled])');
    await page.click('#btn-adventure-next');
  }
  assert.equal(skippedOptional, true, 'La semilla req147-opt-0 debe activar y omitir un reto opcional');
  assert.equal(reachedRequiredAfterOptional, true, 'Debe alcanzar y resolver un reto obligatorio después de omitir el opcional');
  assert.deepEqual(external, []);
});
