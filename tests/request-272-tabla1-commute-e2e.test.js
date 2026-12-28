import { selectGameLanguage } from './world-map-entry-helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry } from './e2e-tabla1-helper.js';

const root = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav'
};

function startServer() {
  return http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(root, clean);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
}

async function saveShot(page, dir, name) {
  const file = path.join(dir, name);
  await page.screenshot({ path: file, fullPage: true });
  const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  console.log(`#272 E2E evidence: ${file} sha256=${hash}`);
}

test('Tabla del 1 #272 E2E móvil 360x740: gestos táctiles reales, Fola/platos cargados, silencio real, predicción neutra, 1x4 informativo y capturas', async (t) => {
  const srv = startServer();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const shotDir = fs.mkdtempSync(path.join(os.tmpdir(), `req272-e2e-${process.pid}-`));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => {
    await browser.close();
    await new Promise((r) => srv.close(r));
  });

  const page = await browser.newPage();
  const external = [];
  const notFound = [];
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    if (req.url().startsWith(base) || req.url().startsWith('data:')) req.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(req.url())) req.abort();
    else { external.push(req.url()); req.abort(); }
  });
  page.on('response', (res) => {
    if (res.url().startsWith(base) && res.status() === 404) notFound.push(res.url());
  });

  await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([disabled])');

  // Silenciar desde el control real del juego (no por query param)
  const isInitiallySoundOn = await page.$eval('#btn-sound-toggle', (el) => el.getAttribute('aria-pressed') === 'true');
  if (isInitiallySoundOn) await page.click('#btn-sound-toggle');
  assert.equal(await page.$eval('#btn-sound-toggle', (el) => el.getAttribute('aria-pressed')), 'false');

  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('.tabla1-scene[data-phase="repartir"]');
  await completeTabla1Entry(page);

  async function assertFitsAndImagesLoaded(label) {
    await page.waitForFunction(() => {
      const imgs = [...document.querySelectorAll('.tabla1-commute-scene img')];
      return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    }, { timeout: 3000 });
    const m = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('.tabla1-commute-scene img')];
      return {
        sw: document.documentElement.scrollWidth,
        sh: document.documentElement.scrollHeight,
        scrollY: window.scrollY,
        btnBottom: document.querySelector('.tabla1-commute-scene .tabla1-primary-btn')?.getBoundingClientRect().bottom ?? null,
        brokenImgs: imgs.filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.getAttribute('src'))
      };
    });
    assert.ok(m.sw <= 360, `${label}: scrollWidth ${m.sw} > 360`);
    assert.ok(m.sh <= 740, `${label}: scrollHeight ${m.sh} > 740`);
    assert.equal(m.scrollY, 0, `${label}: scrollY debe permanecer en 0`);
    if (m.btnBottom !== null) assert.ok(m.btnBottom <= 740, `${label}: primary btn bottom ${m.btnBottom} > 740`);
    assert.deepEqual(m.brokenImgs, [], `${label}: imágenes rotas`);
  }

  await page.waitForSelector('.tabla1-commute-scene[data-step="repartir6"]');
  assert.equal(await page.$eval('.commute-plate-svg', (el) => el.getAttribute('src')), 'assets/objects/plato.svg');
  await assertFitsAndImagesLoaded('repartir6');

  // 1. Arrastre táctil real de manzana a plato 0
  const appleCenter = await page.$eval('[data-commute-token="0"]', (el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  });
  const plate0Center = await page.$eval('[data-commute-plate="0"]', (el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  });
  await page.touchscreen.touchStart(appleCenter.x, appleCenter.y);
  await page.touchscreen.touchMove(plate0Center.x, plate0Center.y);
  await page.touchscreen.touchEnd();
  assert.equal(await page.$$eval('[data-commute-token]', (els) => els.length), 5, 'Arrastre táctil real debe colocar 1 manzana');
  assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityStates['tabla-1-commute:cycle:1']?.plates6?.[0] ?? document.querySelector('[data-commute-plate="0"]').classList.contains('is-filled')), true);

  // 2. Cancelación táctil real (touchCancel) sobre plato 1 no modifica el progreso ni mueve el scroll
  const apple1Center = await page.$eval('[data-commute-token="0"]', (el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  });
  const plate1Center = await page.$eval('[data-commute-plate="1"]', (el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  });
  const cdp = await page.createCDPSession();
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: apple1Center.x, y: apple1Center.y, id: 7 }]
  });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: plate1Center.x, y: plate1Center.y, id: 7 }]
  });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchCancel',
    touchPoints: []
  });
  assert.equal(await page.$$eval('[data-commute-token]', (els) => els.length), 5, 'touchCancel no debe colocar manzana');
  assert.equal(await page.$eval('[data-commute-plate="1"]', (el) => el.classList.contains('is-filled')), false);
  assert.equal(await page.evaluate(() => window.scrollY), 0);

  for (let i = 0; i < 5; i += 1) await page.tap('[data-commute-token="0"]');
  await page.waitForSelector('.tabla1-commute-scene[data-step="ver6x1"]');
  assert.equal(await page.$eval('#commute-eq-6x1', (el) => el.textContent.trim()), '6 × 1 = 6');
  await assertFitsAndImagesLoaded('ver6x1');
  await page.tap('#commute-join');

  await page.waitForSelector('.tabla1-commute-scene[data-step="juntar1x6"]');
  assert.equal(await page.$eval('#commute-eq-1x6', (el) => el.textContent.trim()), '1 × 6 = 6');
  assert.match(await page.$eval('#commute-eq-same', (el) => el.textContent), /6 × 1 = 1 × 6/);
  await assertFitsAndImagesLoaded('juntar1x6');

  // Recarga conserva paso juntar1x6
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('.tabla1-commute-scene[data-step="juntar1x6"]');
  await page.tap('#commute-to-predict');

  // 3. Predicción: título/consigna/error previos NO revelan la respuesta (4)
  await page.waitForSelector('.tabla1-commute-scene[data-step="predecir4"]');
  const beforePredictText = await page.evaluate(() => ({
    title: document.querySelector('.tabla1-commute-scene .tabla1-title')?.textContent || '',
    question: document.querySelector('.commute-question')?.textContent || '',
    feedback: document.querySelector('.tabla1-commute-scene .tabla1-feedback')?.textContent || ''
  }));
  for (const field of Object.values(beforePredictText)) {
    assert.doesNotMatch(field, /\b(4|cuatro|quatro|four)\b/i, `Predecir antes de resolver no debe revelar 4: ${field}`);
  }
  await assertFitsAndImagesLoaded('predecir4-before');
  await saveShot(page, shotDir, 'predecir4-before.png');

  await page.tap('[data-predict="3"]');
  const errorPredictText = await page.evaluate(() => ({
    title: document.querySelector('.tabla1-commute-scene .tabla1-title')?.textContent || '',
    question: document.querySelector('.commute-question')?.textContent || '',
    feedback: document.querySelector('.tabla1-commute-scene .tabla1-feedback')?.textContent || ''
  }));
  for (const field of Object.values(errorPredictText)) {
    assert.doesNotMatch(field, /\b(4|cuatro|quatro|four)\b/i, `Error en predecir no debe revelar 4: ${field}`);
  }
  await assertFitsAndImagesLoaded('predecir4-error');
  await saveShot(page, shotDir, 'predecir4-error.png');

  await page.tap('[data-predict="4"]');
  await page.waitForSelector('#commute-to-match');
  await assertFitsAndImagesLoaded('predecir4-solved');
  await saveShot(page, shotDir, 'predecir4-solved.png');
  await page.tap('#commute-to-match');

  // 4. Emparejar: 1 × 4 explica misma cantidad vs distinto reparto sin marcarlo como error rojo genérico
  await page.waitForSelector('.tabla1-commute-scene[data-step="emparejar4"]');
  await assertFitsAndImagesLoaded('emparejar4-initial');
  await page.tap('[data-match-op="1 × 4"]');
  assert.equal(await page.$eval('.tabla1-commute-scene .tabla1-feedback', (el) => el.classList.contains('is-info')), true);
  assert.match(await page.$eval('.tabla1-commute-scene .tabla1-feedback', (el) => el.textContent), /1 × 4 también da 4/);
  assert.equal(await page.$eval('[data-match-op="1 × 4"]', (el) => el.classList.contains('is-info')), true);
  assert.equal(await page.$('#commute-finish'), null, '1 × 4 no debe avanzar todavía');
  await assertFitsAndImagesLoaded('emparejar4-1x4-info');
  await saveShot(page, shotDir, 'emparejar4-1x4-info.png');

  await page.tap('[data-match-op="4 × 1"]');
  await page.waitForSelector('#commute-finish');
  await assertFitsAndImagesLoaded('emparejar4-solved');
  await page.tap('#commute-finish');

  assert.equal(await page.$('#adventure-activity select'), null);
  assert.deepEqual(notFound, [], `No debe haber 404 en assets: ${JSON.stringify(notFound)}`);
  assert.deepEqual(external, []);
});

