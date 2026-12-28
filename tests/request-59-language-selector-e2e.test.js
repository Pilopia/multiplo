import { openAdultArea, selectGameLanguage, openWorldMap } from './world-map-entry-helpers.js';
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
  await page.waitForSelector('#language-selector-header .language-flag[data-locale="es-419"]');
  assert.deepEqual(await page.$$eval('#language-selector-header .language-flag', (buttons) => buttons.map((button) => [button.dataset.locale, button.ariaLabel, button.disabled, button.querySelector('img').getAttribute('src').split('/').at(-1)])), [
    ['en-US', 'English', false, 'us.svg'], ['es-419', 'Español', false, 'es.svg'], ['pt-BR', 'Português (Brasil)', false, 'br.svg']
  ]);
  assert.equal(await page.$('#language-selector-header select'), null);
  assert.equal(await page.$('#btn-sound-toggle'), null);
  await page.focus('#language-selector-header [data-locale="en-US"]');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.documentElement.lang === 'en-US');
  assert.equal(await page.$eval('#language-selector-header [aria-pressed="true"]', (el) => el.dataset.locale), 'en-US');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.locale), 'en-US');
  await selectGameLanguage(page, 'es-419');
  await openWorldMap(page);
  assert.equal(await page.$eval('#view-mapa', (el) => /Opciones para adultos/i.test(el.innerText)), false);
  await openAdultArea(page);
  await page.waitForSelector('#language-selector-settings .language-flag[data-locale="es-419"]');
  assert.equal(await page.$eval('#families-link', (link) => link.href), 'https://pilopia.com/familias/');
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  }
  assert.deepEqual(external, []);
});
