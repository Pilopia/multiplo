import { enterAppleWorld } from './world-map-entry-helpers.js';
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
    const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : path.extname(file) === '.svg' ? 'image/svg+xml' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

async function drag(page, sourceSelector, targetSelector, outside = false) {
  const source = await page.$(sourceSelector);
  const target = outside ? null : await page.$(targetSelector);
  assert.ok(source && (outside || target), 'Existen las piezas del arrastre');
  // Reveal both pieces before pressing, as a player would. A bounding box
  // still exists when the sticky header covers a piece after Comprobar.
  await source.evaluate((from, to) => {
    const hit = (node) => {
      const r = node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    };
    if (!hit(from) || (to && !hit(to))) from.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, target);
  for (const node of [source, target].filter(Boolean)) {
    assert.ok(await node.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }), 'La pieza debe quedar visible y fuera de la cabecera antes de arrastrar');
  }
  const box = await source.boundingBox();
  const end = target ? await target.boundingBox() : { x: 4, y: 4 };
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(end.x + (end.width || 0) / 2, end.y + (end.height || 0) / 2, { steps: 4 });
  await page.mouse.up();
}

async function openVisibleAdventure(page, base, level = 3, seed = null) {
  if (seed) {
    await page.evaluateOnNewDocument((sessionSeed) => {
      const deterministicRandomUUID = () => sessionSeed;
      Object.defineProperty(Crypto.prototype, 'randomUUID', { configurable: true, value: deterministicRandomUUID });
      Object.defineProperty(globalThis.crypto, 'randomUUID', { configurable: true, value: deterministicRandomUUID });
    }, seed);
  }
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.evaluate(() => localStorage.setItem('multiplo_progression_v1', JSON.stringify({ version: 1.2, highestUnlockedLevel: 3, openTables: [1, 2, 3], tables: {}, soundEnabled: false })));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await enterAppleWorld(page);
  await page.evaluate((selectedLevel) => { window.__multiploApp.startNewRound(selectedLevel); window.__multiploApp.navigateTo('aprende', { speak: false }); }, level);
  await page.waitForSelector('#view-aprende.view-active');
  await page.click('#btn-aprende-back');
  await page.click('#header-logo');
  await enterAppleWorld(page);
  await page.waitForSelector('#view-aventura.view-active');
  await page.evaluate(() => import('/js/adventure-orchestrator.js').then(async ({ generateAdventurePlan }) => {
    const { generateCatalogActivity } = await import('/js/activity-catalog.js');
    const plan = generateAdventurePlan({ seed: 'req145-visible-series', sessionId: 'req145-visible-series', table: 3, counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true });
    const series = generateCatalogActivity({ family: 'series-conteo', templateId: 'series-conteo-template-2', grade: 'resolución con apoyo', seed: 'req145-visible-series:series' });
    plan.activities[2] = { ...series, index: 2, phase: 'practice', objective: 'tabla-3', table: 3, kind: 'practice', optional: false, reason: 'request-145-e2e-series', selection: { seed: 'req145-visible-series', version: 2, phase: 'practice', objective: 'tabla-3', reason: 'request-145-e2e-series' } };
    window.__multiploApp.startAdventureWithPlan(plan);
    window.__multiploApp.startAdventure();
  }));
  await page.waitForSelector('#view-aventura.view-active');
}

async function clickNextAndWait(page) {
  const previousIndex = await page.evaluate(() => window.__multiploApp.getSessionRecovery()?.state?.activityIndex);
  await page.click('#btn-adventure-next');
  await page.waitForFunction((index) => document.querySelector('#view-fin.view-active') || window.__multiploApp.getSessionRecovery()?.state?.activityIndex !== index, { timeout: 5000 }, previousIndex);
}

