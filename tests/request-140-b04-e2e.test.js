import test from 'node:test';
import os from 'node:os';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry, completeTabla1Commute } from './e2e-tabla1-helper.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
function server() { return http.createServer((request, response) => { const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; } response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' }); fs.createReadStream(file).pipe(response); }); }

async function tap(page, selector) {
  const box = await page.$eval(selector, (node) => { const rect = node.getBoundingClientRect(); return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }; });
  await page.touchscreen.tap(box.x, box.y);
}

async function nextEnabled(page) { return page.$eval('#btn-adventure-next', (node) => !node.disabled); }

async function waitForAdventureAdvance(page, previousIndex) {
  try {
    await page.waitForFunction((index) => document.querySelector('#view-fin.view-active') || window.__multiploApp.getSessionRecovery()?.state?.activityIndex !== index, { timeout: 5000 }, previousIndex);
  } catch (error) {
    const state = await page.evaluate(() => ({ index: window.__multiploApp.getSessionRecovery()?.state?.activityIndex, current: window.__multiploApp.getSessionRecovery()?.plan?.activities[window.__multiploApp.getSessionRecovery()?.state?.activityIndex]?.id, skip: !document.querySelector('#btn-adventure-skip')?.hidden }));
    throw new Error(`${error.message}; previousIndex=${previousIndex}; state=${JSON.stringify(state)}`);
  }
}

async function startFromVisiblePlay(page) {
  if (await page.$('#btn-start-game:not([hidden])')) { await page.waitForSelector('#btn-start-game:not([disabled])'); await page.click('#btn-start-game'); await page.waitForSelector('#btn-welcome-continue:not([hidden])'); await page.click('#btn-welcome-continue'); }
  await page.waitForSelector('#view-aventura.view-active');
  await completeTabla1Entry(page);
}

async function advanceVisibleActivity(page) {
  const previousIndex = await page.evaluate(() => window.__multiploApp.getSessionRecovery()?.state?.activityIndex);
  if (await page.$('.adventure-grouping-card')) {
    const target = await page.evaluate(() => {
      const index = window.__multiploApp.getSessionRecovery().state.activityIndex;
      const payload = window.__multiploApp.getSessionRecovery().plan.activities[index].payload;
      return { groups: payload.a, value: payload.b };
    });
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const counts = await page.$$eval('.grouping-group', (nodes) => nodes.map((node) => Number(node.getAttribute('aria-label').match(/(\d+) manzanas/)[1])));
      if (counts.length === target.groups && counts.every((count) => count === target.value)) break;
      if (await page.$('#adventure-grouping-plus')) {
        const group = counts.findIndex((count) => count < target.value);
        await page.select('#adventure-grouping-group-select', String(group)); await page.click('#adventure-grouping-plus');
      } else if (await page.$('#adventure-grouping-transfer')) {
        const source = counts.findIndex((count) => count > target.value);
        const destination = counts.findIndex((count) => count < target.value);
        await page.select('#adventure-grouping-group-select', String(source)); await page.select('#adventure-grouping-transfer-target', String(destination)); await page.click('#adventure-grouping-transfer');
      } else break;
    }
    await page.click('#adventure-grouping-check');
    if (await nextEnabled(page)) { await page.click('#btn-adventure-next'); await waitForAdventureAdvance(page, previousIndex); return; }
  }
  if (await page.$('.tabla1-commute-scene')) {
    await completeTabla1Commute(page);
    await waitForAdventureAdvance(page, previousIndex);
    return;
  }
  if (await page.$('.adventure-memory-card')) {
    const pairs = await page.evaluate(() => {
      const index = window.__multiploApp.getSessionRecovery().state.activityIndex;
      return window.__multiploApp.getSessionRecovery().plan.activities[index].payload.pairs
        .map((pair) => pair.cards.map((card) => card.id));
    });
    for (const [first, second] of pairs) {
      await page.click(`[data-memory-card="${first}"]`);
      await page.click(`[data-memory-card="${second}"]`);
    }
    assert.equal(await nextEnabled(page), true, 'La memoria debe aceptar las parejas visibles');
    await page.click('#btn-adventure-next'); await waitForAdventureAdvance(page, previousIndex); return;
  }
  if (await page.$('.adventure-pattern-card')) {
    const correct = await page.evaluate(() => {
      const index = window.__multiploApp.getSessionRecovery().state.activityIndex;
      const activity = window.__multiploApp.getSessionRecovery().plan.activities[index];
      return activity.payload.variant === 'recognize-rule' ? activity.payload.rule : String(activity.payload.answer);
    });
    const attribute = await page.$eval('.adventure-pattern-card', (node) => node.dataset.variant === 'recognize-rule' ? 'patternRule' : 'patternAnswer');
    const selector = attribute === 'patternRule' ? '[data-pattern-rule]' : '[data-pattern-answer]';
    const values = await page.$$eval(selector, (nodes) => nodes.map((node) => node.dataset.patternRule || node.dataset.patternAnswer));
    for (const value of [correct, ...values.filter((value) => value !== correct)]) {
      await page.click(`[data-${attribute === 'patternRule' ? 'pattern-rule' : 'pattern-answer'}="${value}"]`);
      if (await nextEnabled(page)) break;
    }
    assert.equal(await nextEnabled(page), true, 'La variante de patrón debe aceptar la solución visible');
    await page.click('#btn-adventure-next'); await waitForAdventureAdvance(page, previousIndex); return;
  }
  if (await page.$('#btn-adventure-skip:not([hidden])')) { await page.click('#btn-adventure-skip'); await waitForAdventureAdvance(page, previousIndex); return; }
  if (await nextEnabled(page)) { await page.click('#btn-adventure-next'); await waitForAdventureAdvance(page, previousIndex); return; }
  const answerButtons = await page.$$('[data-answer], [data-series-answer]');
  for (let index = 0; index < answerButtons.length; index += 1) {
    const currentButtons = await page.$$('[data-answer], [data-series-answer]');
    await currentButtons[index].click();
    if (await nextEnabled(page)) break;
  }
  if (!(await nextEnabled(page)) && await page.$('.adventure-series-check')) {
    const expected = await page.evaluate(() => {
      const index = window.__multiploApp.getSessionRecovery().state.activityIndex;
      const payload = window.__multiploApp.getSessionRecovery().plan.activities[index].payload;
      return payload.terms.map((term) => term ?? payload.answer);
    });
    for (let target = 0; target < expected.length; target += 1) {
      let current = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent)));
      let from = current.indexOf(expected[target]);
      while (from > target) {
        await page.click(`[data-series-index="${from}"]`);
        await page.click(`.adventure-series-item:nth-child(${from + 1}) .btn-series-move:first-child`);
        current = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent)));
        from = current.indexOf(expected[target]);
      }
      while (from < target) {
        await page.click(`[data-series-index="${from}"]`);
        await page.click(`.adventure-series-item:nth-child(${from + 1}) .btn-series-move:last-child`);
        current = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent)));
        from = current.indexOf(expected[target]);
      }
    }
    await page.click('.adventure-series-check');
  }
  if (!(await nextEnabled(page))) {
    const state = await page.evaluate(() => ({ index: window.__multiploApp.getSessionRecovery()?.state?.activityIndex, activity: window.__multiploApp.getSessionRecovery()?.plan?.activities[window.__multiploApp.getSessionRecovery()?.state?.activityIndex], html: document.querySelector('#adventure-activity')?.textContent }));
    throw new Error(`La actividad visible no pudo avanzar con controles observables: ${JSON.stringify(state)}`);
  }
  await page.click('#btn-adventure-next'); await waitForAdventureAdvance(page, previousIndex);
}

