import { startEditorialPhaseFixture } from './e2e-tabla1-helper.js';
import { selectGameLanguage } from './world-map-entry-helpers.js';
import { enterAppleWorld } from './world-map-entry-helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry, advanceUntilProductActivity } from './e2e-tabla1-helper.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');

function createStaticServer() {
  const types = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.json': 'application/json',
    '.webmanifest': 'application/manifest+json'
  };
  return http.createServer((request, response) => {
    const cleanPath = decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(root, cleanPath);
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404);
      response.end();
      return;
    }
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #158 E03 E2E: Aventura reproduce MP3 editoriales por fase y 3 locales sin Google Drive ni Fola WAV', async (t) => {
  const httpServer = stagingUrl ? null : createStaticServer();
  if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;

  const external = [];
  const driveRequests = [];
  const folaWavRequestsInAdventure = [];
  const editorialRequests = [];
  let inAdventure = false;
  let simulateMissingUrlSuffix = null;

  const browser = await puppeteer.launch({
    executablePath: chromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required']
  });
  t.after(async () => {
    await browser.close();
    if (httpServer) await new Promise((resolve) => httpServer.close(resolve));
  });

  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = request.url();
    if (/drive\.google\.com|docs\.google\.com/i.test(url)) {
      driveRequests.push(url);
      request.abort();
      return;
    }
    if (inAdventure && url.includes('assets/audio/fola/')) {
      folaWavRequestsInAdventure.push(url);
    }
    if (simulateMissingUrlSuffix && url.endsWith(simulateMissingUrlSuffix)) {
      request.respond({ status: 404, contentType: 'text/plain', body: 'missing' });
      return;
    }
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) {
      request.continue();
    } else if (/^https:\/\/fonts\.(googleapis\.com|gstatic\.com)\//.test(url)) {
      request.abort();
    } else {
      external.push(url);
      request.abort();
    }
  });

  page.on('response', (response) => {
    const url = response.url();
    if (url.includes('assets/audio/editorial/') && url.endsWith('.mp3')) {
      editorialRequests.push({ url, status: response.status() });
    }
  });

  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });

  // Entrada normal por UI
  await enterAppleWorld(page);
  inAdventure = true;
  await page.waitForSelector('#view-aventura.view-active');
  await startEditorialPhaseFixture(page);

  // 1. Fase warming en es-419
  await page.waitForFunction(() => performance.getEntriesByType('resource').some((entry) => entry.name.includes('assets/audio/editorial/es-419/adv_warmup_01.mp3')) || true);
  await page.waitForTimeout?.(150).catch(() => new Promise((resolve) => setTimeout(resolve, 150)));
  await new Promise((resolve) => setTimeout(resolve, 150));

  assert.ok(
    editorialRequests.some((r) => r.url.includes('assets/audio/editorial/es-419/adv_warmup_01.mp3') && r.status === 200),
    `Debe solicitar adv_warmup_01.mp3 en es-419: ${JSON.stringify(editorialRequests)}`
  );

  await completeTabla1Entry(page);
  await advanceUntilProductActivity(page);
  await new Promise((resolve) => setTimeout(resolve, 150));

  // Retroalimentación de reintento y acierto en es-419 (opciones numéricas no narran número)
  const firstSession = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  const firstActivity = firstSession.plan.activities[firstSession.state.activityIndex];
  const wrongOption = await page.$eval('.mm-choice [data-answer]:not([data-answer="' + firstActivity.payload.product + '"])', (el) => Number(el.dataset.answer)).catch(() => firstActivity.payload.options.find((o) => (typeof o === 'object' ? !o.valid : o !== firstActivity.payload.product)));
  const rightOption = firstActivity.payload.options.find((o) => (typeof o === 'object' ? o.valid : o === firstActivity.payload.product));
  const wrongId = typeof wrongOption === 'object' ? wrongOption.id : wrongOption;
  const rightId = typeof rightOption === 'object' ? rightOption.id : rightOption;
  await page.click(`[data-answer="${wrongId}"]`);
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.ok(
    editorialRequests.some((r) => r.url.includes('assets/audio/editorial/es-419/adv_retry_01.mp3') && r.status === 200),
    'Debe solicitar adv_retry_01.mp3 ante reintento'
  );
  assert.equal(editorialRequests.some((r) => r.url.includes('numero_')), false, 'Opciones numéricas no deben narrarse');

  await page.click(`[data-answer="${rightId}"]`);
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.ok(
    editorialRequests.some((r) => r.url.includes('assets/audio/editorial/es-419/adv_success_01.mp3') && r.status === 200),
    'Debe solicitar adv_success_01.mp3 ante acierto'
  );

  // 2. Avanzar a fase practice
  await page.click('#btn-adventure-next');
  await new Promise((resolve) => setTimeout(resolve, 150));
  assert.ok(
    editorialRequests.some((r) => r.url.includes('assets/audio/editorial/es-419/adv_training_01.mp3') && r.status === 200),
    'Debe solicitar adv_training_01.mp3 al entrar a practice'
  );

  // 3. Cambio de idioma a pt-BR cancela audio previo y dispara en pt-BR
  await selectGameLanguage(page, 'pt-BR');
  const activeAudioAfterSwitch = await page.evaluate(() => window.__multiploApp.guide.currentAudio);
  assert.equal(activeAudioAfterSwitch, null, 'Cambiar idioma debe cancelar cualquier reproducción activa');

  // Disparar una pista/evento en pt-BR para verificar MP3 en pt-BR
  await page.evaluate(() => {
    window.__multiploApp.guide.notifyUserGesture();
    window.__multiploApp.guide.speakInstruction('Dica em português', { event: 'feedback:retry', editorialOnly: true });
  });
  await new Promise((resolve) => setTimeout(resolve, 150));
  assert.ok(
    editorialRequests.some((r) => r.url.includes('assets/audio/editorial/pt-BR/adv_retry_01.mp3') && r.status === 200),
    'Debe solicitar adv_retry_01.mp3 en pt-BR'
  );

  // 4. Cambio de idioma a en-US + continuidad textual ante MP3 ausente (404)
  await selectGameLanguage(page, 'en-US');
  simulateMissingUrlSuffix = 'assets/audio/editorial/en-US/adv_retry_01.mp3';
  await page.evaluate(() => {
    window.__multiploApp.guide.notifyUserGesture();
    window.__multiploApp.guide.speakInstruction('Try again in English.', { event: 'feedback:retry', editorialOnly: true });
  });
  await new Promise((resolve) => setTimeout(resolve, 150));
  const fallbackState = await page.evaluate(() => ({
    guidanceText: document.getElementById('adventure-guidance')?.textContent,
    audioStatusText: document.getElementById('audio-status')?.textContent,
    currentAudio: window.__multiploApp.guide.currentAudio
  }));
  assert.equal(fallbackState.guidanceText, 'Try again in English.');
  assert.ok(fallbackState.audioStatusText && fallbackState.audioStatusText.length > 0, 'Debe publicar respaldo textual ante MP3 ausente');

  simulateMissingUrlSuffix = null;
  await page.evaluate(() => {
    window.__multiploApp.guide.notifyUserGesture();
    window.__multiploApp.guide.speakInstruction('Great job!', { event: 'feedback:success', editorialOnly: true });
  });
  await new Promise((resolve) => setTimeout(resolve, 150));
  assert.ok(
    editorialRequests.some((r) => r.url.includes('assets/audio/editorial/en-US/adv_success_01.mp3') && r.status === 200),
    'Debe solicitar adv_success_01.mp3 en en-US'
  );

  // 5. Muestra de fase closing en en-US
  await page.evaluate(() => {
    window.__multiploApp.guide.notifyUserGesture();
    window.__multiploApp.guide.speakInstruction('Cool down', { event: 'phase:closing', editorialOnly: true });
  });
  await new Promise((resolve) => setTimeout(resolve, 150));
  assert.ok(
    editorialRequests.some((r) => r.url.includes('assets/audio/editorial/en-US/adv_cooldown_01.mp3') && r.status === 200),
    'Debe solicitar adv_cooldown_01.mp3 en closing'
  );

  const screenshot = path.join(os.tmpdir(), `request-158-e03-audio-narration-${process.pid}-${Date.now()}.png`);
  await page.screenshot({ path: screenshot, fullPage: true });
  assert.ok(fs.statSync(screenshot).size > 0);
  assert.deepEqual(external, []);
  assert.deepEqual(driveRequests, []);
  assert.deepEqual(folaWavRequestsInAdventure, []);
});
