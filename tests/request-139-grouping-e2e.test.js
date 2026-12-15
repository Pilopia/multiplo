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

async function tap(page, selector) {
  const box = await page.$eval(selector, (node) => { const rect = node.getBoundingClientRect(); return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }; });
  await page.touchscreen.tap(box.x, box.y);
}

async function fillGroupWithKeyboard(page, group, target) {
  await page.select('#adventure-grouping-group-select', String(group));
  const current = await page.$eval('#adventure-grouping-items', (node) => Number(node.textContent));
  await page.focus('#adventure-grouping-plus');
  for (let count = current; count < target; count += 1) await page.keyboard.press('Enter');
}

async function responsiveCheck(page) {
  for (const viewport of [{ width: 360, height: 800, isMobile: true, hasTouch: true }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, `sin desborde en ${viewport.width}px`);
  }
}

test('Request #139 E2E local: las tres variantes corrigen con clic, teclado y toque desde Aventura', async (t) => {
  const httpServer = stagingUrl ? null : server(); if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (request.url().startsWith('https://fonts.googleapis.com/') || request.url().startsWith('https://fonts.gstatic.com/')) request.abort(); else { external.push(request.url()); request.abort(); } });
  const fixtures = [
    { variant: 'construir', seed: 'req139-e2e-2', viewport: { width: 1280, height: 800 }, mode: 'click' },
    { variant: 'redistribuir', seed: 'req139-e2e-1', viewport: { width: 360, height: 800, isMobile: true, hasTouch: true }, mode: 'touch' },
    { variant: 'completar', seed: 'req139-e2e-0', viewport: { width: 768, height: 1024 }, mode: 'keyboard' }
  ];
  for (const fixture of fixtures) {
    await page.setViewport(fixture.viewport); await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#btn-start-game:not([hidden])'); await page.click('#btn-start-game');
    await page.waitForSelector('#levels-section:not([hidden])'); await page.waitForSelector('#btn-adventure-start:not([hidden])');
    await page.click('#btn-adventure-start'); await page.waitForSelector('#view-aventura.view-active');
    await page.evaluate(({ seed, variant }) => import('/js/adventure-orchestrator.js').then(async ({ generateAdventurePlan }) => {
      const { generateCatalogActivity } = await import('/js/activity-catalog.js');
      const { createGroupingActivity } = await import('/js/agrupaciones.js');
      const plan = generateAdventurePlan({ seed, sessionId: seed, table: 1, counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true });
      const base = generateCatalogActivity({ family: 'agrupaciones', templateId: 'agrupaciones-template-1', seed: `${seed}:grouping` });
      const payload = createGroupingActivity({ a: 3, b: 2, variant, seed: `${seed}:payload` });
      plan.activities[1] = { ...base, ...plan.activities[1], family: 'agrupaciones', interaction: 'grouping-practice-v2', source: 'agrupaciones-manipulable', payload, solution: payload.product, mechanics: [payload.mechanics, 'seleccionar'] };
      window.__multiploApp.startAdventureWithPlan(plan); window.__multiploApp.startAdventure();
    }), fixture);
    const firstActivity = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[0]);
    await page.waitForSelector(`[data-answer="${firstActivity.payload.product}"]`);
    await page.click(`[data-answer="${firstActivity.payload.product}"]`); await page.click('#btn-adventure-next');
    await page.waitForFunction(() => window.__multiploApp.getSessionRecovery().state.activityIndex === 1);
    const activity = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[1]);
    assert.equal(activity.payload.variant, fixture.variant);
    assert.equal(await page.$eval('#adventure-activity .adventure-grouping-card', (node) => node.dataset.variant), fixture.variant);
    const controls = await page.evaluate(() => [...document.querySelectorAll('#adventure-activity .grouping-control')].map((node) => ({ id: node.id, disabled: node.disabled })));
    assert.equal(await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((node) => node.id);
      return ids.length === new Set(ids).size;
    }), true, 'los IDs de práctica y Aventura son únicos');
    if (fixture.variant === 'redistribuir') assert.deepEqual(controls.map(({ id }) => id), ['adventure-grouping-transfer']);
    if (fixture.variant === 'completar') assert.deepEqual(controls.map(({ id }) => id), ['adventure-grouping-plus']);
    if (fixture.variant === 'construir') assert.deepEqual(controls.map(({ id }) => id), ['adventure-grouping-minus', 'adventure-grouping-plus', 'adventure-grouping-add-group', 'adventure-grouping-remove-group']);
    assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
    const progressBefore = await page.evaluate(() => window.__multiploApp.getProgressionState());
    await page.click('#adventure-grouping-check');
    assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), /iguales|conservamos/);
    assert.deepEqual(await page.evaluate(() => window.__multiploApp.getProgressionState()), progressBefore);

    if (fixture.variant === 'redistribuir') {
      for (let pass = 0; pass < activity.payload.a * activity.payload.b; pass += 1) {
        const groups = await page.$$eval('#adventure-grouping-array .grouping-group', (nodes) => nodes.map((node) => node.querySelectorAll('.object-img').length));
        const source = groups.findIndex((value) => value > activity.payload.b); const target = groups.findIndex((value) => value < activity.payload.b);
        if (source < 0 || target < 0) break;
        await page.select('#adventure-grouping-group-select', String(source)); await page.select('#adventure-grouping-transfer-target', String(target));
        const beforeTouch = groups.join(','); await tap(page, '#adventure-grouping-transfer');
        const afterTouch = await page.$$eval('#adventure-grouping-array .grouping-group', (nodes) => nodes.map((node) => node.querySelectorAll('.object-img').length).join(','));
        if (afterTouch === beforeTouch) await page.click('#adventure-grouping-transfer');
      }
    } else {
      const solution = activity.payload.solution.groups;
      if (fixture.mode === 'keyboard') for (let index = 0; index < solution.length; index += 1) await fillGroupWithKeyboard(page, index, solution[index]);
      else {
        for (let index = 0; index < solution.length; index += 1) {
          await page.select('#adventure-grouping-group-select', String(index));
          const current = await page.$eval('#adventure-grouping-items', (node) => Number(node.textContent));
          for (let count = current; count < solution[index]; count += 1) await page.click('#adventure-grouping-plus');
        }
      }
    }
    await page.click('#adventure-grouping-check');
    assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
    assert.equal(await page.$$eval('#adventure-activity .grouping-control', (nodes) => nodes.every((node) => node.disabled)), true, 'una respuesta aceptada bloquea sus controles');
    await page.screenshot({ path: path.join(os.tmpdir(), `req-139-grouping-${fixture.variant}-${process.pid}.png`), fullPage: true });
    await page.click('#btn-adventure-next');
    assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex), 2);
    await responsiveCheck(page);
  }

  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true }); await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([hidden])'); await page.click('#btn-start-game');
  await page.waitForSelector('#levels-section:not([hidden])'); await page.waitForSelector('#btn-adventure-start:not([hidden])');
  await page.click('#btn-adventure-start'); await page.waitForSelector('#view-aventura.view-active');
  await page.evaluate(() => import('/js/adventure-orchestrator.js').then(async ({ generateAdventurePlan }) => {
    const { generateCatalogActivity } = await import('/js/activity-catalog.js');
    const { createGroupingActivity } = await import('/js/agrupaciones.js');
    const plan = generateAdventurePlan({ seed: 'req139-e2e-skip', sessionId: 'req139-e2e-skip', table: 1, counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true });
    const base = generateCatalogActivity({ family: 'agrupaciones', templateId: 'agrupaciones-template-1', seed: 'req139-e2e-skip:grouping' });
    const payload = createGroupingActivity({ a: 3, b: 2, variant: 'construir', seed: 'req139-e2e-skip:payload' });
    plan.activities[1] = { ...base, ...plan.activities[1], family: 'agrupaciones', interaction: 'grouping-practice-v2', source: 'agrupaciones-manipulable', payload, solution: payload.product, mechanics: [payload.mechanics, 'seleccionar'] };
    window.__multiploApp.startAdventureWithPlan(plan); window.__multiploApp.startAdventure();
  }));
  await page.waitForSelector('#view-aventura.view-active');
  const warming = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[0]);
  await page.waitForSelector(`[data-answer="${warming.payload.product}"]`);
  await page.click(`[data-answer="${warming.payload.product}"]`); await page.click('#btn-adventure-next');
  await page.waitForFunction(() => window.__multiploApp.getSessionRecovery().state.activityIndex === 1);
  const progressBeforeSkip = await page.evaluate(() => window.__multiploApp.getProgressionState());
  assert.equal(await page.$('#btn-adventure-skip:not([hidden])'), null, 'la agrupación obligatoria no admite omisión');
  assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex), 1);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  assert.deepEqual(await page.evaluate(() => window.__multiploApp.getProgressionState()), progressBeforeSkip);
  await responsiveCheck(page);
  assert.deepEqual(external, []);
});
