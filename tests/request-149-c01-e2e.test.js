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
    response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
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
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
  await page.click('#btn-start-game'); await page.waitForSelector('#levels-section:not([hidden])');
  assert.equal(await page.$('#btn-grouping-practice'), null);
  assert.equal(await page.$('#btn-optional-practice'), null);
  assert.equal(await page.$('#btn-save-progress') !== null, true);
  await page.click('#btn-adventure-start'); await page.waitForSelector('#view-aventura.view-active');
  await page.evaluate(() => import('/js/adventure-orchestrator.js').then(async ({ generateAdventurePlan }) => {
    const { generateCatalogActivity } = await import('/js/activity-catalog.js');
    const { createGroupingActivity } = await import('/js/agrupaciones.js');
    const plan = generateAdventurePlan({ seed: 'req149-e2e', sessionId: 'req149-e2e', table: 3, counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true, includeOptionalChallenge: true });
    const baseActivity = generateCatalogActivity({ family: 'agrupaciones', templateId: 'agrupaciones-template-1', seed: 'req149-e2e-grouping' });
    const payload = createGroupingActivity({ a: 3, b: 2, variant: 'construir', seed: 'req149-e2e-payload' });
    plan.activities[1] = { ...baseActivity, ...plan.activities[1], family: 'agrupaciones', activityType: 'required', optional: false, interaction: 'grouping-practice-v2', source: 'agrupaciones-manipulable', payload, solution: payload.product };
    const challengeIndex = 2;
    plan.activities[challengeIndex] = { ...plan.activities[challengeIndex], activityType: 'optional-challenge', optional: true, kind: 'contextual-challenge', evaluable: false };
    plan.activities[3] = { ...plan.activities[0], id: 'req149-practice-2', index: 3, phase: 'practice', activityType: 'required', optional: false, kind: 'practice' };
    plan.activities[4] = { ...plan.activities[0], id: 'req149-closing', index: 4, phase: 'closing', activityType: 'required', optional: false, kind: 'consolidation' };
    window.__multiploApp.startAdventureWithPlan(plan); window.__multiploApp.startAdventure();
  }));
  const warm = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[0]);
  await page.click(`[data-answer="${warm.payload.product}"]`); await page.click('#btn-adventure-next');
  await page.waitForFunction(() => window.__multiploApp.getSessionRecovery().state.activityIndex === 1);
  assert.equal(await page.$eval('#adventure-activity', (node) => node.textContent.includes('Comprobar agrupación')), true);
  const before = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  await page.click('#adventure-grouping-check');
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  const payload = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[1].payload);
  for (let index = 0; index < payload.solution.groups.length; index += 1) {
    await page.select('#adventure-grouping-group-select', String(index));
    const current = await page.$eval('#adventure-grouping-items', (node) => Number(node.textContent));
    for (let count = current; count < payload.solution.groups[index]; count += 1) await page.click('#adventure-grouping-plus');
  }
  await page.click('#adventure-grouping-check'); assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  await page.screenshot({ path: 'openspec/changes/req-149-c01-aventura-ofrecer-retos-y-agrupacione/artifacts/req149-grouping.png', fullPage: true });
  await page.click('#btn-adventure-next');
  await page.waitForFunction(() => window.__multiploApp.getSessionRecovery().state.activityIndex > 1);
  const challengeIndex = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex);
  const challenge = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex]);
  assert.equal(challenge.activityType, 'optional-challenge');
  await page.waitForSelector('#btn-adventure-skip:not([hidden])');
  const beforeSkip = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  await page.screenshot({ path: 'openspec/changes/req-149-c01-aventura-ofrecer-retos-y-agrupacione/artifacts/req149-challenge.png', fullPage: true });
  await page.click('#btn-adventure-skip');
  const afterSkip = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(afterSkip.state.activityIndex, challengeIndex + 1);
  assert.equal(afterSkip.state.evidence.length, beforeSkip.state.evidence.length);
  assert.equal(afterSkip.plan.seed, beforeSkip.plan.seed);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  await page.screenshot({ path: 'openspec/changes/req-149-c01-aventura-ofrecer-retos-y-agrupacione/artifacts/req149-after-skip.png', fullPage: true });
  for (let index = 0; index < 2; index += 1) {
    const closing = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex]);
    await page.click(`[data-answer="${closing.payload.product}"]`);
    await page.click('#btn-adventure-next');
  }
  await page.screenshot({ path: 'openspec/changes/req-149-c01-aventura-ofrecer-retos-y-agrupacione/artifacts/req149-closing.png', fullPage: true });
  assert.equal(await page.evaluate(() => window.__multiploApp.getCurrentView()), 'fin');
  assert.equal(await page.evaluate(() => document.querySelector('#identity-heading')?.textContent.includes('adult')), true);
  assert.deepEqual(external, []);
  assert.equal(before.state.evidence.length, 1);
});
