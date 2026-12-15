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
  await page.click('#btn-start-game');
  await page.waitForFunction(() => !document.querySelector('#btn-welcome-continue').hidden || !document.querySelector('#levels-section').hidden);
  if (await page.$eval('#btn-welcome-continue', (node) => !node.hidden)) await page.click('#btn-welcome-continue');
  await page.waitForFunction(() => !document.querySelector('#btn-adventure-start').hidden);
  await page.click('#btn-adventure-start');
  await page.waitForSelector('#view-aventura.view-active');
  const initial = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(initial.plan.version, 2);
  assert.equal(initial.state.phase, 'warming');
  assert.equal(await page.$eval('#view-aprende', (node) => node.hidden), true);
  assert.equal(await page.$eval('#btn-adventure-skip', (node) => node.hidden), true);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  await page.screenshot({ path: path.join(os.tmpdir(), `req-135-adventure-initial-${process.pid}.png`), fullPage: true });
  await page.click('#btn-adventure-next');
  assert.equal((await page.evaluate(() => window.__multiploApp.getSessionRecovery())).state.activityIndex, 0);
  const first = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[0]);
  const wrong = first.payload.options.find((value) => value !== first.payload.product);
  await page.focus(`[data-answer="${wrong}"]`);
  await page.keyboard.press('Enter');
  assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), /Inténtalo|Try|Tente/);
  assert.doesNotMatch(await page.$eval('.adventure-feedback', (node) => node.textContent), new RegExp(String(first.payload.product)));
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  await page.screenshot({ path: path.join(os.tmpdir(), `req-135-adventure-retry-${process.pid}.png`), fullPage: true });
  await page.focus(`[data-answer="${first.payload.product}"]`);
  await page.keyboard.press('Space');
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  assert.equal(await page.$eval('.adventure-feedback', (node, product) => node.textContent.includes(String(product)), first.payload.product), true);
  await page.screenshot({ path: path.join(os.tmpdir(), `req-135-adventure-correct-${process.pid}.png`), fullPage: true });
  await page.click(`[data-answer="${wrong}"]`);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  await page.click('#btn-adventure-next');
  const progressed = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(progressed.state.activityIndex, 1);
  assert.equal(await page.$eval('#adventure-activity', (node, product) => node.querySelector('.adventure-feedback')?.textContent.includes(String(product)) || false, first.payload.product), false);
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  }
  await page.close();
});
