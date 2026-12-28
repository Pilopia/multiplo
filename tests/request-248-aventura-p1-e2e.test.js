import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
const evidenceDir = fs.mkdtempSync(path.join(os.tmpdir(), `req248-entry-${process.pid}-`));
const locales = {
  'es-419': { lang: 'es', preparing: 'Estamos preparando el juego', ready: 'El juego está listo', continue: 'Continuar', prompt: /Resuelve|Completa|Construye|Encuentra|Elige|Pon una en cada canasta|Pon 1 manzana/ },
  'pt-BR': { lang: 'pt-BR', preparing: 'Estamos preparando o jogo', ready: 'O jogo está pronto', continue: 'Continuar', prompt: /Resolva|Complete|Monte|Encontre|Escolha|Coloque uma em cada cesta|Coloque 1 maçã/ },
  'en-US': { lang: 'en-US', preparing: 'We are getting the game ready', ready: 'The game is ready', continue: 'Continue', prompt: /Solve|Complete|Build|Find|Choose|Put one in each basket|Put 1 apple/ }
};

function server() {
  return http.createServer((request, response) => {
    const relative = decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(root, relative);
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404); response.end(); return;
    }
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.json': 'application/json' };
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

async function newPage(browser, base, locale, audioMode = 'rejected') {
  const page = await browser.newPage();
  const external = [];
  await page.evaluateOnNewDocument((selectedLocale, selectedAudioMode) => {
    window.__MULTIPLO_INIT_DELAY_MS__ = 2400;
    HTMLMediaElement.prototype.play = () => {
      if (selectedAudioMode === 'available') return Promise.resolve();
      if (selectedAudioMode === 'delayed') return new Promise(() => {});
      return Promise.reject(new Error(`synthetic-audio-${selectedAudioMode}`));
    };
    localStorage.setItem('multiplo_language_preference_v1_guest', selectedLocale);
  }, locale, audioMode);
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = request.url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) request.continue();
    else if (/^https:\/\/fonts\.(googleapis\.com|gstatic\.com)\//.test(url)) request.abort();
    else { external.push(url); request.abort(); }
  });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  page.__external = external;
  return page;
}

async function assertFirstActivity(page, expected) {
  await page.waitForSelector('#view-aventura.view-active');
  const result = await page.evaluate(() => {
    const session = window.__multiploApp.getSessionRecovery();
    return {
      activityIndex: session?.state?.activityIndex,
      cycleId: session?.plan?.cycleId,
      prompt: document.querySelector('#adventure-activity .adventure-prompt, #adventure-activity .tabla1-title')?.textContent || '',
      controls: document.querySelectorAll('#adventure-activity button').length,
      viewCount: document.querySelectorAll('.view-active').length
    };
  });
  assert.equal(result.activityIndex, 0);
  assert.ok(result.cycleId);
  assert.match(result.prompt, expected.prompt);
  assert.ok(result.controls > 0);
  assert.equal(result.viewCount, 1);
}

test('Request #248: Chromium local prueba readiness, una continuación y fallback de audio por Jugar gratis', async (t) => {
  const local = server();
  await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${local.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => local.close(resolve)); });

  for (const [locale, expected] of Object.entries(locales)) {
    const page = await newPage(browser, base, locale);
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    const during = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      startDisabled: document.getElementById('btn-start-game').disabled,
      adventureDisabled: document.getElementById('btn-adventure-start').disabled,
      status: document.getElementById('entry-readiness-status').textContent
    }));
    assert.equal(during.lang, expected.lang);
    assert.equal(during.startDisabled, true);
    assert.equal(during.adventureDisabled, true);
    assert.match(during.status, new RegExp(expected.preparing));
    await page.waitForFunction(() => document.getElementById('btn-start-game')?.disabled === false, { timeout: 4000 });
    assert.match(await page.$eval('#entry-readiness-status', (node) => node.textContent), new RegExp(expected.ready));

    await page.click('#btn-start-game');
    await page.waitForSelector('#btn-welcome-continue:not([hidden])');
    assert.equal(await page.$eval('#btn-welcome-continue', (node) => node.textContent.trim()), expected.continue);
    await page.click('#btn-welcome-continue');
    await page.click('#btn-welcome-continue').catch(() => {});
    await assertFirstActivity(page, expected);
    assert.deepEqual(page.__external, []);
    await page.screenshot({ path: path.join(evidenceDir, `${locale}-jugar-gratis.png`), fullPage: true });
    await page.close();
  }
});

test('Request #248: Nueva aventura conserva actividad con audio disponible, demorado, rechazado y fallido', async (t) => {
  const local = server();
  await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${local.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => local.close(resolve)); });
  for (const audioMode of ['available', 'delayed', 'rejected', 'failed']) {
    const page = await newPage(browser, base, 'es-419', audioMode);
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.getElementById('btn-adventure-start')?.disabled === false, { timeout: 4000 });
    await page.click('#btn-adventure-start');
    await page.waitForSelector('#btn-welcome-continue:not([hidden])');
    await page.click('#btn-welcome-continue');
    await assertFirstActivity(page, locales['es-419']);
    assert.deepEqual(page.__external, []);
    await page.screenshot({ path: path.join(evidenceDir, `es-419-nueva-aventura-audio-${audioMode}.png`), fullPage: true });
    await page.close();
  }
});
