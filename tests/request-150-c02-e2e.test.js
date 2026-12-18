import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
const evidenceDir = fs.mkdtempSync(path.join(os.tmpdir(), `req150-c02-${process.pid}-`));
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
function server() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

test('C02 Chromium: dos errores, pista voluntaria, fallo posterior y alternativa desde Jugar', async (t) => {
  const local = stagingUrl ? null : server();
  if (local) await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl || `http://127.0.0.1:${local.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new Error('audio-fallback')); });
  t.after(async () => { await browser.close(); if (local) await new Promise((resolve) => local.close(resolve)); });
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.screenshot({ path: path.join(evidenceDir, 'start.png'), fullPage: true });
  await page.waitForSelector('#view-aventura.view-active');
  const beforeSupport = await page.evaluate(() => {
    const session = window.__multiploApp.getSessionRecovery();
    const activity = session.plan.activities[session.state.activityIndex];
    return { activityId: activity.id, objective: activity.objective, progression: window.__multiploApp.getProgressionState() };
  });
  const wrong = await page.$eval('.adventure-options button', (button) => {
    const operation = document.querySelector('.adventure-operation')?.textContent || '';
    const [a, b] = operation.split('×').map((value) => Number(value.trim()));
    const buttons = [...document.querySelectorAll('.adventure-options button')];
    return buttons.find((candidate) => Number(candidate.textContent) !== a * b)?.textContent;
  });
  assert.ok(wrong);
  await page.click(`[data-answer="${wrong}"]`); await page.click(`[data-answer="${wrong}"]`);
  await page.waitForSelector('#btn-adventure-c02-hint');
  assert.match(await page.$eval('.c02-support-offer', (node) => node.textContent), /pista/i);
  await page.screenshot({ path: path.join(evidenceDir, 'hint.png'), fullPage: true });
  await page.click('#btn-adventure-c02-hint');
  assert.match(await page.$eval('.c02-hint', (node) => node.textContent), /grupos|cuenta/i);
  const beforeReload = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.c02Support);
  await page.screenshot({ path: path.join(evidenceDir, 'continuity.png'), fullPage: true });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__multiploApp?.getSessionRecovery?.()));
  await page.evaluate(() => window.__multiploApp.navigateTo('aventura'));
  await page.waitForSelector('#view-aventura.view-active');
  const afterReload = await page.evaluate(() => ({
    support: window.__multiploApp.getSessionRecovery().state.c02Support,
    hintCount: document.querySelectorAll('.c02-hint').length,
    hintOfferCount: document.querySelectorAll('#btn-adventure-c02-hint').length
  }));
  assert.equal(afterReload.support.activityId, beforeReload.activityId);
  assert.equal(afterReload.support.hintUsed, true);
  assert.equal(afterReload.support.consecutiveErrors, beforeReload.consecutiveErrors);
  assert.equal(afterReload.hintCount, 1, 'la pista recuperada no se duplica');
  assert.equal(afterReload.hintOfferCount, 0, 'la oferta de pista no reaparece tras usarla');
  await page.click(`[data-answer="${wrong}"]`);
  await page.waitForSelector('#btn-adventure-c02-alternative');
  assert.match(await page.$eval('.c02-support-offer', (node) => node.textContent), /representación/i);
  await page.screenshot({ path: path.join(evidenceDir, 'alternative.png'), fullPage: true });
  await page.click('#btn-adventure-c02-alternative');
  assert.equal(await page.$('.c02-alternative') !== null, true);
  const afterSupport = await page.evaluate((activityId) => {
    const session = window.__multiploApp.getSessionRecovery();
    const activity = session.plan.activities[session.state.activityIndex];
    const evidence = session.state.evidence.filter((item) => item.activityId === activityId).at(-1);
    return { activityId: activity.id, objective: activity.objective, progression: window.__multiploApp.getProgressionState(), evidence };
  }, beforeSupport.activityId);
  assert.equal(afterSupport.objective, beforeSupport.objective);
  assert.deepEqual(afterSupport.progression, beforeSupport.progression);
  assert.equal(afterSupport.evidence.objective, beforeSupport.objective);
  assert.equal(afterSupport.evidence.assisted, true);
  assert.equal(afterSupport.evidence.representation.helped, true);
  assert.equal(afterSupport.evidence.accredited, false);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  assert.deepEqual(external, []);
});
