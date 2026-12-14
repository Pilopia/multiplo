import assert from 'node:assert/strict';
import { test } from 'node:test';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const baseUrl = process.env.MULTIPLO_STAGING_URL;
const root = process.cwd();
function localServer() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

test('smoke E2E usa MULTIPLO_STAGING_URL si existe o servidor local sin red pública', async (t) => {
  const local = baseUrl ? null : localServer();
  if (local) await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const target = baseUrl || `http://127.0.0.1:${local.address().port}`;
  const browser = await puppeteer.launch({
    executablePath: chromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });
  t.after(async () => { await browser.close(); if (local) await new Promise((resolve) => local.close(resolve)); });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = request.url();
    if (url.startsWith(target) || url.startsWith('data:') || url.startsWith('blob:')) request.continue();
    else request.abort();
  });
  const response = await page.goto(`${target}/`, { waitUntil: 'networkidle2', timeout: 30000 });
  assert.equal(response.status(), 200);
  await page.waitForSelector('#btn-start-game:not([disabled])');
  assert.match(await page.$eval('#btn-start-game', (node) => node.textContent.trim()), /gratis|free/i);
  await page.click('#btn-start-game');
  await page.waitForSelector('#levels-section:not([hidden])');
  await page.$eval('#btn-level-1', (node) => { node.scrollIntoView({ block: 'center' }); node.click(); });
  await page.waitForSelector('#view-aprende.view-active');
  await page.click('#btn-aprende-continue');
  await page.waitForSelector('#view-juego:not([hidden])');
  await page.evaluate(() => window.__multiploApp.startAdventure(1, { seed: 'staging-lan-child' }));
  await page.waitForSelector('#view-aventura.view-active');
  assert.ok(await page.$eval('#adventure-phase-label', (node) => node.textContent.trim()));
  assert.deepEqual(errors, []);
});
