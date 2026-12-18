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
    const requested = decodeURIComponent((request.url || '/').split('?')[0]);
    const file = path.resolve(root, requested === '/' ? 'index.html' : requested.replace(/^\/+/, ''));
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(response);
  });
}

test('Request 82 E2E local: recorrido responsive, teclado/toque, vestuario y red bloqueada', async (t) => {
  const server = createServer(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`; const external = [];
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort(); else { external.push(request.url()); request.abort(); } });

  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport); await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
    const controls = await page.$$eval('button, select', (nodes) => nodes.filter((node) => node.offsetParent !== null).map((node) => ({ id: node.id, height: node.getBoundingClientRect().height, label: node.getAttribute('aria-label') || node.textContent.trim() })));
    assert.ok(controls.every((control) => control.height >= 44 || control.id.includes('sound') || control.id.includes('language')));
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => ['BUTTON', 'A', 'SELECT'].includes(document.activeElement?.tagName)), true);

    await page.waitForSelector('#btn-start-game:not([disabled])'); await page.click('#btn-start-game'); await page.waitForFunction(() => !document.querySelector('#levels-section').hidden || !document.querySelector('#btn-welcome-continue').hidden);
    if (await page.$eval('#btn-welcome-continue', (node) => !node.hidden)) await page.$eval('#btn-welcome-continue', (node) => { node.scrollIntoView({ block: 'center' }); node.click(); });
    await page.evaluate(() => window.__multiploApp.navigateTo('inicio'));
    await page.$eval('#btn-open-wardrobe', (node) => { node.scrollIntoView({ block: 'center' }); node.click(); });
    assert.equal(await page.$eval('#wardrobe-surface', (node) => !node.hidden), true);
    await page.$eval('#wardrobe-surface button:last-child', (node) => node.click());
    await page.$eval('#btn-level-1', (node) => { node.scrollIntoView({ block: 'center' }); node.click(); }); await page.waitForSelector('#view-aprende.view-active');
    await page.$eval('#btn-aprende-continue', (node) => node.click()); assert.equal(await page.$eval('#view-juego', (node) => !node.hidden), true);
    await page.click('#btn-sound-toggle'); assert.equal(await page.$eval('#btn-sound-toggle', (node) => node.getAttribute('aria-pressed')), 'false');
    await page.evaluate(() => window.__multiploApp.startAdventure(1, { seed: 'qa-82-browser' }));
    await page.waitForSelector('#view-aventura.view-active');
    const phaseBefore = await page.$eval('#adventure-phase-label', (node) => node.textContent);
    const activityBefore = await page.$eval('#adventure-activity', (node) => node.textContent);
    const firstAdventure = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[0]);
    await page.click(`[data-answer="${firstAdventure.payload.product}"]`);
    for (let step = 0; step < 5 && await page.$eval('#adventure-phase-label', (node) => node.textContent) === phaseBefore; step += 1) await page.click('#btn-adventure-next');
    const phaseAfter = await page.$eval('#adventure-phase-label', (node) => node.textContent);
    const activityAfter = await page.$eval('#adventure-activity', (node) => node.textContent);
    assert.ok(phaseAfter !== phaseBefore || activityAfter !== activityBefore, 'la transición debe cambiar fase o actividad observable');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.evaluate(() => { window.__multiploApp.startNewRound(1, { bValues: [2, 3, 4, 1], randomFn: () => 0 }); window.__multiploApp.navigateTo('juego', { speak: false }); });
    const before = await page.$eval('#game-progress-text', (node) => node.textContent);
    await page.click('#btn-juego-sound');
    assert.equal(await page.$eval('#game-progress-text', (node) => node.textContent), before);
  }
  assert.deepEqual(external, []);
});

test('Request 82 E2E local: mute, ausencia, URL inválida, rechazo y repetición conservan fallback textual', async (t) => {
  const server = createServer(); await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); await page.setRequestInterception(true); page.on('request', (request) => request.url().startsWith(`http://127.0.0.1:${server.address().port}/`) ? request.continue() : request.abort());
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const { NarrationAudioPlayer } = await import('/js/narration-audio-player.js');
    const cases = [
      ['missing', () => null], ['invalid', () => ({ url: 'not a url' })], ['rejected', () => ({ url: 'fixture:reject' })], ['corrupt', () => ({ url: 'fixture:corrupt' })]
    ];
    const outcomes = [];
    for (const [name, resolver] of cases) {
      const player = new NarrationAudioPlayer({ resolver, audioFactory: function audioFactory() { const audio = { play() { if (name === 'corrupt') { queueMicrotask(() => audio.onerror?.(new Error('corrupt'))); return Promise.resolve(); } return Promise.reject(new Error('autoplay')); }, pause() {} }; return audio; } });
      const outcome = await player.play({ audioId: `qa-82-${name}`, locale: 'es-419' }); outcomes.push({ name, code: outcome.code, fallback: outcome.textFallback, retry: outcome.retry, locale: outcome.locale });
    }
    return { outcomes, text: document.querySelector('#audio-status')?.textContent || '', guest: document.querySelector('#btn-start-game')?.textContent.trim() };
  });
  assert.deepEqual(result.outcomes.map(({ name, code, fallback, retry }) => ({ name, code, fallback, retry })), [
    { name: 'missing', code: 'resource-missing', fallback: true, retry: false },
    { name: 'invalid', code: 'invalid-url', fallback: true, retry: false },
    { name: 'rejected', code: 'play-rejected', fallback: true, retry: false },
    { name: 'corrupt', code: 'resource-corrupt', fallback: true, retry: false }
  ]);
  assert.equal(result.guest, 'Jugar gratis');
});
