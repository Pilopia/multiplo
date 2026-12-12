import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function serve() { return http.createServer((request, response) => { const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; } response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' }); fs.createReadStream(file).pipe(response); }); }

test('Request #76 E2E local: resolver es-419 disponible/ausente, fallback textual, controles responsive y red bloqueada', async (t) => {
  const server = serve(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve)); const base = `http://127.0.0.1:${server.address().port}/`; const external = []; const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] }); t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); }); const page = await browser.newPage(); await page.setRequestInterception(true); page.on('request', (request) => { if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) { request.abort(); return; } if (!request.url().startsWith(base) && !request.url().startsWith('data:')) { external.push(request.url()); request.abort(); return; } request.continue(); }); await page.goto(base, { waitUntil: 'domcontentloaded' }); await page.setViewport({ width: 360, height: 800 });
  const result = await page.evaluate(async () => { const { createEs419ManifestResolver } = await import('/js/request-76-audio.js'); const { NarrationAudioPlayer } = await import('/js/narration-audio-player.js'); const manifest = { entries: [{ locale: 'es-419', audio_id: 'disponible', url: 'data:audio/mpeg;base64,synthetic', texto_es_original: 'Texto español', context: 'aventura', status: 'validated' }] }; const resolver = createEs419ManifestResolver(manifest); const player = new NarrationAudioPlayer({ resolver, audioFactory: (url) => ({ url, play() { return Promise.reject(new Error('gesto requerido')); }, pause() {} }) }); const missing = await player.play({ audioId: 'ausente', locale: 'es-419' }); const wrong = await player.play({ audioId: 'disponible', locale: 'pt-BR' }); return { valid: resolver('disponible', 'es-419').url.startsWith('data:'), missing: missing.code, missingFallback: missing.textFallback, wrong: wrong.code, width: document.documentElement.clientWidth, guest: Boolean(document.querySelector('#btn-start-game, #play-free, button')) }; });
  assert.deepEqual(result, { valid: true, missing: 'resource-missing', missingFallback: true, wrong: 'resource-missing', width: 360, guest: true }); assert.deepEqual(external, []);
});
