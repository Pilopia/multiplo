import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
function server() {
  return http.createServer((request, response) => {
    const requested = decodeURIComponent((request.url || '/').split('?')[0]);
    const file = path.resolve(root, requested === '/' ? 'index.html' : requested.replace(/^\/+/, ''));
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : path.extname(file) === '.svg' ? 'image/svg+xml' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

test('Request #151 Chromium: invitado móvil inicia sin adultos y retorno restaura foco', async (t) => {
  const local = stagingUrl ? null : server();
  if (local) await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl || `http://127.0.0.1:${local.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort();
    else { external.push(request.url()); request.abort(); }
  });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  t.after(async () => { await browser.close(); if (local) await new Promise((resolve) => local.close(resolve)); });
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });

  const initial = await page.evaluate(() => ({ adultHidden: document.getElementById('identity-surface').hidden, childVisible: !document.getElementById('child-home-surface').hidden, overflow: document.documentElement.scrollWidth <= document.documentElement.clientWidth }));
  assert.deepEqual(initial, { adultHidden: true, childVisible: true, overflow: true });
  await page.click('#btn-start-game');
  await page.waitForFunction(() => !document.getElementById('btn-welcome-continue').hidden || !document.getElementById('levels-section').hidden);
  if (await page.$eval('#btn-welcome-continue', (button) => !button.hidden)) await page.click('#btn-welcome-continue');
  await page.waitForSelector('#levels-section:not([hidden])');
  await page.screenshot({ path: `/tmp/request-151-c03-child-360-${process.pid}.png`, fullPage: true });
  assert.equal(await page.$eval('#identity-surface', (node) => node.hidden), true);
  assert.equal(await page.$eval('#view-inicio', (node) => node.querySelector('#btn-google-login') === null || node.querySelector('#identity-surface').hidden), true);

  await page.click('#btn-save-progress');
  await page.waitForSelector('#identity-surface:not([hidden])');
  assert.equal(await page.$eval('#child-home-surface', (node) => node.hidden), false);
  assert.equal(await page.$eval('#btn-google-login', (node) => document.activeElement === node), true);
  assert.equal(await page.$eval('#families-link', (node) => node.href), 'https://pilopia.com/familias/');
  await page.click('#btn-adult-back');
  await page.waitForSelector('#identity-surface[hidden]');
  const returned = await page.evaluate(() => ({ current: document.activeElement?.id, adultHidden: document.getElementById('identity-surface').hidden, childVisible: !document.getElementById('child-home-surface').hidden, overflow: document.documentElement.scrollWidth <= document.documentElement.clientWidth }));
  await page.screenshot({ path: `/tmp/request-151-c03-return-360-${process.pid}.png`, fullPage: true });
  assert.deepEqual(returned, { current: 'btn-save-progress', adultHidden: true, childVisible: true, overflow: true });
  assert.deepEqual(external, []);
});
