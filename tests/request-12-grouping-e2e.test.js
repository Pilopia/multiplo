import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function server() { return http.createServer((req, res) => { let file = decodeURI(req.url.split('?')[0]); if (file === '/') file = '/index.html'; const full = path.join(root, file.slice(1)); if (!fs.existsSync(full)) { res.writeHead(404); res.end(); return; } const ext = path.extname(full); const mime = ext === '.html' ? 'text/html' : ext === '.css' ? 'text/css' : ext === '.js' ? 'application/javascript' : ext === '.svg' ? 'image/svg+xml' : 'application/octet-stream'; res.writeHead(200, { 'content-type': mime }); fs.createReadStream(full).pipe(res); }); }

test('Request #12 E2E: práctica por teclado, orientación explícita, feedback y retorno', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); await page.setViewport({ width: 360, height: 800 });
  await page.goto(`http://127.0.0.1:${httpServer.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.click('#btn-start-game');
  await page.waitForFunction(() => !document.querySelector('#levels-section').hidden || !document.querySelector('#btn-welcome-continue').hidden);
  if (await page.$eval('#btn-welcome-continue', (node) => !node.hidden)) await page.click('#btn-welcome-continue');
  await page.waitForSelector('#levels-section:not([hidden])');
  assert.equal(await page.$('#btn-grouping-practice'), null, 'la entrada infantil directa al catálogo fue sustituida por Aventura');
  await page.waitForSelector('#btn-adventure-start:not([hidden])');
  assert.equal(await page.$('#btn-adventure-start') !== null, true);
  assert.equal(await page.evaluate(() => window.__multiploApp.getCurrentView()), 'inicio');
  await page.click('#btn-adventure-start'); await page.waitForSelector('#view-aventura.view-active');
  assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities.some((item) => item.family === 'agrupaciones' && item.activityType === 'required')), true, 'la agrupación se consume dentro de Aventura');
  const warm = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[0]);
  await page.click(`[data-answer="${warm.payload.product}"]`); await page.click('#btn-adventure-next');
  await page.waitForSelector('.adventure-grouping-card');
  const payload = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex].payload);
  await page.click('#adventure-grouping-check');
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
  const invalid = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(invalid.state.evidence.at(-1).format, 'agrupaciones');
  assert.equal(invalid.state.evidence.at(-1).firstAttemptCorrect, false);
  for (let index = 0; index < payload.solution.groups.length; index += 1) {
    await page.select('#adventure-grouping-group-select', String(index));
    const current = await page.$eval('#adventure-grouping-items', (node) => Number(node.textContent));
    for (let count = current; count < payload.solution.groups[index]; count += 1) await page.click('#adventure-grouping-plus');
  }
  await page.focus('#adventure-grouping-check'); await page.keyboard.press('Enter');
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  assert.match(await page.$eval('#adventure-activity', (node) => node.textContent), /tres grupos|grupos/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
});
