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
    response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #144 B08 E2E local: entrada normal conserva objetivo dirigido y no usa red externa', async (t) => {
  const httpServer = server();
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else { external.push(request.url()); request.abort(); } });
  await page.setViewport({ width: 375, height: 667, isMobile: true, hasTouch: true });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.evaluate(() => { window.__multiploApp.startNewRound(1, { seed: 'b08-e2e', counts: { warming: 1, practice: 3, closing: 1 }, includeGrouping: true, includeRepeatedSums: true, includePatterns: true, includeMemory: true, includeB07: true }); window.__multiploApp.startAdventure(); });
  await page.waitForSelector('#view-aventura.view-active');
  const visible = await page.evaluate(() => ({ text: document.querySelector('#view-aventura')?.textContent || '', activity: window.__multiploApp.getSessionRecovery().plan.activities[0] }));
  assert.match(visible.text, /×/);
  assert.equal(visible.activity.payload.a, 1);
  const answer = visible.activity.payload.product;
  await page.click(`[data-answer="${answer}"]`);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  await page.click('#btn-adventure-next');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  assert.deepEqual(external.filter((url) => !url.startsWith('https://fonts.googleapis.com/') && !url.startsWith('https://fonts.gstatic.com/')), []);
});
