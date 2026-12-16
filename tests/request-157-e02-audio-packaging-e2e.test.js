import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { createRequest157Artifact } from './fixtures/request-157-e02-audio-packaging.js';

test('Request #157 E02 E2E local: Chromium sirve exactamente dist/pages y resuelve rutas relativas sin red externa', async (t) => {
  const fixture = createRequest157Artifact();
  const external = [];
  const blockedFonts = [];
  const server = http.createServer((request, response) => {
    const relative = request.url === '/' ? 'index.html' : decodeURIComponent(request.url.slice(1));
    const file = path.resolve(fixture.output, relative);
    if (!file.startsWith(`${fixture.output}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'content-type': file.endsWith('.json') ? 'application/json' : file.endsWith('.mp3') ? 'audio/mpeg' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  const base = `http://127.0.0.1:${server.address().port}`;
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base)) request.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) { blockedFonts.push(request.url()); request.abort(); }
    else { external.push(request.url()); request.abort(); }
  });
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const manifest = await (await fetch('/assets/audio/editorial/manifest.json')).json();
    const localeManifests = await Promise.all(['es-419', 'pt-BR', 'en-US'].map(async (locale) => [locale, await (await fetch(`/assets/audio/editorial/${locale}/manifest.json`)).json()]));
    const first = manifest.entries.find((entry) => entry.locale === 'es-419');
    const [manifestResponse, effectResponse, mp3Response] = await Promise.all([
      fetch('/assets/audio/editorial/manifest.json'), fetch('/assets/audio/acierto.wav'), fetch(`/assets/audio/editorial/${first.filename}`)
    ]);
    return { total: manifest.entries.length, locales: [...new Set(manifest.entries.map((entry) => entry.locale))].sort(), localeManifestCounts: Object.fromEntries(localeManifests.map(([locale, value]) => [locale, value.entries.length])), manifestStatus: manifestResponse.status, effectStatus: effectResponse.status, mp3Status: mp3Response.status, relative: !first.filename.startsWith('/') };
  });
  const screenshot = path.join(os.tmpdir(), `multiplo-request-157-e02-${process.pid}-${Date.now()}.png`);
  await page.screenshot({ path: screenshot });
  assert.deepEqual(result, { total: 1923, locales: ['en-US', 'es-419', 'pt-BR'], localeManifestCounts: { 'es-419': 641, 'pt-BR': 641, 'en-US': 641 }, manifestStatus: 200, effectStatus: 200, mp3Status: 200, relative: true });
  assert.deepEqual(external, []);
  assert.ok(blockedFonts.length >= 0);
  assert.ok(fs.statSync(screenshot).size > 0);
});
