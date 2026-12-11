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

test('AI-03 E2E local: invitado ve seis familias y puede abrir una actividad sin red', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const requests = [];
  page.on('request', (request) => { if (!request.url().startsWith('http://127.0.0.1')) requests.push(request.url()); });
  await page.goto(`http://127.0.0.1:${httpServer.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.click('#btn-start-game'); await page.waitForSelector('#levels-section:not([hidden])');
  await page.click('#btn-optional-practice'); await page.waitForSelector('#optional-practice-catalog');
  assert.deepEqual(await page.$$eval('[data-activity-family]', (items) => items.filter((item) => item.matches('article')).map((item) => item.dataset.activityFamily)), ['agrupaciones', 'sumas-repetidas', 'series-conteo', 'patrones', 'multiplicacion', 'memoria-asociacion']);
  await page.click('[data-activity-family="multiplicacion"].adventure-activity-start');
  await page.waitForSelector('#optional-practice-activity:not([hidden])');
  assert.ok(await page.$eval('#optional-practice-prompt', (node) => node.textContent.length > 0));
  assert.deepEqual(requests.filter((url) => !url.includes('fonts.googleapis.com') && !url.includes('fonts.gstatic.com')), []);
  await page.close();
});
