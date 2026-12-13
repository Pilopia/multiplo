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
    const requested = request.url === '/' ? '/index.html' : request.url.split('?')[0];
    const file = path.join(root, requested.replace(/^\//, ''));
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #70 E2E local: controles localizados, mute persistente y fallback tras autoplay rechazado', async (t) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  page.setRequestInterception(true);
  page.on('request', (request) => request.url().startsWith('http://127.0.0.1:') ? request.continue() : request.abort());
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());

  for (const locale of ['es-419', 'pt-BR', 'en-US']) {
    await page.select('#language-selector-header select', locale).catch(() => {});
    const controls = await page.evaluate(() => [...document.querySelectorAll('#btn-sound-toggle, #btn-aprende-sound, #btn-juego-sound')]
      .map((node) => ({ label: node.getAttribute('aria-label'), title: node.title, described: node.getAttribute('aria-describedby') })));
    assert.equal(controls.length, 3);
    assert.ok(controls.every(({ label, title, described }) => label && title && described));
  }

  await page.click('#btn-sound-toggle');
  assert.equal(await page.$eval('#btn-sound-toggle', (node) => node.getAttribute('aria-pressed')), 'false');
  assert.equal(await page.evaluate(() => localStorage.getItem('multiplo_sound_enabled')), 'false');
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(await page.$eval('#btn-sound-toggle', (node) => node.getAttribute('aria-pressed')), 'false');

  await page.evaluate(() => {
    window.__multiploApp.startNewRound(1, { bValues: [2, 3, 4, 1], randomFn: () => 0 });
    window.__multiploApp.navigateTo('juego', { speak: false });
    window.__multiploApp.guide.setSoundEnabled(true);
    window.__multiploApp.guide.audioFactory = () => ({ play: () => Promise.reject(new Error('autoplay blocked')), pause() {} });
    window.__multiploApp.guide.notifyUserGesture();
    window.__multiploApp.guide.speakInstruction('Mira: tres grupos de dos.', {
      event: 'aprende',
      context: { a: 3, b: 2 },
      clip: { id: 'request-70-autoplay-rejected', file: 'fixture:reject', expectedText: 'Mira: tres grupos de dos.' }
    });
  });
  await page.waitForFunction(() => /audio|áudio/i.test(document.querySelector('#audio-status')?.textContent || ''), { timeout: 1000 });
  const before = await page.evaluate(() => ({ question: window.__multiploApp.getCurrentQuestion().index, text: document.querySelector('#juego-instruction-text').textContent }));
  await page.click('#btn-juego-sound');
  const after = await page.evaluate(() => ({ question: window.__multiploApp.getCurrentQuestion().index, text: document.querySelector('#juego-instruction-text').textContent, status: document.querySelector('#audio-status').textContent }));
  assert.equal(after.question, before.question);
  assert.equal(after.text, before.text);
  assert.match(after.status, /audio|áudio|audio/i);
});
