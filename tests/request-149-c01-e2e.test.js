import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry, completeTabla1Commute, advanceUntilProductActivity } from './e2e-tabla1-helper.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
function server() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

async function resolveVisibleGrouping(page) {
  const previousIndex = await page.evaluate(() => window.__multiploApp.getSessionRecovery()?.state?.activityIndex);
  const grouping = await page.evaluate(() => { const session = window.__multiploApp.getSessionRecovery(); return session.plan.activities[session.state.activityIndex]; });
  for (let index = 0; index < grouping.payload.solution.groups.length; index += 1) {
    await page.select('#adventure-grouping-group-select', String(index));
    const current = await page.$eval('#adventure-grouping-items', (node) => Number(node.textContent));
    for (let count = current; count < grouping.payload.solution.groups[index]; count += 1) await page.click('#adventure-grouping-plus');
  }
  await page.click('#adventure-grouping-check');
  await page.$eval('#btn-adventure-next', (el) => el.scrollIntoView({ block: 'center' }));
  await page.click('#btn-adventure-next');
  await page.waitForFunction((index) => document.querySelector('#view-fin.view-active') || window.__multiploApp.getSessionRecovery()?.state?.activityIndex !== index, { timeout: 5000 }, previousIndex);
}

async function resolveVisibleRepeatedSum(page) {
  const previousIndex = await page.evaluate(() => window.__multiploApp.getSessionRecovery()?.state?.activityIndex);
  const payload = await page.evaluate(() => { const session = window.__multiploApp.getSessionRecovery(); return session.plan.activities[session.state.activityIndex].payload; });
  const value = payload.value ?? payload.options[0];
  for (let index = 0; index < payload.groups; index += 1) await page.click(`[data-repeated-sum-term="${value}"]`);
  await page.click('#adventure-repeated-sum-check');
  await page.$eval('#btn-adventure-next', (el) => el.scrollIntoView({ block: 'center' }));
  await page.click('#btn-adventure-next');
  await page.waitForFunction((index) => document.querySelector('#view-fin.view-active') || window.__multiploApp.getSessionRecovery()?.state?.activityIndex !== index, { timeout: 5000 }, previousIndex);
}

async function resolveVisibleActivity(page) {
  const previousIndex = await page.evaluate(() => window.__multiploApp.getSessionRecovery()?.state?.activityIndex);
  if (await page.$('.adventure-grouping-card')) { await resolveVisibleGrouping(page); return; }
  if (await page.$('[data-repeated-sum-term]')) { await resolveVisibleRepeatedSum(page); return; }
  if (await page.$('[data-repeated-sum-answer]')) {
    const value = await page.evaluate(() => {
      const session = window.__multiploApp.getSessionRecovery();
      const payload = session.plan.activities[session.state.activityIndex].payload;
      return payload.variant === 'completar' ? payload.value : payload.product;
    });
    await page.click(`[data-repeated-sum-answer="${value}"]`);
    await page.waitForFunction(() => !document.querySelector('#btn-adventure-next').disabled);
    await page.$eval('#btn-adventure-next', (el) => el.scrollIntoView({ block: 'center' }));
  await page.click('#btn-adventure-next');
    return;
  }
  const activity = await page.evaluate(() => {
    const session = window.__multiploApp.getSessionRecovery();
    const current = session.plan.activities[session.state.activityIndex];
    return { family: current.family, payload: current.payload, solution: current.solution };
  });
  if (await page.$('[data-b07-option="valid"]')) await page.click('[data-b07-option="valid"]');
  else if (activity.family === 'multiplicacion') await page.click(`[data-answer="${activity.solution}"]`);
  else if (activity.family === 'patrones') {
    const selector = activity.payload.variant === 'recognize-rule'
      ? `[data-pattern-rule="${activity.payload.rule}"]`
      : `[data-pattern-answer="${activity.payload.answer}"]`;
    await page.click(selector);
  } else if (activity.family === 'series-conteo') {
    if (activity.payload.direction === 'ascendente') await page.click(`[data-series-answer="${activity.payload.answer}"]`);
    else {
      const target = activity.payload.terms.map((term) => term === null ? activity.payload.answer : term);
      for (let position = 0; position < target.length; position += 1) {
        let terms = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent)));
        let current = terms.indexOf(target[position]);
        while (current > position) {
          await page.click(`[data-series-index="${current}"]`);
          await page.click(`.adventure-series-item:nth-child(${current + 1}) .btn-series-move:first-of-type`);
          current -= 1;
        }
      }
      await page.$eval('.adventure-series-check', (el) => el.click());
    }
  } else if (activity.family === 'memoria-asociacion') {
    for (const pair of activity.payload.pairs) {
      for (const card of pair.cards) await page.click(`[data-memory-card="${card.id}"]`);
    }
  } else throw new Error(`La actividad no expone un control visible resoluble: ${activity.family}/${activity.payload?.variant || activity.payload?.grade || 'unknown'}`);
  await page.waitForFunction(() => !document.querySelector('#btn-adventure-next').disabled);
  await page.$eval('#btn-adventure-next', (el) => el.scrollIntoView({ block: 'center' }));
  await page.click('#btn-adventure-next');
  await page.waitForFunction((index) => document.querySelector('#view-fin.view-active') || window.__multiploApp.getSessionRecovery()?.state?.activityIndex !== index, { timeout: 5000 }, previousIndex);
}

