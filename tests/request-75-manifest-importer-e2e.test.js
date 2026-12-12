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

test('Request #75 E2E local: audio ausente conserva invitado, texto y navegación sin red ni importador runtime', async (t) => {
  const server = serve(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`; const external = []; const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); await page.setRequestInterception(true);
  page.on('request', (request) => { if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) { request.abort(); return; } if (!request.url().startsWith(base) && !request.url().startsWith('data:')) { external.push(request.url()); request.abort(); } else request.continue(); });
  await page.goto(base, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.__multiploApp?.guide);
  const result = await page.evaluate(() => { const guide = window.__multiploApp.guide; guide.setSoundEnabled(true); const fallback = guide.speakInstruction('¡Hola! Vamos a descubrir cómo se multiplican las cosas.', { event: 'bienvenida', clip: null }); return { text: guide.getLastInstruction(), fallback, hasGuest: Boolean(document.querySelector('#play-free, [data-action="play-free"], button')) }; });
  assert.equal(result.text, '¡Hola! Vamos a descubrir cómo se multiplican las cosas.'); assert.equal(result.fallback, null); assert.equal(result.hasGuest, true); assert.deepEqual(external, []);
});
