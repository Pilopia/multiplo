import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry, advanceUntilProductActivity } from './e2e-tabla1-helper.js';
import { createObjectiveContext, generateCatalogActivity } from '../js/activity-catalog.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
function server() { return http.createServer((request, response) => { const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; } response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' }); fs.createReadStream(file).pipe(response); }); }

test('Request #146 B10 E2E local: Jugar/Continuar observa grados, apoyos, error y red bloqueada', async (t) => {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = []; await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (request.url().startsWith('https://fonts.googleapis.com/') || request.url().startsWith('https://fonts.gstatic.com/')) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true }); await page.goto(`${base}?b10=1`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('multiplo_progression_v1', JSON.stringify({ version: 1.2, highestUnlockedLevel: 3, tables: {}, soundEnabled: false })); }); await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([hidden]):not([disabled])'); await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])'); await page.click('#btn-welcome-continue'); await page.waitForSelector('#view-aventura.view-active');
  await completeTabla1Entry(page);
  await page.evaluate(() => { window.__multiploApp.startNewRound(2, { includeB10: true }); window.__multiploApp.navigateTo('aventura'); });
  if (!(await page.$('[data-b10-grade]'))) {
    const act = await page.evaluate(() => { const s = window.__multiploApp.getSessionRecovery(); return s.plan.activities[s.state.activityIndex]; });
    const ans = act.payload?.options?.find?.((o) => o?.valid)?.id ?? act.payload?.product ?? act.payload?.answer ?? act.payload?.value ?? act.payload?.rule;
    const sel = `[data-answer="${ans}"], [data-series-option="${ans}"], [data-pattern-option="${ans}"], [data-repeated-sum-answer="${ans}"]`;
    if (ans !== undefined && (await page.$(sel))) {
      await page.$eval(sel, (el) => el.scrollIntoView({ block: 'center' }));
      await page.click(sel);
    }
    await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
    await page.click('#btn-adventure-next');
  }
  const observed = [];
  let assistedActivityId = null;
  let errorActivityId = null;
  for (let index = 0; index < 3; index += 1) {
    await page.waitForSelector('[data-b10-grade]'); observed.push(await page.$eval('[data-b10-grade]', (node) => ({ grade: node.dataset.b10Grade, representation: node.dataset.b10Representation, hint: node.dataset.b10HintAvailable, distractors: node.dataset.b10Distractors })));
    if (observed.at(-1).hint === 'true') {
      assistedActivityId = await page.evaluate(() => { const session = window.__multiploApp.getSessionRecovery(); return session.plan.activities[session.state.activityIndex].id; });
      const beforeHint = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.evidence.length);
      await page.click('[data-b10-hint]');
      assert.equal(await page.$('[data-b10-hint-shown]') !== null, true);
      const afterHint = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.evidence.length);
      assert.equal(afterHint, beforeHint);
    }
    assert.match(await page.$eval('.b10-support', (node) => node.textContent), observed.at(-1).representation === 'none' ? /Sin representación/ : /Representación visible/);
    if (observed.at(-1).representation !== 'none') assert.equal(await page.$('.b10-representation-visual') !== null, true);
    if (observed.at(-1).representation === 'none') {
      const representation = await page.$eval('.adventure-groups-representation', (node) => ({ text: node.textContent, hidden: node.hidden, visible: Boolean(node.getBoundingClientRect().width && node.getBoundingClientRect().height) }));
      const family = await page.evaluate(() => {
        const session = window.__multiploApp.getSessionRecovery();
        return session.plan.activities[session.state.activityIndex].family;
      });
      assert.deepEqual(representation, { text: '', hidden: true, visible: false });
      assert.equal(await page.$('.b10-hint'), null);
    }
    const currentB07 = await page.evaluate(() => {
      const session = window.__multiploApp.getSessionRecovery();
      const activity = session.plan.activities[session.state.activityIndex];
      return { templateId: activity.templateId, a: activity.payload.a, b: activity.payload.b };
    });
    if (observed.at(-1).grade === 'autónoma') {
      assert.doesNotMatch(await page.$eval('.adventure-prompt', (node) => node.textContent), new RegExp(`${currentB07.a} grupos de ${currentB07.b}`));
      assert.doesNotMatch(await page.$eval('.adventure-guidance', (node) => node.textContent), /grupos de/);
    }
    if (observed.at(-1).grade === 'exploración visual') assert.equal(await page.$$eval('.b10-distractor', (nodes) => nodes.filter((node) => node.getBoundingClientRect().width > 0 && node.getBoundingClientRect().height > 0).length), 2);
    const wrong = await page.$('[data-b07-option]:not([data-b07-option="valid"])'); if (wrong) { errorActivityId = await page.evaluate(() => { const session = window.__multiploApp.getSessionRecovery(); return session.plan.activities[session.state.activityIndex].id; }); await wrong.click(); assert.equal(await page.$('.feedback-retry') !== null, true); }
    if (await page.$('.adventure-grouping-card')) {
      const target = await page.evaluate(() => { const s = window.__multiploApp.getSessionRecovery(); const p = s.plan.activities[s.state.activityIndex].payload; return { groups: p.a, value: p.b }; });
      if (observed.at(-1).grade === 'autónoma') assert.deepEqual(await page.$$eval('.grouping-group .object-img', (nodes) => nodes.length), 0);
      if (await page.$('#adventure-grouping-plus')) {
        for (let attempt = 0; attempt < 20; attempt += 1) {
          const counts = await page.$$eval('.grouping-group', (nodes) => nodes.map((node) => Number(node.getAttribute('aria-label').match(/(\d+) manzanas/)[1])));
          if (counts.every((count) => count === target.value) && counts.length === target.groups) break;
          const group = counts.findIndex((count) => count < target.value); if (group < 0) break;
          await page.select('#adventure-grouping-group-select', String(group)); await page.click('#adventure-grouping-plus');
        }
      } else {
        for (let attempt = 0; attempt < target.groups * target.value; attempt += 1) {
          const counts = await page.$$eval('.grouping-group', (nodes) => nodes.map((node) => node.querySelectorAll('.object-img').length));
          const source = counts.findIndex((count) => count > target.value); const destination = counts.findIndex((count) => count < target.value);
          if (source < 0 || destination < 0) break;
          await page.select('#adventure-grouping-group-select', String(source)); await page.select('#adventure-grouping-transfer-target', String(destination)); await page.click('#adventure-grouping-transfer');
        }
      }
      await page.click('#adventure-grouping-check');
    } else if (await page.$('.adventure-repeated-sum-card')) {
      const answer = await page.evaluate(() => { const s = window.__multiploApp.getSessionRecovery(); const p = s.plan.activities[s.state.activityIndex].payload; return p.variant === 'asociar' ? p.product : p.value; });
      await page.click(`[data-repeated-sum-answer="${answer}"]`);
    }
    if (await page.$('[data-b07-option="valid"]')) await page.click('[data-b07-option="valid"]');
    if (index < 2) { await page.waitForFunction(() => !document.querySelector('#btn-adventure-next').disabled); await page.click('#btn-adventure-next'); }
  }
  assert.deepEqual(observed.map(({ grade }) => grade), ['exploración visual', 'resolución con apoyo', 'autónoma']); assert.equal(observed[0].representation, 'complete'); assert.equal(observed[1].representation, 'incomplete'); assert.equal(observed[2].representation, 'none');
  const evidence = await page.evaluate(({ assistedActivityId, errorActivityId }) => {
    const all = window.__multiploApp.getSessionRecovery().state.evidence;
    return {
      assisted: assistedActivityId ? all.find((item) => item.activityId === assistedActivityId) : null,
      error: errorActivityId ? all.find((item) => item.activityId === errorActivityId) : null
    };
  }, { assistedActivityId, errorActivityId });
  assert.ok(evidence.assisted, 'Debe existir evidencia de la actividad asistida');
  assert.equal(evidence.assisted.accredited, false);
  assert.ok(evidence.assisted.hintsUsed > 0);
  assert.ok(evidence.error, 'Debe existir evidencia de error de la actividad con primer intento incorrecto');
  assert.equal(evidence.error.accredited, false);
  assert.equal(evidence.error.firstAttemptCorrect, false);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true); await page.screenshot({ path: path.join(os.tmpdir(), `request-146-b10-${process.pid}.png`), fullPage: true }); assert.deepEqual(external, []);
});