test('Tabla del 1 #272 E2E trilingüe: textos en es-419, pt-BR y en-US', async (t) => {
  const srv = startServer();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => {
    await browser.close();
    await new Promise((r) => srv.close(r));
  });

  const expectedTitles = {
    'es-419': 'Pon una manzana en cada plato',
    'pt-BR': 'Coloque uma maçã em cada prato',
    'en-US': 'Put one apple on each plate'
  };
  for (const [locale, title] of Object.entries(expectedTitles)) {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setRequestInterception(true);
    p.on('request', (req) => {
      if (req.url().startsWith(base) || req.url().startsWith('data:')) req.continue();
      else req.abort();
    });
    await p.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
    await p.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('#language-selector-header .language-flag[data-locale="es-419"]');
    await selectGameLanguage(p, locale);
    await p.waitForSelector('#btn-start-game:not([disabled])');
    const isSoundOn = await p.$eval('#btn-sound-toggle', (el) => el.getAttribute('aria-pressed') === 'true');
    if (isSoundOn) await p.click('#btn-sound-toggle');
    await p.click('#btn-start-game');
    await p.waitForSelector('#btn-welcome-continue:not([hidden])');
    await p.click('#btn-welcome-continue');
    await p.waitForSelector('#view-aventura.view-active');
    await completeTabla1Entry(p);
    await p.waitForSelector('.tabla1-commute-scene[data-step="repartir6"]');
    assert.equal(await p.$eval('.tabla1-commute-scene .tabla1-title', (el) => el.textContent.trim()), title);
    await ctx.close();
  }
});