test('Request #149 Chromium local: agrupación obligatoria, reto omitible, cierre y navegación adulta', async (t) => {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument((seed) => {
    const uuid = () => seed;
    Object.defineProperty(Crypto.prototype, 'randomUUID', { configurable: true, value: uuid });
    Object.defineProperty(globalThis.crypto, 'randomUUID', { configurable: true, value: uuid });
    HTMLMediaElement.prototype.play = () => Promise.reject(new Error('audio-fallback'));
  }, 'req149-visible-seed-1');
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
  const soundToggle = await page.$('#btn-sound-toggle'); const soundBox = await soundToggle.boundingBox();
  await page.touchscreen.tap(soundBox.x + soundBox.width / 2, soundBox.y + soundBox.height / 2);
  await page.waitForSelector('#btn-start-game:not([disabled])'); await page.click('#btn-start-game'); await page.waitForSelector('#btn-welcome-continue:not([hidden])'); await page.click('#btn-welcome-continue'); await page.waitForSelector('#view-aventura.view-active');
  assert.equal(await page.$('#btn-grouping-practice'), null);
  assert.equal(await page.$('#btn-optional-practice'), null);
  assert.equal(await page.$('#btn-save-progress') !== null, true);
  await completeTabla1Entry(page);
  await completeTabla1Commute(page);
  await page.evaluate(() => { window.__multiploApp.startNewRound(2, { includeB10: true, optionalChallengePolicy: 'force' }); window.__multiploApp.navigateTo('aventura'); });
  if (!(await page.$('.adventure-grouping-card'))) {
    const act = await page.evaluate(() => { const s = window.__multiploApp.getSessionRecovery(); return s.plan.activities[s.state.activityIndex]; });
    const ans = act.payload?.options?.find?.((o) => o?.valid)?.id ?? act.payload?.product ?? act.payload?.answer ?? act.payload?.value ?? act.payload?.rule;
    const sel = `[data-answer="${ans}"], [data-series-option="${ans}"], [data-pattern-option="${ans}"], [data-repeated-sum-answer="${ans}"]`;
    if (ans !== undefined && (await page.$(sel))) {
      await page.$eval(sel, (el) => el.scrollIntoView({ block: 'center' }));
      await page.click(sel);
    }
    await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
    await page.$eval('#btn-adventure-next', (el) => el.scrollIntoView({ block: 'center' }));
  await page.click('#btn-adventure-next');
  }
  await page.waitForSelector('.adventure-grouping-card');
  assert.equal(await page.$eval('#adventure-activity', (node) => node.textContent.includes('Comprobar agrupación')), true);
  const before = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  await page.click('#btn-adventure-exit');
  await page.waitForSelector('#view-inicio.view-active');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([hidden]):not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('.adventure-grouping-card');
  const resumed = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(resumed.plan.seed, before.plan.seed);
  assert.equal(resumed.state.activityIndex, before.state.activityIndex);
  assert.deepEqual(resumed.state.evidence, before.state.evidence);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  await page.focus('#adventure-grouping-check'); await page.keyboard.press('Enter');
  const afterInvalid = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(afterInvalid.state.activityIndex, before.state.activityIndex);
  assert.equal(afterInvalid.state.evidence.length, before.state.evidence.length + 1);
  assert.equal(afterInvalid.state.evidence.at(-1).activityId, before.plan.activities[before.state.activityIndex].id);
  assert.equal(afterInvalid.state.evidence.at(-1).firstAttemptCorrect, false);
  assert.equal(afterInvalid.state.evidence.at(-1).accredited, false);
  assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), /iguales|conservamos/i);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  const payload = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[1].payload);
  for (let index = 0; index < payload.solution.groups.length; index += 1) {
    await page.select('#adventure-grouping-group-select', String(index));
    const current = await page.$eval('#adventure-grouping-items', (node) => Number(node.textContent));
    for (let count = current; count < payload.solution.groups[index]; count += 1) await page.click('#adventure-grouping-plus');
  }
  await page.click('#adventure-grouping-check');
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false, JSON.stringify(await page.evaluate(() => ({ state: window.__multiploApp.getAdventureAnswerState(), text: document.querySelector('#adventure-activity')?.textContent }))));
  await page.screenshot({ path: path.join(os.tmpdir(), `req149-grouping-${process.pid}.png`), fullPage: true });
  await page.$eval('#btn-adventure-next', (el) => el.scrollIntoView({ block: 'center' }));
  await page.click('#btn-adventure-next');
  for (let step = 0; step < 12 && !(await page.$('#btn-adventure-skip:not([hidden])')); step += 1) {
    await resolveVisibleActivity(page);
  }
  const challengeIndex = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex);
  const challenge = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex]);
  assert.equal(challenge.activityType, 'optional-challenge', JSON.stringify(await page.evaluate(() => { const s = window.__multiploApp.getSessionRecovery(); return { index: s.state.activityIndex, activities: s.plan.activities.map((item) => ({ index: item.index, phase: item.phase, family: item.family, type: item.activityType, reason: item.reason })) }; })));
  await page.waitForSelector('#btn-adventure-skip:not([hidden])');
  await page.waitForSelector('#btn-adventure-challenge-help');
  await page.click('#btn-adventure-challenge-help');
  assert.match(await page.$eval('.adventure-challenge-help', (node) => node.textContent), /omitir/i);
  const beforeSkip = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  await page.screenshot({ path: path.join(os.tmpdir(), `req149-challenge-${process.pid}.png`), fullPage: true });
  await page.click('#btn-adventure-skip');
  const afterSkip = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(afterSkip.state.activityIndex, challengeIndex + 1);
  assert.equal(afterSkip.state.evidence.length, beforeSkip.state.evidence.length);
  assert.deepEqual(afterSkip.state.rewards, beforeSkip.state.rewards);
  assert.deepEqual(afterSkip.state.domain, beforeSkip.state.domain);
  assert.equal(afterSkip.plan.seed, beforeSkip.plan.seed);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  await page.screenshot({ path: path.join(os.tmpdir(), `req149-after-skip-${process.pid}.png`), fullPage: true });
  for (let index = 0; index < 15 && await page.$('#view-aventura.view-active'); index += 1) {
    if (await page.$('#btn-adventure-skip:not([hidden])')) { await page.click('#btn-adventure-skip'); continue; }
    await resolveVisibleActivity(page);
  }
  await page.screenshot({ path: path.join(os.tmpdir(), `req149-closing-${process.pid}.png`), fullPage: true });
  assert.equal(await page.evaluate(() => window.__multiploApp.getCurrentView()), 'fin', JSON.stringify(await page.evaluate(() => { const s = window.__multiploApp.getSessionRecovery(); return { index: s?.state.activityIndex, activity: s?.plan.activities[s?.state.activityIndex], text: document.querySelector('#adventure-activity')?.textContent }; })));
  assert.equal(await page.$('#audio-status') !== null, true);
  assert.deepEqual(external, []);
  assert.equal(before.state.evidence.length, 1);
});
