import test from 'node:test';
import os from 'node:os';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function server() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

async function openLocal(t) {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base) || request.url().startsWith('data:')) return request.continue();
    if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) return request.abort();
    external.push(request.url()); return request.abort();
  });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  return { page, external };
}

async function syntheticPlan(page, unsupported = false) {
  return page.evaluate((unsupportedFamily) => {
    window.__multiploApp.startNewRound(1, { seed: 'a02-e2e', counts: { warming: 1, practice: 3, closing: 1 } });
    const plan = window.__multiploApp.getSessionRecovery().plan;
    const source = plan.activities[0];
    const product = (activity, id, index) => ({ ...source, ...activity, id, index, phase: activity.phase, interaction: 'multiplication-choice-v1', family: 'multiplicacion', templateId: 'multiplicacion-template-1', payload: structuredClone(source.payload) });
    plan.activities[1] = unsupportedFamily ? { ...plan.activities[1], id: 'a02-unsupported', family: 'agrupaciones', templateId: 'agrupaciones-template-1', interaction: undefined } : product(plan.activities[1], 'a02-training', 1);
    if (!unsupportedFamily) {
      plan.activities[2] = product(plan.activities[2], 'a02-practice-2', 2);
      plan.activities[3] = product(plan.activities[3], 'a02-practice-3', 3);
    }
    plan.activities[4] = product(plan.activities[4], 'a02-closing', 4);
    window.__multiploApp.startAdventureWithPlan(plan);
    return plan;
  }, unsupported);
}

async function answerVisible(page, correct, input = 'click') {
  const state = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex].payload);
  const wrong = state.options.find((value) => value !== state.product);
  const selector = `[data-answer="${correct ? state.product : wrong}"]`;
  if (input === 'keyboard') { await page.focus(selector); await page.keyboard.press('Enter'); }
  else if (input === 'touch') { const box = await page.$eval(selector, (node) => { const rect = node.getBoundingClientRect(); return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }; }); await page.touchscreen.tap(box.x, box.y); }
  else await page.click(selector);
  return { state, wrong };
}

test('A02 E2E local resuelve producto obligatorio en Entrenamiento y Cierre', async (t) => {
  const { page, external } = await openLocal(t); await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true }); await syntheticPlan(page);
  await page.waitForSelector('#view-aventura.view-active');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  await page.screenshot({ path: path.join(os.tmpdir(), `a02-adventure-initial-360-${process.pid}.png`), fullPage: true });
  await answerVisible(page, false);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  const failedOptions = await page.$$eval('.adventure-options [data-answer]', (nodes) => nodes.map((node) => node.textContent));
  await page.focus('[data-answer]'); assert.equal(await page.evaluate(() => document.activeElement?.matches('[data-answer]')), true); await answerVisible(page, true, 'keyboard'); await page.click('#btn-adventure-next');
  assert.equal((await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex)), 1);
  assert.match(await page.$eval('#adventure-phase-label', (node) => node.textContent), /Entrenamiento/);
  await page.screenshot({ path: path.join(os.tmpdir(), `a02-adventure-training-360-${process.pid}.png`), fullPage: true });
  assert.deepEqual(await page.$$eval('.adventure-options [data-answer]', (nodes) => nodes.map((node) => node.textContent)), failedOptions);
  await answerVisible(page, false); await answerVisible(page, true, 'touch'); await page.click('#btn-adventure-next');
  await answerVisible(page, true); await page.click('#btn-adventure-next');
  await answerVisible(page, true); await page.click('#btn-adventure-next');
  assert.equal((await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex)), 4);
  assert.match(await page.$eval('#adventure-phase-label', (node) => node.textContent), /Estiramiento/);
  assert.doesNotMatch(await page.$eval('.adventure-feedback', (node) => node.textContent), /Inténtalo|Correcto/);
  await page.screenshot({ path: path.join(os.tmpdir(), `a02-adventure-closing-360-${process.pid}.png`), fullPage: true });
  await answerVisible(page, false); await answerVisible(page, true); await page.click('#btn-adventure-next');
  assert.deepEqual(external, []);
});

test('A02 E2E local conserva una familia no soportada fuera de multiplicación', async (t) => {
  const { page, external } = await openLocal(t); await syntheticPlan(page, true);
  await page.waitForSelector('#view-aventura.view-active');
  await answerVisible(page, true); await page.click('#btn-adventure-next');
  assert.equal((await page.$$('.adventure-options')).length, 0);
  assert.equal(await page.$eval('#adventure-activity', (node) => node.textContent.includes('multiplicación')), false);
  assert.deepEqual(external, []);
});