async function completeVisibleActivity(page) {
  if (await page.$('.adventure-grouping-card')) {
    const variant = await page.$eval('.adventure-grouping-card', (node) => node.dataset.variant);
    if (variant !== 'redistribuir') {
      assert.ok(await page.$('#adventure-grouping-plus, #adventure-grouping-transfer'), 'la alternativa visible de agrupación permanece operable');
      const target = await page.evaluate(() => { const s = window.__multiploApp.getSessionRecovery(); const p = s.plan.activities[s.state.activityIndex].payload; return { groups: p.a, value: p.b }; });
      for (let group = 0; group < target.groups; group += 1) {
        await page.select('#adventure-grouping-group-select', String(group));
        const current = await page.$eval('#adventure-grouping-items', (node) => Number(node.textContent));
        for (let count = current; count < target.value; count += 1) await page.click('#adventure-grouping-plus');
      }
      await page.click('#adventure-grouping-check'); await clickNextAndWait(page);
      return 'grouping';
    }
    const before = await page.$$eval('#adventure-grouping-array .grouping-group', (nodes) => nodes.map((node) => node.querySelectorAll('.object-img').length));
    const sourceIndex = before.findIndex((count) => count > 2); const targetIndex = before.findIndex((count) => count < 2);
    assert.ok(sourceIndex >= 0 && targetIndex >= 0);
    await drag(page, `#adventure-grouping-array .grouping-group[data-group="${sourceIndex}"] .object-img`, '#adventure-grouping-array', true);
    assert.deepEqual(await page.$$eval('#adventure-grouping-array .grouping-group', (nodes) => nodes.map((node) => node.querySelectorAll('.object-img').length)), before);
    await drag(page, `#adventure-grouping-array .grouping-group[data-group="${sourceIndex}"] .object-img`, `#adventure-grouping-array .grouping-group[data-group="${targetIndex}"]`);
    const after = await page.$$eval('#adventure-grouping-array .grouping-group', (nodes) => nodes.map((node) => node.querySelectorAll('.object-img').length));
    assert.equal(after[sourceIndex], before[sourceIndex] - 1); assert.equal(after[targetIndex], before[targetIndex] + 1);
    assert.ok(await page.$eval('#adventure-grouping-transfer', (node) => node.getAttribute('aria-label')));
    const check = await page.$('#adventure-grouping-check'); const box = await check.boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false, 'la agrupación válida debe habilitar Continuar');
    await page.screenshot({ path: path.join(os.tmpdir(), `req-145-grouping-visible-${process.pid}.png`), fullPage: true });
    await clickNextAndWait(page); return 'grouping-drag';
  }
  if (await page.$('.adventure-series') && await page.$('[data-series-index]')) {
    const initial = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent)));
    await drag(page, '[data-series-index="0"]', '[data-series-index="0"]', true);
    assert.deepEqual(await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent))), initial);
    await page.click('[data-series-index="0"]'); await page.keyboard.press('ArrowRight');
    const keyboardChanged = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent)));
    assert.notDeepEqual(keyboardChanged, initial);
    await page.click('.adventure-series-check');
    assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
    assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), /Aún no|Conservamos/);
    const clickExpected = [...keyboardChanged]; [clickExpected[0], clickExpected[1]] = [clickExpected[1], clickExpected[0]];
    await page.click('[data-series-index="0"]');
    await page.click('.adventure-series-item:nth-child(1) .btn-series-move:last-child');
    assert.deepEqual(await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent))), clickExpected);
    for (let target = 0; target < keyboardChanged.length; target += 1) {
      const current = await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent)));
      const desired = [...current].sort((left, right) => right - left)[target]; const from = current.indexOf(desired);
      if (from !== target) await drag(page, `[data-series-index="${from}"]`, `[data-series-index="${target}"]`);
    }
    assert.deepEqual(await page.$$eval('[data-series-index]', (nodes) => nodes.map((node) => Number(node.textContent))), [...keyboardChanged].sort((left, right) => right - left));
    await page.click('.adventure-series-check'); assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
    await page.screenshot({ path: path.join(os.tmpdir(), `req-145-series-visible-${process.pid}.png`), fullPage: true });
    await clickNextAndWait(page); return 'series';
  }
  if (await page.$('.adventure-repeated-sum-card') && await page.$('#btn-adventure-skip:not([hidden])')) { await page.click('#btn-adventure-skip'); return 'skipped'; }
  if (await page.$('#btn-adventure-skip:not([hidden])')) { await page.click('#btn-adventure-skip'); return 'skipped'; }
  const options = await page.$$('.adventure-options .btn-option:not([disabled])');
  if (options.length) {
    for (let index = 0; index < options.length; index += 1) { await page.click(`.adventure-options .btn-option:nth-child(${index + 1})`); if (!(await page.$eval('#btn-adventure-next', (node) => node.disabled))) break; }
    if (!(await page.$eval('#btn-adventure-next', (node) => node.disabled))) { await clickNextAndWait(page); return 'option'; }
    if (await page.$('#btn-adventure-skip:not([hidden])')) { await page.click('#btn-adventure-skip'); return 'skipped'; }
    return 'option-error';
  }
  if (await page.$('#btn-adventure-exit')) { await page.click('#btn-adventure-exit'); return 'restart'; }
  throw new Error('La actividad visible no tiene una acción infantil operable');
}

test('Request #145 E2E: Aventura visible, drag/teclado/toque equivalentes, cancelación y red local bloqueada', { timeout: 120000 }, async (t) => {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base) || request.url().startsWith('data:') || request.url().startsWith('blob:')) request.continue();
    else if (/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(request.url())) request.abort();
    else { external.push(request.url()); request.abort(); }
  });
  const seen = new Set();
  for (let cycle = 0; cycle < 1; cycle += 1) {
    await openVisibleAdventure(page, base, 3, `req145-visible-${cycle}`);
    for (let step = 0; step < 10 && await page.$('#view-aventura.view-active'); step += 1) seen.add(await completeVisibleActivity(page));
  }
  assert.ok(seen.has('grouping') || seen.has('grouping-drag'), `la agrupación se recorrió desde la Aventura visible: ${[...seen].join(',')}`);
  assert.ok(seen.has('series'), `la serie se recorrió desde la Aventura visible: ${[...seen].join(',')}`);
  assert.deepEqual(external, []);
  for (const viewport of [{ width: 360, height: 800, isMobile: true, hasTouch: true }, { width: 1280, height: 800 }]) { await page.setViewport(viewport); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, `sin overflow en ${viewport.width}px`); }
});
