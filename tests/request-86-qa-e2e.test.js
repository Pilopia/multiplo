import { selectGameLanguage } from './world-map-entry-helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function createServer() { return http.createServer((request, response) => { const requested = decodeURIComponent((request.url || '/').split('?')[0]); const file = path.resolve(root, requested === '/' ? 'index.html' : requested.replace(/^\/+/, '')); if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; } const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }; response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(response); }); }

test('Request 86 E2E Chromium local: cambio, recarga, invitado, foco, responsive y red bloqueada', async (t) => {
  const server = createServer(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve)); const base = `http://127.0.0.1:${server.address().port}/`; const external = [];
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); await page.setRequestInterception(true); page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) return request.continue(); if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) return request.abort(); external.push(request.url()); return request.abort(); });
  for (const viewport of [{ width: 360, height: 800, isMobile: true, hasTouch: true }, { width: 768, height: 1024, isMobile: true, hasTouch: true }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport); await page.goto(base, { waitUntil: 'domcontentloaded' }); await page.evaluate(() => localStorage.clear());
    await selectGameLanguage(page, 'pt-BR'); await page.waitForFunction(() => document.documentElement.lang === 'pt-BR');
    const stateBefore = await page.evaluate(() => ({ locale: document.documentElement.lang, progression: window.__multiploApp.getProgressionState(), history: window.__multiploApp.getLearningHistory(), guest: document.querySelector('#btn-start-game').textContent.trim() }));
    await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => document.documentElement.lang === 'pt-BR');
    const stateAfter = await page.evaluate(() => ({ locale: document.documentElement.lang, progression: window.__multiploApp.getProgressionState(), history: window.__multiploApp.getLearningHistory(), guest: document.querySelector('#btn-start-game').textContent.trim() }));
    assert.equal(stateBefore.locale, 'pt-BR'); assert.equal(stateAfter.locale, 'pt-BR'); assert.deepEqual(stateAfter.progression, stateBefore.progression); assert.deepEqual(stateAfter.history, stateBefore.history); assert.equal(stateAfter.guest, 'Jogar grátis');
    await page.keyboard.press('Tab'); assert.ok(await page.evaluate(() => ['BUTTON', 'A', 'SELECT'].includes(document.activeElement?.tagName)));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  }
  assert.deepEqual(external, []);
});

test('Request 86 E2E Chromium local: audio ausente/rechazado mantiene fallback y no reintenta', async (t) => {
  const server = createServer(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve)); const base = `http://127.0.0.1:${server.address().port}/`; const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] }); t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); await page.setRequestInterception(true); page.on('request', (request) => request.url().startsWith(base) ? request.continue() : request.abort()); await page.goto(base, { waitUntil: 'domcontentloaded' }); await selectGameLanguage(page, 'en-US');
  const result = await page.evaluate(async () => { const { NarrationAudioPlayer } = await import('/js/narration-audio-player.js'); const player = new NarrationAudioPlayer({ resolver: () => ({ url: 'fixture:reject' }), audioFactory: () => ({ play: () => Promise.reject(new Error('rejected')), pause() {} }) }); return player.play({ audioId: 'request-86-missing', locale: 'en-US' }); });
  assert.equal(result.code, 'play-rejected'); assert.equal(result.locale, 'en-US'); assert.equal(result.textFallback, true); assert.equal(result.retry, false); assert.equal(await page.$eval('#btn-start-game', (node) => node.textContent.trim()), 'Play for free');
});
