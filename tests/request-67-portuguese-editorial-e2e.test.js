import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function serve() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #67 E2E local: PT habilitado, invitado, selector, familias, foco y responsive', async (t) => {
  const server = serve(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const external = [];
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) { request.abort(); return; } if (!request.url().startsWith(base) && !request.url().startsWith('data:')) { external.push(request.url()); request.abort(); } else request.continue(); });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.setItem('multiplo_language_preference_v1_guest', 'pt-BR'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game');
  assert.equal(await page.$eval('#btn-start-game', (node) => node.textContent.trim()), 'Jogar grátis');
  assert.equal(await page.$eval('.language-selector option[value="pt-BR"]', (node) => node.disabled), false);
  assert.equal(await page.$eval('#families-link', (node) => node.href), 'https://pilopia.com/familias/');
  await page.focus('#btn-start-game'); assert.equal(await page.evaluate(() => document.activeElement.id), 'btn-start-game');
  for (const width of [360, 768, 1280]) { await page.setViewport({ width, height: 800 }); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)); }
  assert.deepEqual(external, []);
});
