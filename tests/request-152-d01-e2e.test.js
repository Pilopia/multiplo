import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { generateAdventurePlan } from '../js/adventure-orchestrator.js';

const root = process.cwd();
const configuredUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
const server = () => http.createServer((request, response) => {
  const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
  const ext = path.extname(file); const type = ext === '.js' ? 'application/javascript' : ext === '.css' ? 'text/css' : ext === '.svg' ? 'image/svg+xml' : 'text/html';
  response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
});

test('Request 152 D01 E2E: agrupación parcial, pista, recarga y continuación sin tráfico externo', async (t) => {
  const local = configuredUrl ? null : server();
  if (local) await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const base = configuredUrl || `http://127.0.0.1:${local.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const page = await browser.newPage(); const external = []; const evidenceDir = fs.mkdtempSync(path.join(os.tmpdir(), `multiplo-request-152-d01-${process.pid}-`)); const evidence = path.join(evidenceDir, 'recovered-grouping.png');
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  t.after(async () => { await browser.close(); if (local) await new Promise((resolve) => local.close(resolve)); });
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  const plan = JSON.parse(JSON.stringify(generateAdventurePlan({ seed: 'req152-e2e', sessionId: 'req152-e2e', table: 3, counts: { warming: 1, practice: 6, closing: 1 }, includeGrouping: true, includeB10: true })));
  const selectedGroupingIndex = plan.activities.findIndex((activity) => activity.family === 'agrupaciones');
  const grouping = plan.activities[selectedGroupingIndex];
  grouping.payload.variant = 'construir';
  grouping.payload.mechanics = 'construir-grupos';
  grouping.payload.initialGroups = Array(grouping.payload.a).fill(0);
  grouping.payload.groups = Array(grouping.payload.a).fill(grouping.payload.b);
  grouping.payload.initialPositions = Array(grouping.payload.a).fill(0);
  grouping.payload.solution = { groups: grouping.payload.groups.slice(), total: grouping.payload.product, orientation: `${grouping.payload.a} grupos de ${grouping.payload.b}` };
  const fixture = {
    version: 2, sessionId: plan.sessionId, cycleId: plan.sessionId, namespace: 'guest', profileId: null,
    productId: 'multiplo', terminal: false, updatedAtUtc: new Date(0).toISOString(), plan,
    state: { phase: grouping.phase, activityIndex: selectedGroupingIndex, roundIndex: 0, currentActivity: selectedGroupingIndex,
      seed: plan.seed, attempts: [], firstAttempt: [], hints: [], audio: { enabled: true }, review: [], activeSeconds: 0,
      resolvedQuestionIndexes: [], evidence: [], pendingOperations: [], idempotency: {}, events: {}, consecutiveErrors: 0,
      c02Support: { version: 'c02.v1', activityId: grouping.id, consecutiveErrors: 1, hintUsed: false, hintOffered: true, hintDismissed: false, alternativeOffered: false, alternativeDismissed: false, alternativeSelected: false, assisted: false },
      activityStates: { [grouping.id]: { activityId: grouping.id, a: grouping.payload.a, b: grouping.payload.b, variant: grouping.payload.variant, totalFixed: grouping.payload.variant === 'redistribuir' ? grouping.payload.product : null, orientation: 'rows',
        groups: grouping.payload.initialGroups.slice(), initialGroups: grouping.payload.initialGroups.slice(), selectedGroup: 0,
        status: 'pending', accepted: false, continuable: true } }, confirmedInteractions: [], contextGeneration: 0 }
  };
  await page.evaluate((value) => localStorage.setItem('multiplo_checkpoint_v1_guest_multiplo', JSON.stringify(value)), fixture);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-adventure-start:not([disabled]):not([hidden])'); await page.click('#btn-adventure-start');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])'); await page.click('#btn-welcome-continue');
  await page.waitForSelector('#view-aventura.view-active');
  await page.waitForSelector('.adventure-grouping-card');
  assert.equal(await page.$eval('#adventure-grouping-add-group', (button) => button.disabled), true, 'Aventura conserva el número de grupos del ejercicio');
  assert.equal(await page.$eval('#adventure-grouping-remove-group', (button) => button.disabled), true, 'Aventura no permite invalidar la forma recuperable');
  await page.select('#adventure-grouping-group-select', '1');
  await page.click('#adventure-grouping-check');
  await page.waitForSelector('#btn-adventure-c02-hint');
  await page.click('#btn-adventure-c02-hint');
  await page.waitForSelector('.c02-hint');
  await page.screenshot({ path: evidence, fullPage: true });
  console.log(`E2E evidence: ${evidence} sha256=${crypto.createHash('sha256').update(fs.readFileSync(evidence)).digest('hex')}`);
  const before = await page.evaluate(() => ({ groups: window.__multiploApp.getAdventureAnswerState().groups, feedback: document.querySelector('.adventure-feedback')?.textContent, hint: document.querySelector('.c02-hint')?.textContent, operations: window.__multiploApp.getSessionRecovery().state.confirmedInteractions.length, checkpoint: window.__multiploApp.getSessionRecovery().state.activityStates }));
  assert.ok(before.groups.some((items) => items < grouping.payload.b));
  assert.match(before.feedback, /grupos deben ser iguales/);
  assert.ok(before.hint);
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForSelector('#btn-adventure-start:not([disabled]):not([hidden])'); await page.click('#btn-adventure-start');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])'); await page.click('#btn-welcome-continue');
  await page.waitForSelector('.adventure-grouping-card');
  const after = await page.evaluate(() => ({ groups: window.__multiploApp.getAdventureAnswerState().groups, feedback: document.querySelector('.adventure-feedback')?.textContent, hint: document.querySelector('.c02-hint')?.textContent, attempts: window.__multiploApp.getSessionRecovery().state.evidence.length, operations: window.__multiploApp.getSessionRecovery().state.confirmedInteractions.length, support: window.__multiploApp.getSessionRecovery().state.activityStates }));
  assert.deepEqual(after.groups, before.groups);
  assert.equal(after.feedback, before.feedback);
  assert.equal(after.hint, before.hint);
  assert.equal(after.attempts, 1, 'la recarga no debe duplicar el intento parcial');
  assert.equal(after.operations, before.operations, 'la recarga no debe duplicar la evidencia de interacción');
  await page.click('#adventure-grouping-group-select');
  await page.select('#adventure-grouping-group-select', '0');
  await page.click('#adventure-grouping-plus');
  const continued = await page.evaluate(() => ({ groups: window.__multiploApp.getAdventureAnswerState().groups, attempts: window.__multiploApp.getSessionRecovery().state.evidence.length, operations: window.__multiploApp.getSessionRecovery().state.confirmedInteractions.length }));
  assert.notDeepEqual(continued.groups, after.groups, 'la actividad recuperada sigue siendo interactuable');
  assert.equal(continued.attempts, after.attempts, 'continuar no duplica intentos');
  assert.equal(continued.operations, after.operations + 2, 'las dos interacciones visibles se registran una sola vez y no se duplican');
  const invalidFixture = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((item) => item.includes('checkpoint'));
    if (!key) throw new Error('no se encontró el checkpoint local');
    const checkpoint = JSON.parse(localStorage.getItem(key));
    const activityId = checkpoint.plan.activities[checkpoint.state.activityIndex].id;
    checkpoint.state.activityStates[activityId] = { ...checkpoint.state.activityStates[activityId], groups: [999], status: 'correct', accepted: true };
    return { key, checkpoint };
  });
  const safePage = await browser.newPage();
  await safePage.setRequestInterception(true);
  safePage.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else request.abort(); });
  await safePage.evaluateOnNewDocument((key, checkpoint) => localStorage.setItem(key, JSON.stringify(checkpoint)), invalidFixture.key, invalidFixture.checkpoint);
  await safePage.goto(`${base}/`, { waitUntil: 'domcontentloaded' }); await safePage.waitForSelector('#btn-adventure-start:not([disabled]):not([hidden])'); await safePage.click('#btn-adventure-start');
  await safePage.waitForSelector('#btn-welcome-continue:not([hidden])'); await safePage.click('#btn-welcome-continue');
  await safePage.waitForSelector('#view-aventura.view-active');
  await safePage.waitForSelector('#btn-adventure-safe-start', { timeout: 5000 });
  const invalid = await safePage.evaluate(() => ({ index: window.__multiploApp.getSessionRecovery().state.activityIndex, evidence: window.__multiploApp.getSessionRecovery().state.evidence.length }));
  await safePage.click('#btn-adventure-safe-start');
  const safe = await safePage.evaluate(() => ({ index: window.__multiploApp.getSessionRecovery().state.activityIndex, evidence: window.__multiploApp.getSessionRecovery().state.evidence.length }));
  assert.notEqual(safe.index, invalid.index, 'la actividad inválida ofrece una actividad segura del mismo plan');
  assert.equal(safe.evidence, invalid.evidence, 'iniciar una actividad segura no registra un resultado ficticio');
  assert.deepEqual(external, []);
});
