import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function serve() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #78 E2E Chromium local: evento inglés, error, cambio durante reproducción, texto continuo y red externa bloqueada', async (t) => {
  const server = serve(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`; const external = [];
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); await page.setViewport({ width: 360, height: 800 }); await page.setRequestInterception(true);
  page.on('request', (request) => { if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) { request.abort(); return; } if (!request.url().startsWith(base) && !request.url().startsWith('data:')) { external.push(request.url()); request.abort(); } else request.continue(); });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const [{ NarrationAudioPlayer }, { createEnglishManifestResolver }] = await Promise.all([import('/js/narration-audio-player.js'), import('/js/request-78-audio.js')]);
    const manifest = { entries: [
      { locale: 'en-US', audio_id: 'valid', url: 'data:audio/mpeg;base64,en', en_US: 'English instruction', status: 'validated' },
      { locale: 'en-US', audio_id: 'next', url: 'data:audio/mpeg;base64,next', en_US: 'Next instruction', status: 'validated' }
    ] };
    const audios = []; const player = new NarrationAudioPlayer({ resolver: createEnglishManifestResolver(manifest), audioFactory: (url) => { const audio = { url, paused: false, play() { return Promise.resolve(); }, pause() { audio.paused = true; } }; audios.push(audio); return audio; } });
    const first = player.play({ audioId: 'valid', locale: 'en-US' }); const second = player.play({ audioId: 'next', locale: 'en-US' }); audios[0].onended?.(); audios[1].onended?.();
    const missing = await player.play({ audioId: 'missing', locale: 'en-US' });
    return { first: (await first).code, second: (await second).ok, missing: missing.code, fallback: missing.textFallback, paused: audios[0].paused, width: document.documentElement.clientWidth, guest: Boolean(document.querySelector('#btn-start-game, #play-free, button')), text: document.body.innerText.length > 0 };
  });
  assert.deepEqual(result, { first: 'cancelled', second: true, missing: 'resource-missing', fallback: true, paused: true, width: 360, guest: true, text: true });
  assert.deepEqual(external, []);
});
