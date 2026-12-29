import { enterAppleWorld } from './world-map-entry-helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry, advanceUntilProductActivity } from './e2e-tabla1-helper.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
function server() { return http.createServer((request, response) => { const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; } const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html'; response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response); }); }

test('AI-02 E2E local: plan v2, tres fases, recarga, responsive y red externa bloqueada', async (t) => {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (request.url().startsWith('https://fonts.googleapis.com/') || request.url().startsWith('https://fonts.gstatic.com/')) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.__multiploApp?.startNewRound));
  await page.evaluate(() => window.__multiploApp.startNewRound(1, { seed: 'e2e-adventure', counts: { warming: 2, practice: 4, closing: 2 } }));
  const before = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(before.plan.version, 2);
  assert.deepEqual(before.plan.phases, ['warming', 'practice', 'closing']);
  assert.deepEqual(before.plan.activities.reduce((counts, item) => { counts[item.phase] += 1; return counts; }, { warming: 0, practice: 0, closing: 0 }), { warming: 2, practice: 4, closing: 2 });
  await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  await page.reload({ waitUntil: 'domcontentloaded' });
  const after = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(after.plan.seed, 'e2e-adventure');
  assert.deepEqual(after.plan.activities, before.plan.activities);
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) { await page.setViewport(viewport); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)); }
  assert.deepEqual(external, []);
  await page.close();
});

test('Aventura E2E local: bloquea, reintenta, acierta y avanza una sola vez', async (t) => {
  const httpServer = stagingUrl ? null : server();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => request.url().startsWith(base) ? request.continue() : request.abort());
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await enterAppleWorld(page);
  await page.waitForSelector('#view-aventura.view-active');
  await completeTabla1Entry(page);
  await advanceUntilProductActivity(page);
  const initial = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(initial.plan.version, 2);
  assert.equal(initial.state.phase, 'practice');
  assert.equal(await page.$eval('#view-aprende', (node) => node.hidden), true);
  assert.equal(await page.$eval('#btn-adventure-skip', (node) => node.hidden), true);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.hidden), true);
  await page.screenshot({ path: path.join(os.tmpdir(), `req-135-adventure-initial-${process.pid}.png`), fullPage: true });
  assert.equal(await page.evaluate(() => window.__multiploApp.advanceAdventure()), false);
  assert.ok((await page.evaluate(() => window.__multiploApp.getSessionRecovery())).state.activityIndex >= 1);
  const first = await page.evaluate(() => { const s = window.__multiploApp.getSessionRecovery(); return s.plan.activities[s.state.activityIndex]; });
  const wrongOpt = await page.$eval('.mm-choice [data-answer]:not([data-answer="' + first.payload.product + '"])', (el) => Number(el.dataset.answer)).catch(() => first.payload.options.find((opt) => (typeof opt === 'object' ? !opt.valid : opt !== first.payload.product)));
  const rightOpt = first.payload.options.find((opt) => (typeof opt === 'object' ? opt.valid : opt === first.payload.product));
  const wrong = typeof wrongOpt === 'object' ? wrongOpt.id : wrongOpt;
  const right = typeof rightOpt === 'object' ? rightOpt.id : rightOpt;
  await page.focus(`[data-answer="${wrong}"]`);
  await page.keyboard.press('Enter');
  assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), /Inténtalo|Aún no|Try|Tente|Ainda não/);
  assert.equal(await page.$eval('.adventure-feedback', (node) => node.classList.contains('feedback-success')), false);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  await page.screenshot({ path: path.join(os.tmpdir(), `req-135-adventure-retry-${process.pid}.png`), fullPage: true });
  await page.focus(`[data-answer="${right}"]`);
  await page.keyboard.press('Space');
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  assert.equal(await page.$eval('.adventure-feedback', (node) => node.classList.contains('feedback-success')), true);
  await page.screenshot({ path: path.join(os.tmpdir(), `req-135-adventure-correct-${process.pid}.png`), fullPage: true });
  await page.click(`[data-answer="${wrong}"]`);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  await page.click('#btn-adventure-next');
  const progressed = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(progressed.state.activityIndex, initial.state.activityIndex + 1);
  assert.equal(await page.$eval('#adventure-activity', (node) => node.querySelector('.adventure-feedback')?.classList.contains('feedback-success') || false), false);
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  }
  await page.close();
});