test('Request #140 B04 E2E local: completa, construye y asocia desde Jugar / Continuar sin red externa', async (t) => {
  const httpServer = stagingUrl ? null : server(); if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = []; await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (request.url().startsWith('https://fonts.googleapis.com/') || request.url().startsWith('https://fonts.gstatic.com/')) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.setViewport({ width: 768, height: 1024 }); await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
  const found = new Set();
  await startFromVisiblePlay(page);
  for (let activity = 0; activity < 13 && await page.$('#view-aventura.view-active'); activity += 1) {
      if (!(await page.$('.adventure-repeated-sum-card'))) { await advanceVisibleActivity(page); continue; }
      const variant = await page.$eval('.adventure-repeated-sum-card', (node) => node.dataset.variant); found.add(variant);
      if (variant === 'completar' || variant === 'asociar') {
        const values = await page.$$eval('[data-repeated-sum-answer]', (nodes) => nodes.map((node) => node.dataset.repeatedSumAnswer));
        for (const [index, value] of values.entries()) {
          await tap(page, `[data-repeated-sum-answer="${value}"]`);
          await page.waitForFunction(() => window.__multiploApp.getAdventureAnswerState()?.status !== 'pending');
          if (await nextEnabled(page)) break;
          assert.equal(index < values.length - 1, true, `La variante ${variant} debe ofrecer la solución visible`);
        }
      } else {
        const groups = Number((await page.$eval('.adventure-prompt', (node) => node.textContent)).match(/(\d+) términos/)[1]);
        const values = await page.$$eval('[data-repeated-sum-term]', (nodes) => nodes.map((node) => node.dataset.repeatedSumTerm));
        for (const value of values) {
          for (let count = 0; count < groups; count += 1) { await page.focus(`[data-repeated-sum-term="${value}"]`); await page.keyboard.press('Enter'); }
          await page.click('#adventure-repeated-sum-check');
          if (await nextEnabled(page)) break;
          const remove = '#adventure-activity button.btn-secondary';
          for (let count = 0; count < groups; count += 1) await page.click(remove);
        }
      }
      assert.equal(await nextEnabled(page), true, `La variante ${variant} debe aceptar la acción visible correcta`);
      await page.screenshot({ path: path.join(os.tmpdir(), `request-140-b04-${variant}-${process.pid}.png`), fullPage: true });
      const previousIndex = await page.evaluate(() => window.__multiploApp.getSessionRecovery()?.state?.activityIndex);
      await page.click('#btn-adventure-next'); await waitForAdventureAdvance(page, previousIndex);
  }
  if (await page.$('#view-fin.view-active')) await page.click('#btn-fin-home');
  else if (await page.$('#view-aventura.view-active')) await page.click('#btn-adventure-exit');
  assert.deepEqual([...found].sort(), ['asociar', 'completar', 'construir']); assert.deepEqual(external, []);
});
