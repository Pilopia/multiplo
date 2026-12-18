import test from 'node:test';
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
    const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

test('Request #72 E2E local: persistencia, recarga, repetición, invitado y responsive sin red', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const external = []; const errors = [];
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__multiploApp?.getRewards);
  const first = await page.evaluate(() => window.__multiploApp.processRewardEvent({ id: 'cycle-e2e', type: 'cycle.completed', confirmed: true, cycleId: 'e2e-1', varied: true, representations: ['groups', 'sum', 'array'] }));
  const duplicate = await page.evaluate(() => window.__multiploApp.processRewardEvent({ id: 'cycle-e2e', type: 'cycle.completed', confirmed: true, cycleId: 'e2e-1', varied: true, representations: ['groups', 'sum', 'array'] }));
  assert.equal(first.granted.length, 2, 'primer ciclo y tres representaciones se otorgan una vez');
  assert.deepEqual(duplicate.granted, []);
  assert.equal((await page.evaluate(() => window.__multiploApp.getRewards())).badges.length, 2);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__multiploApp?.getRewards);
  assert.equal((await page.evaluate(() => window.__multiploApp.getRewards())).badges.length, 2);
  await page.waitForSelector('#btn-start-game:not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('#view-aventura.view-active');
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
});

test('Request #72 E2E local: almacenamiento fallido mantiene juego y aviso honesto', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); await page.setRequestInterception(true); page.on('request', (request) => request.url().startsWith(base) ? request.continue() : request.abort());
  await page.goto(base, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.__multiploApp?.getRewards);
  const result = await page.evaluate(() => {
    const original = window.localStorage.setItem;
    window.localStorage.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
    const output = window.__multiploApp.processRewardEvent({ id: 'quota-e2e', type: 'cycle.completed', confirmed: true, cycleId: 'quota' });
    window.localStorage.setItem = original;
    return { persistent: output.persistent, badges: output.state.badges.length, banner: document.querySelector('#storage-status-banner')?.textContent || '' };
  });
  assert.equal(result.persistent, false); assert.equal(result.badges, 1); assert.match(result.banner, /persistencia no está garantizada/);
});

test('Request #72 E2E local: refuerzo tras dos errores se otorga al cerrar el ciclo real', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => request.url().startsWith(base) ? request.continue() : request.abort());
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__multiploApp?.getCurrentQuestion);
  await page.waitForSelector('#btn-start-game:not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])'); if (await page.$eval('#btn-welcome-continue', (node) => !node.hidden)) await page.click('#btn-welcome-continue');
  await page.waitForSelector('#view-aventura.view-active');
  await page.evaluate(() => window.__multiploApp.startNewRound(1, { bValues: [1, 2, 3, 4], modalities: [2, 3, 4, 5], randomFn: () => 0 }));
  await page.evaluate(() => window.__multiploApp.navigateTo('aprende', { speak: false }));
  await page.click('#btn-aprende-continue');

  const wrong = await page.evaluate(() => { const question = window.__multiploApp.getCurrentQuestion(); const option = question.alternatives.find((item) => !item.isCorrect); return option.product ?? option.value; });
  await page.evaluate((value) => [...document.querySelectorAll('.btn-option:not([hidden])')].find((button) => button.dataset.option === String(value))?.click(), wrong);
  await page.evaluate((value) => [...document.querySelectorAll('.btn-option:not([hidden])')].find((button) => button.dataset.option === String(value))?.click(), wrong);
  await page.waitForSelector('#btn-juego-other-form:not([hidden])');
  await page.click('#btn-juego-other-form');
  await page.click('#btn-feedback-return');

  await page.evaluate(() => {
    const question = window.__multiploApp.getCurrentQuestion();
    const correct = question.alternatives.find((option) => option.isCorrect || option.product === question.product);
    const value = question.modalidad === 5 ? correct.product : correct.value;
    document.querySelector(`[data-option="${value}"]`).click();
  });
  await page.click('#btn-juego-continue');
  for (let index = 1; index < 4; index += 1) {
    await page.evaluate(() => {
      const question = window.__multiploApp.getCurrentQuestion();
      const correct = question.alternatives.find((option) => option.isCorrect || option.product === question.product);
      const value = question.modalidad === 5 ? correct.product : correct.value;
      document.querySelector(`[data-option="${value}"]`).click();
    });
    await page.click('#btn-juego-continue');
  }
  await page.waitForSelector('#view-fin.view-active');
  const result = await page.evaluate(() => ({
    rewardStatus: document.querySelector('#fin-reward-status')?.textContent || '',
    rewards: window.__multiploApp.getRewards(),
    accessoryState: window.__multiploApp.getAccessoryState(),
    composition: window.__multiploApp.getAccessoryComposition('celebrando'),
    question: window.__multiploApp.getQuestionRound().questions[0]
  }));
  assert.match(result.rewardStatus, /logro/i);
  assert.ok(result.rewards.achievements['achievement.reinforcement-after-difficulty']);
  assert.ok(result.rewards.accessories['accessory.shoes']);
  assert.equal(result.question.support.returnedFromReinforcement, true);
  const visibleLayers = await page.evaluate(() => [...document.querySelectorAll('[data-accessory-layer]')].map((node) => node.dataset.accessoryLayer));
  const grantedAccessories = Object.keys(result.rewards.accessories);
  const composedAccessories = result.composition.layers.map(({ id }) => id);
  assert.ok(grantedAccessories.every((id) => composedAccessories.includes(id)), JSON.stringify({ visibleLayers, composedAccessories, accessoryState: result.accessoryState, grantedAccessories }));
});
