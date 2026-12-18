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
    const file = path.join(root, request.url === '/' ? 'index.html' : request.url.replace(/^\//, '').split('?')[0]);
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

test('AI-03 E2E local: seis familias permanecen disponibles para motores y la entrada infantil es Aventura', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const requests = [];
  page.on('request', (request) => { if (!request.url().startsWith('http://127.0.0.1')) requests.push(request.url()); });
  await page.goto(`http://127.0.0.1:${httpServer.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([disabled])'); await page.click('#btn-start-game'); await page.waitForSelector('#btn-welcome-continue:not([hidden])'); await page.click('#btn-welcome-continue'); await page.waitForSelector('#view-aventura.view-active');
  assert.deepEqual(await page.evaluate(() => import('/js/activity-catalog.js').then(({ ACTIVITY_CATALOG }) => ACTIVITY_CATALOG.map((item) => item.family))), ['agrupaciones', 'sumas-repetidas', 'series-conteo', 'patrones', 'multiplicacion', 'memoria-asociacion']);
  assert.equal(await page.$('#btn-optional-practice'), null);
  assert.equal(await page.$('#btn-grouping-practice'), null);
  assert.ok(await page.$eval('#adventure-activity', (node) => node.textContent.length > 0));
  assert.deepEqual(requests.filter((url) => !url.includes('fonts.googleapis.com') && !url.includes('fonts.gstatic.com')), []);
  await page.close();
});
