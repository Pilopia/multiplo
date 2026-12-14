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
    const requested = request.url === '/' ? '/index.html' : request.url.split('?')[0];
    const file = path.join(root, requested.replace(/^\//, ''));
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

test('M12 E2E local: plan adaptativo, refuerzo único, responsive y sin tráfico remoto', { timeout: 30000 }, async (t) => {
  const staticServer = server();
  await new Promise((resolve) => staticServer.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => staticServer.close(resolve)); });
  const page = await browser.newPage({});
  const requests = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:')) return request.abort();
    return request.continue();
  });
  page.on('request', (request) => { if (request.url().startsWith('http://127.0.0.1:')) requests.push(request.url()); });
  await page.setViewport({ width: 375, height: 667 });
  await page.goto(`http://127.0.0.1:${staticServer.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    window.__multiploApp.startNewRound(1, { bValues: [4, 1, 2, 3], modalities: [4, 2, 3, 5], randomFn: () => 0 });
    window.__multiploApp.navigateTo('aprende', { speak: false });
  });
  const adaptive = await page.evaluate(() => window.__multiploApp.getQuestionRound().questions.map((question) => question.adaptive));
  assert.equal(adaptive[0].mode, 'standard');
  assert.equal(adaptive[0].namespace, 'guest');
  await page.click('#btn-aprende-continue');
  const wrong = await page.evaluate(() => window.__multiploApp.getCurrentQuestion().alternatives.findIndex((item) => !item.isCorrect));
  await page.click(`.btn-option:nth-child(${wrong + 1})`);
  await page.waitForFunction(() => document.querySelector('#juego-feedback-box')?.hidden === false);
  await page.click(`.btn-option:nth-child(${wrong + 1})`);
  await page.waitForFunction(() => {
    const question = window.__multiploApp.getCurrentQuestion();
    const button = document.querySelector('#btn-juego-other-form');
    return question?.support?.consecutiveErrors >= 2 && button?.hidden === false;
  });
  await page.click('#btn-juego-other-form');
  const support = await page.evaluate(() => ({
    visible: !document.querySelector('#juego-support-panel').hidden,
    strategy: window.__multiploApp.getCurrentQuestion().support.reinforcement.strategy,
    adaptiveMode: window.__multiploApp.getCurrentQuestion().adaptiveSupport.mode,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
  }));
  assert.equal(support.visible, true);
  assert.equal(support.adaptiveMode, 'greater_support');
  assert.equal(support.overflow, false);
  await page.click('#btn-feedback-return');
  assert.equal(await page.$eval('#juego-support-panel', (node) => node.hidden), true);
  assert.equal(await page.$eval('#btn-juego-other-form', (node) => node.hidden), true);
  assert.equal(requests.every((url) => url.startsWith('http://127.0.0.1:')), true);
  await page.close();
});
