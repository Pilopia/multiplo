import assert from 'node:assert/strict';
import { test } from 'node:test';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const baseUrl = process.env.MULTIPLO_STAGING_URL;
assert.ok(baseUrl, 'MULTIPLO_STAGING_URL debe apuntar al contenedor LAN');

test('staging LAN permite el recorrido E2E del niño en modo invitado', async (t) => {
  const browser = await puppeteer.launch({
    executablePath: chromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = request.url();
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) request.continue();
    else request.abort();
  });
  const response = await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle2', timeout: 30000 });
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
