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
    const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

async function openAdventure(t, templateId) {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (request.url().startsWith('https://fonts.googleapis.com/') || request.url().startsWith('https://fonts.gstatic.com/')) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(async ({ templateId }) => {
    const { generateAdventurePlan } = await import('/js/adventure-orchestrator.js');
    const { generateCatalogActivity } = await import('/js/activity-catalog.js');
    const plan = generateAdventurePlan({ seed: 'request-138-e2e', sessionId: 'request-138-e2e', table: 1, counts: { warming: 1, practice: 3, closing: 1 } });
    const series = generateCatalogActivity({ family: 'series-conteo', templateId, grade: 'resolución con apoyo', seed: `request-138:${templateId}` });
    plan.activities[0] = { ...series, index: 0, phase: 'warming', objective: 'tabla-1', table: 1, kind: 'practice', optional: false, reason: 'request-138-e2e', selection: { seed: 'request-138-e2e', version: 2, phase: 'warming', objective: 'tabla-1', reason: 'request-138-e2e' } };
    window.__multiploApp.startAdventureWithPlan(plan);
  }, { templateId });
  await page.waitForSelector('#view-aventura.view-active');
  return { page, external };
}

test('B02 E2E: hueco interior muestra error, conserva intento y acepta solución desde la entrada visible', async (t) => {
  const { page, external } = await openAdventure(t, 'series-conteo-template-3');
  const initial = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[0]);
  assert.ok(initial.payload.gapIndex > 0);
  const wrong = initial.payload.answer + initial.payload.step;
  await page.click(`[data-series-answer="${wrong}"]`);
  assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), /Inténtalo|Aún no/);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  await page.click(`[data-series-answer="${initial.payload.answer}"]`);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  await page.screenshot({ path: path.join(os.tmpdir(), `req-138-b02-gap-interior-${process.pid}.png`), fullPage: true });
  await page.click('#btn-adventure-next');
  assert.equal((await page.evaluate(() => window.__multiploApp.getSessionRecovery())).state.activityIndex, 1);
  assert.deepEqual(external, []);
});

test('B02 E2E: ordenar descendente funciona con toque y teclado, tiene foco y no desborda', async (t) => {
  const { page, external } = await openAdventure(t, 'series-conteo-template-2');
  const solution = await page.evaluate(() => {
    const item = window.__multiploApp.getSessionRecovery().plan.activities[0];
    return item.payload.terms.map((term) => term ?? item.payload.answer);
  });
  assert.notDeepEqual(await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent))), solution);
  const moveToSolution = async () => {
    for (let targetIndex = 0; targetIndex < solution.length; targetIndex += 1) {
      let current = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent)));
      let from = current.indexOf(solution[targetIndex]);
      while (from > targetIndex) {
        await page.click(`[data-series-index="${from}"]`);
        await page.click(`.adventure-series-item:nth-child(${from + 1}) .btn-series-move:first-child`);
        current = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent))); from = current.indexOf(solution[targetIndex]);
      }
      while (from < targetIndex) {
        await page.click(`[data-series-index="${from}"]`);
        await page.click(`.adventure-series-item:nth-child(${from + 1}) .btn-series-move:last-child`);
        current = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent))); from = current.indexOf(solution[targetIndex]);
      }
    }
  };
  const beforeKeyboardMove = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent)));
  await page.click('[data-series-index="0"]'); await page.keyboard.press('ArrowRight');
  assert.notDeepEqual(await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent))), beforeKeyboardMove);
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(() => document.activeElement.matches('button')));
  await moveToSolution();
  assert.deepEqual(await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent))), solution);
  await page.click('.adventure-series-check');
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  await page.screenshot({ path: path.join(os.tmpdir(), `req-138-b02-descending-${process.pid}.png`), fullPage: true });
  for (const viewport of [{ width: 360, height: 800 }, { width: 1280, height: 800 }]) { await page.setViewport(viewport); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)); }
  assert.deepEqual(external, []);
});
