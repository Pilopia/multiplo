import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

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
  await page.click('#btn-start-game');
  await page.waitForFunction(() => !document.querySelector('#btn-welcome-continue').hidden || !document.querySelector('#levels-section').hidden);
  if (await page.$eval('#btn-welcome-continue', (node) => !node.hidden)) await page.click('#btn-welcome-continue');
  await page.waitForSelector('#btn-adventure-start'); await page.click('#btn-adventure-start');
  await page.waitForSelector('#view-aventura.view-active');
  fs.mkdirSync(artifactDir, { recursive: true });
  await page.screenshot({ path: path.join(artifactDir, `a04-adventure-entry-${process.pid}.png`), fullPage: true });
  return { page, external };
}

test('A04 E2E local: las tres fases bloquean Continuar y solo un acierto avanza', async (t) => {
  const { page, external } = await openAdventure(t);
  const initial = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(initial.state.phase, 'warming');
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  const first = initial.plan.activities[initial.state.activityIndex];
  const wrong = first.payload.options.find((value) => value !== first.payload.product);
  await page.click(`[data-answer="${wrong}"]`);
  const failed = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(failed.state.activityIndex, 0);
  assert.equal(failed.state.evidence.length, 1);
  assert.equal(failed.state.evidence[0].firstAttemptCorrect, false);
  await page.click(`[data-answer="${first.payload.product}"]`);
  const solved = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(solved.state.evidence.length, 2);
  assert.deepEqual(solved.state.evidence.map((entry) => [entry.attempt, entry.result, entry.firstAttemptCorrect]), [[1, 'incorrect', false], [2, 'correct', false]]);
  await page.click('#btn-adventure-next');
  const after = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(after.state.phase, 'practice');
  assert.equal(after.state.activityIndex, 1);
  assert.equal(await page.$eval('#adventure-activity', (node) => node.textContent.includes('Inténtalo')), false);
  await page.click('#btn-adventure-next');
  const repeated = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(repeated.state.activityIndex, 1);
  assert.equal(repeated.state.evidence.length, 2);
  const phaseFixture = await page.evaluate(() => {
    const source = window.__multiploApp.getSessionRecovery().plan.activities[0];
    const phases = ['warming', 'practice', 'practice', 'practice', 'closing'];
    const activities = phases.map((phase, index) => ({ ...structuredClone(source), id: `a04-phase-${index}`, index, phase, optional: false, kind: phase === 'warming' ? 'discovery' : phase === 'closing' ? 'consolidation' : 'practice' }));
    return { ...window.__multiploApp.getSessionRecovery().plan, activities, counts: { warming: 1, practice: 3, closing: 1 } };
  });
  await page.evaluate((plan) => window.__multiploApp.startAdventureWithPlan(plan), phaseFixture);
  for (const [index, phase] of ['warming', 'practice', 'practice', 'practice', 'closing'].entries()) {
    const state = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
    assert.equal(state.state.phase, phase);
    assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
    const product = state.plan.activities[state.state.activityIndex].payload.product;
    await page.click(`[data-answer="${product}"]`);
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
  assert.equal(await page.evaluate(() => window.__multiploApp.getCurrentView()), 'inicio');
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
    const source = structuredClone(window.__multiploApp.getSessionRecovery().plan.activities[0]);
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
  await page.click('#btn-adventure-next');
  const afterMandatorySkip = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(afterMandatorySkip.state.activityIndex, 1);
  assert.equal(afterMandatorySkip.state.evidence.length, beforeSkip.state.evidence.length);
  assert.deepEqual(external, []);
});
