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

test('Request #71 E2E local: eventos válidos y text-only conservan texto, navegación y responsive sin red', async (t) => {
  const server = serve(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const external = []; const pageErrors = [];
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) { request.abort(); return; }
    if (!request.url().startsWith(base) && !request.url().startsWith('data:')) { external.push(request.url()); request.abort(); return; }
    request.continue();
  });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__multiploApp?.guide);
  const result = await page.evaluate(() => {
    const guide = window.__multiploApp.guide;
    guide.setSoundEnabled(false);
    const textOnly = guide.speakInstruction('Puedes saltar este reto y seguir jugando.', { event: 'retoTransicion' });
    const valid = guide.speakInstruction('¡Hola! Vamos a descubrirlo.', { event: 'bienvenida' });
    return { textOnly, valid, instruction: guide.getLastInstruction() };
  });
  assert.equal(result.textOnly, null);
  assert.equal(result.valid, null, 'sonido silenciado conserva el texto y no solicita audio');
  assert.equal(result.instruction, '¡Hola! Vamos a descubrirlo.');
  for (const width of [360, 768, 1280]) {
    await page.setViewport({ width, height: 800 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  }
  assert.deepEqual(pageErrors, []);
  assert.deepEqual(external, []);
});
