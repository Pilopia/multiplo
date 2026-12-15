import test from 'node:test';
import os from 'node:os';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
function server() { return http.createServer((request, response) => { const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; } response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' }); fs.createReadStream(file).pipe(response); }); }

test('Request #143 B07 E2E local: error visible antes del acierto, avance único y red bloqueada', async (t) => {
  const httpServer = stagingUrl ? null : server(); if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = []; await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else { external.push(request.url()); request.abort(); } });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true }); await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { window.__multiploApp.startNewRound(1, { seed: 'b07-e2e', includeB07: true, counts: { warming: 1, practice: 3, closing: 1 } }); window.__multiploApp.startAdventure(); });
  await page.waitForSelector('#view-aventura.view-active');
  for (let guard = 0; guard < 8; guard += 1) {
    const template = await page.evaluate(() => window.__multiploApp.getSessionRecovery()?.plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex]?.templateId);
    if (template === 'multiplicacion-template-2' || template === 'multiplicacion-template-3') {
      const options = await page.$$('[data-b07-option]'); assert.equal(options.length, 3);
      const valid = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex].payload.options.find((option) => option.valid).id);
      const wrong = await page.$(`[data-b07-option]:not([data-b07-option="${valid}"])`); await wrong.click();
      assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true); assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), /Aún no/);
      await page.click(`[data-b07-option="${valid}"]`); assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
      const before = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex); await page.click('#btn-adventure-next'); await page.waitForFunction((index) => window.__multiploApp.getSessionRecovery().state.activityIndex !== index, {}, before); const after = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex); await page.click('#btn-adventure-next'); assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex), after); break;
    }
    const next = await page.$('#btn-adventure-next:not([disabled])'); if (next) await next.click(); else { const choice = await page.$('[data-answer], [data-series-answer], [data-pattern-answer], [data-pattern-rule]'); if (choice) await choice.click(); else throw new Error('No hay control visible para llegar a B07.'); }
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  await page.screenshot({ path: path.join(os.tmpdir(), `request-143-b07-${process.pid}.png`), fullPage: true });
  assert.deepEqual(external.filter((url) => !url.startsWith('https://fonts.googleapis.com/') && !url.startsWith('https://fonts.gstatic.com/')), []);
});
