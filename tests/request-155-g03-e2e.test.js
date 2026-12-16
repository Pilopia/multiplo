import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();

function server() {
  return http.createServer((request, response) => {
    const requested = decodeURIComponent((request.url || '/').split('?')[0]);
    const file = path.resolve(root, requested === '/' ? 'index.html' : requested.replace(/^\/+/, ''));
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404); response.end(); return;
    }
    const type = path.extname(file) === '.js' ? 'application/javascript'
      : path.extname(file) === '.css' ? 'text/css' : path.extname(file) === '.svg' ? 'image/svg+xml' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

test('Request #155 Chromium: adulto distingue indisponibilidad y niño continúa como invitado', async (t) => {
  const local = server();
  await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${local.address().port}`;
  const artifactDir = fs.mkdtempSync(path.join(os.tmpdir(), `multiplo-req155-${process.pid}-`));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  const external = [];
  const apiRequests = [];
  await page.setRequestInterception(true);
  page.on('request', async (request) => {
    const url = request.url();
    if (url.startsWith(base) || url.startsWith('data:')) return void request.continue();
    if (url === 'https://api.pilopia.com/api/v1/auth/google/start') {
      if (request.method() === 'POST') apiRequests.push(url);
      if (request.method() === 'OPTIONS') {
        return request.respond({ status: 204, headers: {
          'access-control-allow-origin': base,
          'access-control-allow-credentials': 'true',
          'access-control-allow-methods': 'POST, OPTIONS',
          'access-control-allow-headers': 'content-type'
        } }).catch((error) => console.error(`req155:respond-error:${error.message}`));
      }
      return request.respond({
        status: 423,
        headers: { 'access-control-allow-origin': base, 'access-control-allow-credentials': 'true', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' },
        contentType: 'application/json',
        body: JSON.stringify({ code: 'SERVICE_LOCKED', token: 'secret-token', csrf: 'secret-csrf', internalUrl: 'https://internal.invalid' })
      }).catch((error) => console.error(`req155:respond-error:${error.message}`));
    }
    if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(url)) return void request.abort();
    external.push(url); request.abort();
  });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  t.after(async () => { await browser.close(); await new Promise((resolve) => local.close(resolve)); });

  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });

  await page.click('#btn-save-progress');
  await page.click('#btn-google-login');
  await page.waitForFunction(() => document.getElementById('identity-status')?.textContent.includes('indisponible'));
  const adultFailure = await page.evaluate(() => ({
    status: document.getElementById('identity-status').textContent,
    marker: sessionStorage.getItem('multiplo_auth_state'),
    body: document.body.textContent
  }));
  assert.match(adultFailure.status, /indisponible/);
  assert.doesNotMatch(adultFailure.body, /secret-token|secret-csrf|internal\.invalid|SERVICE_LOCKED/);
  assert.equal(adultFailure.marker, null);
  assert.equal(apiRequests.length, 1);
  await page.screenshot({ path: path.join(artifactDir, 'adulto-indisponible.png'), fullPage: true });

  await page.click('#btn-adult-back');
  await page.click('#btn-start-game');
  await page.waitForFunction(() => !document.getElementById('btn-welcome-continue').hidden || !document.getElementById('levels-section').hidden);
  if (await page.$eval('#btn-welcome-continue', (button) => !button.hidden)) await page.click('#btn-welcome-continue');
  await page.waitForSelector('#btn-adventure-start:not([hidden])');
  await page.click('#btn-adventure-start');
  await page.waitForSelector('#view-aventura:not([hidden])');
  const guestJourney = await page.evaluate(() => ({
    adventureVisible: !document.getElementById('view-aventura').hidden,
    adultVisible: !document.getElementById('identity-surface').hidden,
    guestHistory: localStorage.getItem('multiplo_learning_history_v1'),
    adultKeys: Object.keys(localStorage).filter((key) => key.includes('profile_') || key.includes('auth')),
    body: document.body.textContent
  }));
  assert.equal(guestJourney.adventureVisible, true);
  assert.equal(guestJourney.adultVisible, false);
  assert.ok(guestJourney.guestHistory);
  assert.deepEqual(guestJourney.adultKeys, []);
  assert.doesNotMatch(guestJourney.body, /api\.pilopia\.com|pilopia\.com\/multiplo/);
  assert.deepEqual(external, []);
  await page.screenshot({ path: path.join(artifactDir, 'invitado-aventura.png'), fullPage: true });
});
