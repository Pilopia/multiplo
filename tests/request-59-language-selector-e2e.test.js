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
    const ext = path.extname(file);
    response.writeHead(200, { 'content-type': ext === '.js' ? 'application/javascript' : ext === '.css' ? 'text/css' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #59 E2E local: selector en encabezado/ajustes, teclado, responsive y sin red externa', async (t) => {
  const httpServer = server();
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const external = [];
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) { request.abort(); return; }
    if (!request.url().startsWith(base) && !request.url().startsWith('data:')) { external.push(request.url()); request.abort(); } else request.continue();
  });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#language-selector-header select');
  assert.deepEqual(await page.$$eval('#language-selector-header option', (options) => options.map((option) => ({ text: option.textContent, disabled: option.disabled }))), [
    { text: 'Español', disabled: false }, { text: 'Português (Brasil)', disabled: false }, { text: 'English', disabled: false }
  ]);
  assert.equal(await page.$eval('#language-selector-header select', (select) => select.getAttribute('aria-label')), 'Seleccionar idioma');
  await page.focus('#language-selector-header select');
  assert.ok(await page.evaluate(() => document.querySelector('#language-selector-header select') === document.activeElement));
  await page.click('#btn-save-progress');
  await page.waitForSelector('#language-selector-settings select');
  assert.equal(await page.$eval('#families-link', (link) => link.href), 'https://pilopia.com/familias/');
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  }
  assert.deepEqual(external, []);
});
