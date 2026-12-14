import test from 'node:test';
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

async function drag(page, sourceSelector, targetSelector, outside = false) {
  const source = await page.$(sourceSelector);
  const target = outside ? null : await page.$(targetSelector);
  const box = await source.boundingBox();
  const end = target ? await target.boundingBox() : { x: 4, y: 4 };
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(end.x + (end.width || 0) / 2, end.y + (end.height || 0) / 2, { steps: 4 });
  await page.mouse.up();
}

test('Request #145 E2E local: agrupación rechaza fuera, acepta destino y serie arrastra sin red', { timeout: 15000 }, async (t) => {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (request.url().startsWith('https://fonts.googleapis.com/') || request.url().startsWith('https://fonts.gstatic.com/')) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    const { generateAdventurePlan } = await import('/js/adventure-orchestrator.js');
    const { generateCatalogActivity } = await import('/js/activity-catalog.js');
    const { createGroupingActivity } = await import('/js/agrupaciones.js');
    const plan = generateAdventurePlan({ seed: 'req145-e2e', sessionId: 'req145-e2e', table: 1, counts: { warming: 1, practice: 3, closing: 1 } });
    const groupingBase = generateCatalogActivity({ family: 'agrupaciones', templateId: 'agrupaciones-template-1', seed: 'req145-grouping' });
    const grouping = createGroupingActivity({ a: 3, b: 2, variant: 'redistribuir', seed: 'req145-grouping' });
    const series = generateCatalogActivity({ family: 'series-conteo', templateId: 'series-conteo-template-2', grade: 'resolución con apoyo', seed: 'req145-series' });
    plan.activities[0] = { ...groupingBase, ...plan.activities[0], family: 'agrupaciones', interaction: 'grouping-practice-v2', source: 'agrupaciones-manipulable', payload: grouping, solution: grouping.product, mechanics: [grouping.mechanics, 'seleccionar'] };
    plan.activities[1] = { ...series, ...plan.activities[1], family: 'series-conteo', templateId: series.templateId, payload: series.payload, seed: series.seed };
    window.__multiploApp.startAdventureWithPlan(plan);
    window.__multiploApp.startAdventure();
  });
  await page.waitForSelector('#view-aventura.view-active');
  await page.waitForSelector('#view-aventura.view-active .adventure-grouping-card');
  const before = await page.$$eval('#adventure-grouping-array .grouping-group', (nodes) => nodes.map((node) => node.querySelectorAll('.object-img').length));
  await drag(page, '#adventure-grouping-array .object-img', '#adventure-grouping-array', true);
  assert.deepEqual(await page.$$eval('#adventure-grouping-array .grouping-group', (nodes) => nodes.map((node) => node.querySelectorAll('.object-img').length)), before);
  const sourceIndex = before.findIndex((count) => count > 2); const targetIndex = before.findIndex((count) => count < 2);
  await drag(page, `.grouping-group[data-group="${sourceIndex}"] .object-img`, `.grouping-group[data-group="${targetIndex}"]`);
  const after = await page.$$eval('#adventure-grouping-array .grouping-group', (nodes) => nodes.map((node) => node.querySelectorAll('.object-img').length));
  assert.equal(after[sourceIndex], before[sourceIndex] - 1); assert.equal(after[targetIndex], before[targetIndex] + 1);
  await page.click('#adventure-grouping-check'); assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  await page.click('#btn-adventure-next'); await page.waitForSelector('.adventure-series');
  const solution = await page.evaluate(() => { const item = window.__multiploApp.getSessionRecovery().plan.activities[1]; return item.payload.terms.map((term) => term ?? item.payload.answer); });
  for (let target = 0; target < solution.length; target += 1) {
    const current = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent)));
    const from = current.indexOf(solution[target]);
    if (from !== target) await drag(page, `[data-series-index="${from}"]`, `[data-series-index="${target}"]`);
  }
  assert.deepEqual(await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent))), solution);
  await page.click('.adventure-series-check'); assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  for (const viewport of [{ width: 360, height: 800 }, { width: 1280, height: 800 }]) { await page.setViewport(viewport); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true); }
  assert.deepEqual(external, []);
});
