import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { NarrationAudioPlayer } from '../js/narration-audio-player.js';
import { createManifestLocaleResolver } from '../js/request-77-audio.js';

const root = process.cwd();
function serve() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #77 E2E local: cambiar es-419 a pt-BR cancela el audio anterior y descarta callback tardío', async () => {
  const audios = []; const manifest = { entries: [
    { locale: 'es-419', audio_id: 'compartido', status: 'validated', url: 'data:audio/mpeg;base64,es', texto_es_original: 'Texto español' },
    { locale: 'pt-BR', audio_id: 'compartido', status: 'validated', url: 'data:audio/mpeg;base64,pt', pt_BR: 'Texto português' }
  ] };
  const player = new NarrationAudioPlayer({ resolver: createManifestLocaleResolver(manifest), audioFactory: (url) => { const audio = { url, paused: false, play() { return Promise.resolve(); }, pause() { this.paused = true; } }; audios.push(audio); return audio; } });
  const spanish = player.play({ audioId: 'compartido', locale: 'es-419' }); const portuguese = player.play({ audioId: 'compartido', locale: 'pt-BR' });
  audios[0].onended?.(); audios[1].onended?.();
  assert.equal((await spanish).code, 'cancelled'); assert.equal((await portuguese).ok, true); assert.equal(audios[0].paused, true); assert.equal(player.activeRequest, null);
});

test('Request #77 E2E Chromium local: viewport responsive, invitado y red externa bloqueada', async (t) => {
  const server = serve(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`; const external = [];
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); await page.setViewport({ width: 360, height: 800 }); await page.setRequestInterception(true);
  page.on('request', (request) => { if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) { request.abort(); return; } if (!request.url().startsWith(base) && !request.url().startsWith('data:')) { external.push(request.url()); request.abort(); } else request.continue(); });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const [{ NarrationAudioPlayer }, { createManifestLocaleResolver }] = await Promise.all([import('/js/narration-audio-player.js'), import('/js/request-77-audio.js')]);
    const manifest = { entries: [{ locale: 'pt-BR', audio_id: 'compartido', status: 'validated', url: 'data:audio/mpeg;base64,pt', pt_BR: 'Texto português' }] };
    const resolver = createManifestLocaleResolver(manifest); const player = new NarrationAudioPlayer({ resolver, audioFactory: (url) => ({ url, play() { queueMicrotask(() => this.onended?.()); return Promise.resolve(); }, pause() {} }) });
    const result = await player.play({ audioId: 'compartido', locale: 'pt-BR' });
    return { ok: result.ok, width: document.documentElement.clientWidth, guest: Boolean(document.querySelector('#btn-start-game, #play-free, button')) };
  });
  assert.deepEqual(result, { ok: true, width: 360, guest: true }); assert.deepEqual(external, []);
});
