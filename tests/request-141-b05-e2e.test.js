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

async function tap(page, selector) {
  const box = await page.$eval(selector, (node) => {
    const rect = node.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
  await page.touchscreen.tap(box.x, box.y);
}

async function advanceNonPattern(page) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (await page.$('.adventure-pattern-card')) return;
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
    const choices = await page.$$('[data-answer], [data-repeated-sum-answer], [data-repeated-sum-term]');
    if (!choices.length) throw new Error('No hay control visible para avanzar la actividad previa a B05.');
    await choices[0].click();
    const more = await page.$('#adventure-repeated-sum-check');
    if (more) await page.click('#adventure-repeated-sum-check');
    const answer = await page.$('[data-answer]');
    if (answer) {
      const values = await page.$$eval('[data-answer]', (nodes) => nodes.map((node) => node.dataset.answer));
      for (const value of values) { await page.click(`[data-answer="${value}"]`); if (await page.$('#btn-adventure-next:not([disabled])')) break; }
    }
  }
}

test('Request #141 B05 E2E local: Jugar/Continuar completa tres variantes con negativo antes de positivo', async (t) => {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else { external.push(request.url()); request.abort(); } });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    const { generateAdventurePlan } = await import('/js/adventure-orchestrator.js');
    window.__multiploApp.startAdventureWithPlan(generateAdventurePlan({ seed: 'b05-e2e', sessionId: 'b05-e2e', table: 3, includePatterns: true, counts: { warming: 1, practice: 3, closing: 1 } }));
    window.__multiploApp.startAdventure();
  });
  await page.waitForSelector('#view-aventura.view-active');
  const found = [];
  for (let guard = 0; guard < 24 && found.length < 3; guard += 1) {
    await advanceNonPattern(page);
    if (!(await page.$('.adventure-pattern-card'))) continue;
    const card = await page.$eval('.adventure-pattern-card', (node) => ({ variant: node.dataset.variant, text: node.textContent, sequence: node.querySelector('.adventure-pattern-sequence').textContent }));
    found.push(card.variant);
    const before = await page.evaluate(() => ({ index: window.__multiploApp.getSessionRecovery().state.activityIndex, text: document.querySelector('.adventure-pattern-sequence').textContent }));
    const wrong = await page.evaluate(() => {
      const activity = window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex];
      const correct = activity.payload.variant === 'recognize-rule' ? activity.payload.rule : String(activity.payload.answer);
      return [...document.querySelectorAll('.adventure-pattern-card button')].map((node) => node.dataset.patternRule || node.dataset.patternAnswer).find((value) => value !== correct);
    });
    const wrongSelector = card.variant === 'recognize-rule' ? `[data-pattern-rule="${wrong}"]` : `[data-pattern-answer="${wrong}"]`;
    await tap(page, wrongSelector);
    assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
    assert.equal(await page.$eval('.adventure-pattern-sequence', (node) => node.textContent), before.text);
    const failedFeedback = await page.$eval('.adventure-feedback', (node) => node.textContent);
    assert.match(failedFeedback, /Aún no/);
    const correct = await page.evaluate(() => {
      const activity = window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex];
      return activity.payload.variant === 'recognize-rule' ? activity.payload.rule : String(activity.payload.answer);
    });
    if (card.variant === 'recognize-rule') {
      assert.doesNotMatch(failedFeedback, new RegExp(correct.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      assert.doesNotMatch(failedFeedback, /Correcto|La regla es/);
    }
    await page.focus(card.variant === 'recognize-rule' ? `[data-pattern-rule="${correct}"]` : `[data-pattern-answer="${correct}"]`);
    await page.keyboard.press('Enter');
    assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
    const index = before.index; await page.click('#btn-adventure-next');
    await page.waitForFunction((nextIndex) => window.__multiploApp.getSessionRecovery().state.activityIndex === nextIndex, {}, index + 1);
    assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex), index + 1);
  }
  assert.deepEqual([...found].sort(), ['continue-pattern', 'interior-gap', 'recognize-rule']);
  for (const viewport of [{ width: 360, height: 800 }, { width: 1280, height: 800 }]) { await page.setViewport(viewport); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true); }
  await page.screenshot({ path: path.join(os.tmpdir(), `request-141-b05-patterns-${process.pid}.png`), fullPage: true });
  assert.deepEqual(external.filter((url) => !url.startsWith('https://fonts.googleapis.com/') && !url.startsWith('https://fonts.gstatic.com/')), []);
});
