import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function serve() { return http.createServer((request, response) => { const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; } response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' }); fs.createReadStream(file).pipe(response); }); }

test('Request #79 E2E Chromium local: online→offline, hit/miss, locale, texto, accesibilidad, overflow y red bloqueada', async (t) => {
  const server = serve(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve)); const base = `http://127.0.0.1:${server.address().port}/`; const external = [];
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] }); t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); await page.setViewport({ width: 360, height: 800 }); await page.setRequestInterception(true); page.on('request', (request) => { if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) { request.abort(); return; } if (!request.url().startsWith(base) && !request.url().startsWith('data:') && !request.url().startsWith('blob:')) { external.push(request.url()); request.abort(); } else request.continue(); }); await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => { const [{ MemoryAudioCache }, { NarrationAudioPlayer }] = await Promise.all([import('/js/offline-audio-cache.js'), import('/js/narration-audio-player.js')]); const cache = new MemoryAudioCache({ maxBytes: 10000, maxEntryBytes: 1000, maxEntries: 4 }); await cache.put({ catalogVersion: 'v1', locale: 'pt-BR', audioId: 'ola', namespace: 'guest' }, { blob: new Blob(['audio'], { type: 'audio/mpeg' }), url: 'data:audio/mpeg;base64,cached' }); const audio = []; globalThis.__request79 = { audio, player: new NarrationAudioPlayer({ catalogVersion: 'v1', cache, offline: true, resolver: (id, locale) => ({ url: `data:audio/mpeg;base64,${id}`, catalog_version: 'v1', text: locale === 'pt-BR' ? 'Olá' : 'Hello' }), audioFactory: (url) => ({ url, play() { audio.push(url); queueMicrotask(() => this.onended?.()); return Promise.resolve(); }, pause() {} }) }) }; });
  await page.setOfflineMode(true);
  const result = await page.evaluate(async () => { const { player, audio } = globalThis.__request79; const hit = await player.play({ audioId: 'ola', locale: 'pt-BR' }); const miss = await player.play({ audioId: 'ola', locale: 'en-US' }); return { hit: hit.ok, miss: miss.code, fallback: miss.textFallback, text: document.body.innerText.includes('Jugar gratis'), width: document.documentElement.clientWidth, overflow: document.documentElement.scrollWidth <= document.documentElement.clientWidth, buttons: [...document.querySelectorAll('button')].every((item) => item.getAttribute('type') === 'button' || item.type === 'submit'), audio }; });
  assert.deepEqual({ ...result, audio: result.audio.map((url) => url.startsWith('blob:')) }, { hit: true, miss: 'resource-missing', fallback: true, text: true, width: 360, overflow: true, buttons: true, audio: [true] }); assert.deepEqual(external, []);
});