test('Request #146 B10 E2E local: sumas repetidas autónomas ocultan el apoyo visual inicial y conservan la matemática', async (t) => {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else { external.push(request.url()); request.abort(); } });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true }); await page.goto(base, { waitUntil: 'domcontentloaded' });
  const plan = generateAdventurePlan({ seed: 'b10-autonomous-sums', table: 3, includeB10: true, counts: { warming: 1, practice: 3, closing: 1 } });
  const sumActivity = generateCatalogActivity({
    family: 'sumas-repetidas', templateId: 'sumas-repetidas-template-1', grade: 'autónoma', seed: 'b10-autonomous-sums',
    objectiveContext: createObjectiveContext({ table: 3, objective: 'tabla-3', seed: 'b10-autonomous-sums', phase: 'entrenamiento' })
  });
  const replacement = { ...sumActivity, index: 1, phase: 'practice', objective: 'tabla-3', table: 3, kind: 'practice', optional: false, reason: 'b10-autonomous-sums', selection: { seed: 'b10-autonomous-sums', version: plan.version, phase: 'practice', objective: 'tabla-3', reason: 'b10-autonomous-sums' } };
  plan.activities[1] = replacement;
  await page.evaluate((candidate) => { window.__multiploApp.startAdventureWithPlan(candidate); window.__multiploApp.startAdventure(); }, plan);
  await page.waitForSelector('#view-aventura.view-active');
  const answer = await page.evaluate(() => { const s = window.__multiploApp.getSessionRecovery(); return s.plan.activities[s.state.activityIndex].payload.product; });
  await page.click(`[data-answer="${answer}"]`); await page.click('#btn-adventure-next');
  await page.waitForSelector('.adventure-repeated-sum-card');
  assert.match(await page.$eval('.adventure-repeated-sum-card .adventure-operation', (node) => node.textContent), /___|=/);
  assert.match(await page.$eval('.adventure-repeated-sum-card .adventure-prompt', (node) => node.textContent), /Completa/);
  assert.equal(await page.$eval('[data-b10-representation]', (node) => node.dataset.b10Representation), 'none');
  assert.equal(await page.$eval('.b10-representation-status', (node) => node.textContent), 'Sin representación ni pista inicial.');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  assert.deepEqual(external.filter((url) => !url.startsWith('https://fonts.googleapis.com/') && !url.startsWith('https://fonts.gstatic.com/')), []);
});
