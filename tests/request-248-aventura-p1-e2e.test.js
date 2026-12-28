import { openWorldMap, enterAppleWorld } from './world-map-entry-helpers.js';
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
  'es-419': { lang: 'es', preparing: 'Estamos preparando el juego', ready: 'El juego está listo', continue: 'Continuar', prompt: /Resuelve|Completa|Construye|Encuentra|Elige|Pon una en cada canasta|Pon (?:1|una) manzana/ },
  'pt-BR': { lang: 'pt-BR', preparing: 'Estamos preparando o jogo', ready: 'O jogo está pronto', continue: 'Continuar', prompt: /Resolva|Complete|Monte|Encontre|Escolha|Coloque uma em cada cesta|Coloque (?:1|uma) maçã/ },
  'en-US': { lang: 'en-US', preparing: 'We are getting the game ready', ready: 'The game is ready', continue: 'Continue', prompt: /Solve|Complete|Build|Find|Choose|Put one in each basket|Put (?:1|one) apple/ }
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
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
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

test('Request #248: Chromium local prueba portada, mapa y una sola entrada a Mundo Manzana', async (t) => {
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
      disabled: document.getElementById('btn-cover-play').disabled,
      visible: document.querySelector('.view-active').id,
      controls: [...document.querySelectorAll('#view-portada button')].map(el => el.id),
      text: document.getElementById('view-portada').innerText,
    }));
    assert.equal(during.lang, expected.lang);
    assert.equal(during.disabled, true);
    assert.equal(during.visible, 'view-portada');
    assert.deepEqual(during.controls, ['btn-cover-play']);
    assert.doesNotMatch(during.text, /¡Hola!|opciones para adultos|jugar gratis|preparando|juego está listo/i);
    const size = await page.evaluate(() => {
      const star = document.querySelector('.cover-star');
      const play = document.querySelector('#btn-cover-play');
      const visible = (selector) => document.querySelector(selector).getBoundingClientRect().height > 0;
      return {
        star: star.offsetWidth, play: play.offsetWidth,
        playBottom: play.getBoundingClientRect().bottom,
        viewportHeight: innerHeight,
        header: visible('.app-header'), footer: visible('.app-footer'),
      };
    });
    assert.equal(size.star, size.play);
    assert.equal(size.header, true);
    assert.equal(size.footer, true);
    assert.ok(size.playBottom <= size.viewportHeight, '▶ debe quedar visible sin desplazarse');
    await openWorldMap(page);
    const map = await page.evaluate(() => ({
      title: document.getElementById('heading-mapa').textContent,
      firstWorld: document.getElementById('btn-world-apple').innerText.trim(),
      medalVisible: document.getElementById('world-apple-medal').getClientRects().length > 0,
      wheelsVisible: document.getElementById('world-wheels-reveal').getClientRects().length > 0,
      wheelsEnabled: !document.getElementById('world-wheels-reveal').disabled,
      active: [...document.querySelectorAll('.view-active')].map(el => el.id),
      hasStarted: Boolean(window.__multiploApp.getSessionRecovery()),
    }));
    assert.deepEqual(map.active, ['view-mapa']);
    assert.equal(map.hasStarted, false);
    assert.equal(map.medalVisible, false, 'Una partida nueva no muestra la medalla');
    assert.equal(map.wheelsVisible, true, 'Ruedas se ve desde el primer mapa');
    assert.equal(map.wheelsEnabled, true, 'Ruedas no requiere completar Manzana');
    assert.equal(map.firstWorld, { 'es-419': 'Mundo Manzana', 'pt-BR': 'Mundo Maçã', 'en-US': 'Apple World' }[locale]);
    await enterAppleWorld(page);
    await assertFirstActivity(page, expected);
    assert.deepEqual(page.__external, []);
    await page.screenshot({ path: path.join(evidenceDir, `${locale}-jugar-gratis.png`), fullPage: true });
    await page.browserContext().close();
  }
});

test('Request #248: Mundo Manzana conserva actividad con audio disponible, demorado, rechazado y fallido', async (t) => {
  const local = server();
  await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${local.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => local.close(resolve)); });
  for (const audioMode of ['available', 'delayed', 'rejected', 'failed']) {
    const page = await newPage(browser, base, 'es-419', audioMode);
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await enterAppleWorld(page);
    await assertFirstActivity(page, locales['es-419']);
    assert.deepEqual(page.__external, []);
    await page.screenshot({ path: path.join(evidenceDir, `es-419-nueva-aventura-audio-${audioMode}.png`), fullPage: true });
    await page.browserContext().close();
  }
});
