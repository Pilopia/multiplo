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
  await page.evaluate(async () => { const [{ MemoryAudioCache }, { NarrationAudioPlayer }] = await Promise.all([import('/js/offline-audio-cache.js'), import('/js/narration-audio-player.js')]); const cache = new MemoryAudioCache({ maxBytes: 10000, maxEntryBytes: 1000, maxEntries: 4 }); const audio = []; const resolver = (id, locale) => ({ url: `data:audio/mpeg;base64,${id}`, blob: new Blob(['audio'], { type: 'audio/mpeg' }), catalog_version: 'v1', text: locale === 'pt-BR' ? 'Olá' : 'Hello' }); const factory = (url) => ({ url, play() { audio.push(url); queueMicrotask(() => this.onended?.()); return Promise.resolve(); }, pause() {} }); const onlinePlayer = new NarrationAudioPlayer({ catalogVersion: 'v1', cache, resolver, audioFactory: factory }); const online = await onlinePlayer.play({ audioId: 'ola', locale: 'pt-BR' }); globalThis.__request79 = { audio, online: online.ok, cache, resolver, factory }; });
  await page.setOfflineMode(true);
  const result = await page.evaluate(async () => { const { NarrationAudioPlayer } = await import('/js/narration-audio-player.js'); const { audio, cache, resolver, factory, online } = globalThis.__request79; const player = new NarrationAudioPlayer({ catalogVersion: 'v1', cache, offline: true, resolver, audioFactory: factory }); const hit = await player.play({ audioId: 'ola', locale: 'pt-BR' }); const miss = await player.play({ audioId: 'ola', locale: 'en-US' }); return { online, hit: hit.ok, miss: miss.code, fallback: miss.textFallback, text: document.body.innerText.includes('Jugar gratis'), width: document.documentElement.clientWidth, overflow: document.documentElement.scrollWidth <= document.documentElement.clientWidth, buttons: [...document.querySelectorAll('button')].every((item) => item.getAttribute('type') === 'button' || item.type === 'submit'), audio }; });
  assert.deepEqual({ ...result, audio: result.audio.map((url) => url.startsWith('blob:')) }, { online: true, hit: true, miss: 'resource-missing', fallback: true, text: true, width: 360, overflow: true, buttons: true, audio: [false, true] }); assert.deepEqual(external, []);
});

test('Request #79 E2E Chromium local: la guía invalida una vez el catálogo obsoleto al iniciar', async (t) => {
  const server = serve(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve)); const base = `http://127.0.0.1:${server.address().port}/`; const external = []; const blockedExternal = [];
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] }); t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); await page.setRequestInterception(true); page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:') || request.url().startsWith('blob:')) { request.continue(); return; } blockedExternal.push(request.url()); if (!/^https:\/\/fonts\.(googleapis\.com|gstatic\.com)\//.test(request.url())) external.push(request.url()); request.abort(); }); await page.goto(base, { waitUntil: 'domcontentloaded' });
  const oldKey = await page.evaluate(async () => {
    const { CacheApiAudioCache, serializeAudioCacheIdentity } = await import('/js/offline-audio-cache.js');
    const identity = { catalogVersion: 'req-78-v1', locale: 'es-419', audioId: 'obsoleto', namespace: 'guest' };
    const cache = new CacheApiAudioCache({ cacheName: 'multiplo-audio-req-79', maxBytes: 1000, maxEntryBytes: 100, maxEntries: 4 });
    await cache.put(identity, { blob: new Blob(['old-audio'], { type: 'audio/mpeg' }) });
    return `https://cache.invalid/${serializeAudioCacheIdentity(identity)}`;
  });
  const beforeReload = await page.evaluate(async (key) => Boolean(await (await caches.open('multiplo-audio-req-79')).match(key)), oldKey);
  await page.reload({ waitUntil: 'load' });
  await new Promise((resolve) => setTimeout(resolve, 100));
  const afterReload = await page.evaluate(async (key) => Boolean(await (await caches.open('multiplo-audio-req-79')).match(key)), oldKey);
  const result = { beforeReload, afterReload };
  assert.deepEqual(result, { beforeReload: true, afterReload: false }); assert.deepEqual(external, []); assert.ok(blockedExternal.every((url) => /^https:\/\/fonts\.(googleapis\.com|gstatic\.com)\//.test(url)));
});
