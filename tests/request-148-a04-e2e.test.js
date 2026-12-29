import { enterAppleWorld } from './world-map-entry-helpers.js';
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
const artifactDir = os.tmpdir();
function server() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

async function openAdventure(t) {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort();
    else { external.push(request.url()); request.abort(); }
  });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await enterAppleWorld(page);
  await page.waitForSelector('#view-aventura.view-active');
  fs.mkdirSync(artifactDir, { recursive: true });
  await page.screenshot({ path: path.join(artifactDir, `a04-adventure-entry-${process.pid}.png`), fullPage: true });
  return { page, external };
}

test('A04 E2E local: las tres fases bloquean Continuar y solo un acierto avanza', async (t) => {
  const { page, external } = await openAdventure(t);
  const initial = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(initial.state.phase, 'warming');
  await page.click('#btn-adventure-next'); // La nueva acción evalúa un plato vacío sin avanzar.
  assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex), initial.state.activityIndex);
  await advanceUntilProductActivity(page);
  const after = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(after.state.phase, 'practice');
  assert.ok(after.state.activityIndex >= 1);
  assert.equal(await page.$eval('#adventure-activity', (node) => node.textContent.includes('Inténtalo')), false);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.hidden && node.disabled), true);
  assert.equal(await page.evaluate(() => window.__multiploApp.advanceAdventure()), false);
  const repeated = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(repeated.state.activityIndex, after.state.activityIndex);
  const phaseFixture = await page.evaluate(() => {
    const found = window.__multiploApp.getSessionRecovery().plan.activities.find((a) => typeof a.payload?.product === 'number' && Array.isArray(a.payload?.options));
    const source = { ...structuredClone(found), interaction: 'multiplication-choice-v1', family: 'multiplicacion', templateId: 'multiplicacion-template-1', payload: { a: 1, b: 2, product: 2, expression: '1 × 2', options: [1, 2, 3] } };
    const phases = ['warming', 'practice', 'practice', 'practice', 'closing'];
    const activities = phases.map((phase, index) => ({ ...structuredClone(source), id: `a04-phase-${index}`, index, phase, optional: false, kind: phase === 'warming' ? 'discovery' : phase === 'closing' ? 'consolidation' : 'practice' }));
    return { ...window.__multiploApp.getSessionRecovery().plan, activities, counts: { warming: 1, practice: 3, closing: 1 } };
  });
  await page.evaluate((plan) => window.__multiploApp.startAdventureWithPlan(plan), phaseFixture);
  for (const [index, phase] of ['warming', 'practice', 'practice', 'practice', 'closing'].entries()) {
    const state = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
    assert.equal(state.state.phase, phase);
    assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
    assert.equal(await page.evaluate(() => window.__multiploApp.advanceAdventure()), false);
    const product = state.plan.activities[state.state.activityIndex].payload.product;
    await page.click(`[data-answer="${product}"]`);
    assert.equal(await page.$eval('#btn-adventure-next', (node) => !node.hidden && !node.disabled), true);
    if (index < 4) await page.click('#btn-adventure-next');
  }
  assert.equal(await page.evaluate(() => window.__multiploApp.getCurrentView()), 'aventura');
  await page.click('#btn-adventure-next');
  for (const viewport of [{ width: 360, height: 800 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  }
  assert.deepEqual(external, []);
});

test('A04 E2E local: un checkpoint obligatorio desconocido ofrece salida segura sin resolver', async (t) => {
  const { page, external } = await openAdventure(t);
  const originalPlan = await page.evaluate(() => structuredClone(window.__multiploApp.getSessionRecovery().plan));
  await page.evaluate(() => {
    const plan = window.__multiploApp.getSessionRecovery().plan;
    plan.activities[0] = { ...plan.activities[0], family: 'familia-no-disponible', templateId: 'plantilla-no-disponible', payload: { desconocida: true }, optional: false };
    window.__multiploApp.startAdventureWithPlan(plan);
  });
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  assert.match(await page.$eval('#adventure-activity', (node) => node.textContent), /no está disponible|Volver después/);
  assert.equal(await page.$eval('#btn-adventure-exit', (node) => !node.hidden), true);
  const state = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(state.state.activityIndex, 0);
  assert.equal(state.state.evidence.length, 0);
  await page.click('#btn-adventure-exit');
  assert.equal(await page.evaluate(() => window.__multiploApp.getCurrentView()), 'mapa');
  const afterExit = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(afterExit.state.activityIndex, 0);
  assert.equal(afterExit.state.evidence.length, 0);
  await page.evaluate((plan) => window.__multiploApp.startAdventureWithPlan(plan), originalPlan);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.hasAttribute('aria-describedby')), false);
  assert.equal(await page.$eval('#adventure-activity', (node) => node.dataset.safeExit), undefined);
  assert.deepEqual(external, []);
});

test('A04 E2E local: un payload incompleto de familia conocida ofrece salida segura', async (t) => {
  const { page, external } = await openAdventure(t);
  await page.evaluate(() => {
    const plan = window.__multiploApp.getSessionRecovery().plan;
    plan.activities[0] = { ...plan.activities[0], family: 'patrones', templateId: 'patrones-template-1', payload: { variant: 'continue-pattern' }, optional: false };
    window.__multiploApp.startAdventureWithPlan(plan);
  });
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  assert.match(await page.$eval('#adventure-activity', (node) => node.textContent), /no está disponible|Volver después/);
  const state = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(state.state.activityIndex, 0);
  assert.equal(state.state.evidence.length, 0);
  await page.click('#btn-adventure-exit');
  assert.deepEqual(external, []);
});

test('A04 E2E local: solo el reto opcional muestra Omitir y la omisión conserva el ciclo', async (t) => {
  const { page, external } = await openAdventure(t);
  const plan = await page.evaluate(() => {
    const source = structuredClone(window.__multiploApp.getSessionRecovery().plan.activities.find((a) => typeof a.payload?.product === 'number' && Array.isArray(a.payload?.options) && typeof a.payload.options[0] === 'number'));
    return {
      ...window.__multiploApp.getSessionRecovery().plan,
      activities: [
        { ...source, id: 'a04-optional-visible', phase: 'warming', activityType: 'optional-challenge', optional: true },
        { ...source, id: 'a04-mandatory-visible', phase: 'practice', activityType: 'required', optional: false },
        { ...source, id: 'a04-practice-2', phase: 'practice', activityType: 'required', optional: false },
        { ...source, id: 'a04-practice-3', phase: 'practice', activityType: 'required', optional: false },
        { ...source, id: 'a04-closing-visible', phase: 'closing', activityType: 'required', optional: false }
      ],
      counts: { warming: 1, practice: 3, closing: 1 }
    };
  });
  await page.evaluate((nextPlan) => window.__multiploApp.startAdventureWithPlan(nextPlan), plan);
  assert.equal(await page.$eval('#btn-adventure-skip', (node) => !node.hidden), true);
  const beforeSkip = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  await page.click('#btn-adventure-skip');
  const afterSkip = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(afterSkip.state.activityIndex, 1);
  assert.equal(afterSkip.state.evidence.length, beforeSkip.state.evidence.length);
  assert.equal(await page.$eval('#btn-adventure-skip', (node) => node.hidden), true);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.hidden), true);
  assert.equal(await page.evaluate(() => window.__multiploApp.advanceAdventure()), false);
  const afterMandatorySkip = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(afterMandatorySkip.state.activityIndex, 1);
  assert.equal(afterMandatorySkip.state.evidence.length, beforeSkip.state.evidence.length);
  assert.deepEqual(external, []);
});
