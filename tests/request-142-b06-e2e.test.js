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
function server() { return http.createServer((request, response) => { const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; } response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' }); fs.createReadStream(file).pipe(response); }); }

async function advanceBeforeMemory(page) {
  for (let guard = 0; guard < 60; guard += 1) {
    const family = await page.evaluate(() => window.__multiploApp.getSessionRecovery()?.plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex]?.family);
    if (family === 'memoria-asociacion') return;
    if (await page.$('.adventure-grouping-card')) {
      const target = await page.evaluate(() => { const s = window.__multiploApp.getSessionRecovery(); const p = s.plan.activities[s.state.activityIndex].payload; return { groups: p.a, value: p.b }; });
      for (let group = 0; group < target.groups; group += 1) {
        await page.select('#adventure-grouping-group-select', String(group));
        const current = await page.$eval('#adventure-grouping-items', (node) => Number(node.textContent));
        for (let count = current; count < target.value; count += 1) await page.click('#adventure-grouping-plus');
      }
      await page.click('#adventure-grouping-check'); await page.click('#btn-adventure-next'); continue;
    }
    const skip = await page.$('#btn-adventure-skip:not([hidden])');
    if (skip) { await page.click('#btn-adventure-skip'); continue; }
    const next = await page.$('#btn-adventure-next:not([disabled])');
    if (next) { await page.click('#btn-adventure-next'); continue; }
    const answer = await page.evaluate(() => {
      const session = window.__multiploApp.getSessionRecovery();
      const activity = session.plan.activities[session.state.activityIndex];
      return activity.payload.product ?? activity.payload.answer ?? null;
    });
    const choices = await page.$$('[data-answer], [data-series-answer], [data-pattern-answer], [data-pattern-rule]');
    if (answer !== null) {
      const selector = `[data-answer="${answer}"], [data-series-answer="${answer}"], [data-pattern-answer="${answer}"]`;
      if (await page.$(selector)) await page.click(selector); else if (choices[0]) await choices[0].click();
    } else if (choices[0]) await choices[0].click();
    else throw new Error('No hay acción visible para avanzar hasta B06.');
  }
  throw new Error('B06 no apareció en el plan de Aventura.');
}

async function tap(page, selector) {
  const box = await page.$eval(selector, (node) => { const rect = node.getBoundingClientRect(); return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }; });
  await page.touchscreen.tap(box.x, box.y);
}

test('Request #142 B06 E2E local: incompatible antes de compatible, teclado/toque/clic y responsive', async (t) => {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else { external.push(request.url()); request.abort(); } });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    const { generateAdventurePlan } = await import('/js/adventure-orchestrator.js');
    const { generateCatalogActivity } = await import('/js/activity-catalog.js');
    const plan = generateAdventurePlan({ seed: 'b06-e2e', sessionId: 'b06-e2e', table: 3, includeMemory: true, counts: { warming: 1, practice: 4, closing: 1 } });
    const memory = generateCatalogActivity({ family: 'memoria-asociacion', templateId: 'memoria-asociacion-template-1', seed: 'b06-e2e:memory' });
    plan.activities[1] = { ...plan.activities[1], ...memory, index: 1, phase: 'practice', family: 'memoria-asociacion', interaction: 'memory-association-v1', kind: 'practice', activityType: 'required', optional: false, evaluable: true };
    window.__multiploApp.startAdventureWithPlan(plan);
    window.__multiploApp.startAdventure();
  });
  await page.waitForSelector('#view-aventura.view-active'); await advanceBeforeMemory(page); await page.waitForSelector('.adventure-memory-card');
  const details = await page.evaluate(() => { const session = window.__multiploApp.getSessionRecovery(); const activity = session.plan.activities[session.state.activityIndex]; return { pairs: activity.payload.pairs.map((pair) => pair.cards.map((card) => card.id)), cards: activity.payload.cards.map((card) => card.id) }; });
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  const first = details.pairs[0][0]; const incompatible = details.cards.find((id) => !details.pairs[0].includes(id));
  await tap(page, `[data-memory-card="${first}"]`);
  await page.waitForFunction(() => window.__multiploApp.getAdventureAnswerState()?.selected?.length === 1);
  await new Promise((resolve) => setTimeout(resolve, 100));
  await page.click(`[data-memory-card="${incompatible}"]`);
  await page.waitForFunction(() => window.__multiploApp.getAdventureAnswerState()?.lastAttempt?.compatible === false);
  assert.match(await page.$eval('.adventure-memory-card .adventure-feedback', (node) => node.textContent), /No forman pareja/);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  const stateAfterNegative = await page.evaluate(() => window.__multiploApp.getAdventureAnswerState());
  assert.equal(stateAfterNegative.resolvedPairIds.length, 0);
  for (const [index, pair] of details.pairs.entries()) {
    if (index === 0) {
      await page.focus(`[data-memory-card="${pair[0]}"]`); await page.keyboard.press('Enter');
      await page.focus(`[data-memory-card="${pair[1]}"]`); await page.keyboard.press('Enter');
    } else {
      await page.click(`[data-memory-card="${pair[0]}"]`);
      await page.click(`[data-memory-card="${pair[1]}"]`);
    }
  }
  assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), /todas las parejas/);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  const before = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex);
  await page.click('#btn-adventure-next'); await page.waitForFunction((index) => window.__multiploApp.getSessionRecovery()?.state.activityIndex !== index, {}, before);
  const after = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex);
  await page.click('#btn-adventure-next');
  assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex), after);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  await page.setViewport({ width: 1280, height: 800 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  await page.screenshot({ path: path.join(os.tmpdir(), `request-142-b06-memory-${process.pid}.png`), fullPage: true });
  assert.deepEqual(external.filter((url) => !url.startsWith('https://fonts.googleapis.com/') && !url.startsWith('https://fonts.gstatic.com/')), []);
});
