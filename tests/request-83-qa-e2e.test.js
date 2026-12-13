import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function createServer() {
  return http.createServer((request, response) => {
    const requested = decodeURIComponent((request.url || '/').split('?')[0]);
    const file = path.resolve(root, requested === '/' ? 'index.html' : requested.replace(/^\/+/, ''));
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

const locales = [
  { value: 'es-419', lang: 'es', guest: 'Jugar gratis' },
  { value: 'pt-BR', lang: 'pt-BR', guest: 'Jogar grátis' },
  { value: 'en-US', lang: 'en-US', guest: 'Play for free' }
];

test('Request 83 E2E Chromium local: tres locales, recorrido invitado, responsive, foco y red externa bloqueada', async (t) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const external = [];
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort();
    else { external.push(request.url()); request.abort(); }
  });

  for (const viewport of [{ width: 360, height: 800, isMobile: true, hasTouch: true }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    for (const locale of locales) {
      await page.goto(base, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.select('select.language-selector', locale.value);
      await page.waitForFunction((expected) => document.documentElement.lang === expected, {}, locale.lang);
      assert.equal(await page.$eval('#btn-start-game', (node) => node.textContent.trim()), locale.guest);
      assert.equal(await page.$eval('#families-link', (node) => node.href), 'https://pilopia.com/familias/');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => ['BUTTON', 'A', 'SELECT'].includes(document.activeElement?.tagName)), true);
      const startButton = await page.$eval('#btn-start-game', (node) => { const box = node.getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; });
      await page.touchscreen.tap(startButton.x, startButton.y);
      await page.waitForSelector('#levels-section:not([hidden])');
      await page.$eval('#btn-level-1', (node) => { node.scrollIntoView({ block: 'center' }); node.click(); });
      await page.waitForSelector('#view-aprende.view-active');
      await page.click('#btn-aprende-continue');
      await page.waitForSelector('#view-juego:not([hidden])');
      await page.click('#btn-juego-sound');
      assert.equal(await page.$eval('#game-progress-text', (node) => Boolean(node.textContent.trim())), true);
      await page.evaluate(() => window.__multiploApp.startAdventure(1, { seed: 'request-83-e2e' }));
      await page.waitForSelector('#view-aventura.view-active');
      const before = await page.$eval('#adventure-phase-label', (node) => node.textContent);
      await page.click('#btn-adventure-next');
      const after = await page.$eval('#adventure-phase-label', (node) => node.textContent);
      assert.ok(before && after, 'la fase debe ser observable');
    }
  }
  assert.deepEqual(external, []);
});

test('Request 83 E2E Chromium local: mute, autoplay rechazado y offline mantienen texto y juego invitado', async (t) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => request.url().startsWith(base) ? request.continue() : request.abort());
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => import('/js/narration-audio-player.js'));
  const rejected = await page.evaluate(async () => {
    const { NarrationAudioPlayer } = await import('/js/narration-audio-player.js');
    const player = new NarrationAudioPlayer({ resolver: () => ({ url: 'fixture:reject' }), audioFactory: () => ({ play: () => Promise.reject(new Error('autoplay rechazado')), pause() {} }) });
    return player.play({ audioId: 'request-83-rejected', locale: 'es-419' });
  });
  await page.setOfflineMode(true);
  const result = await page.evaluate(async () => {
    const { NarrationAudioPlayer } = await import('/js/narration-audio-player.js');
    let resolverCalled = false;
    const player = new NarrationAudioPlayer({ offline: true, cache: { get: async () => null }, resolver: () => { resolverCalled = true; return { url: 'fixture:reject' }; }, audioFactory: () => ({ play: () => Promise.reject(new Error('autoplay rechazado')), pause() {} }) });
    const offlineMiss = await player.play({ audioId: 'request-83-offline', locale: 'es-419' });
    document.querySelector('#btn-sound-toggle').click();
    window.dispatchEvent(new Event('offline'));
    return { offlineMiss, resolverCalled, browserOffline: navigator.onLine === false, guest: document.querySelector('#btn-start-game').textContent.trim(), pressed: document.querySelector('#btn-sound-toggle').getAttribute('aria-pressed'), lang: document.documentElement.lang };
  });
  result.rejected = rejected;
  assert.equal(result.rejected.code, 'play-rejected');
  assert.equal(result.rejected.textFallback, true);
  assert.equal(result.rejected.retry, false);
  assert.equal(result.offlineMiss.code, 'resource-missing');
  assert.equal(result.offlineMiss.textFallback, true);
  assert.equal(result.offlineMiss.retry, false);
  assert.equal(result.resolverCalled, false);
  assert.equal(result.browserOffline, true);
  assert.equal(result.guest, 'Jugar gratis');
  assert.equal(result.pressed, 'false');
  assert.equal(result.lang, 'es');
});
