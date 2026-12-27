import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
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

test('Tabla del 1 #272 E2E móvil 360x740: recorrido completo sin sonido, platos SVG, errores sin scroll, pointercancel y recarga', async (t) => {
  const srv = startServer();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => {
    await browser.close();
    await new Promise((r) => srv.close(r));
  });

  const page = await browser.newPage();
  const external = [];
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    if (req.url().startsWith(base) || req.url().startsWith('data:')) req.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(req.url())) req.abort();
    else { external.push(req.url()); req.abort(); }
  });
  await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
  await page.goto(`${base}/?mute=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([disabled])');
  assert.equal(await page.$eval('#btn-sound-toggle', (el) => el.getAttribute('aria-pressed')), 'false');

  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('.tabla1-scene[data-phase="repartir"]');
  await completeTabla1Entry(page);

  async function assertFits(label) {
    const m = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      sh: document.documentElement.scrollHeight,
      btnBottom: document.querySelector('.tabla1-commute-scene .tabla1-primary-btn')?.getBoundingClientRect().bottom ?? null
    }));
    assert.ok(m.sw <= 360, `${label}: scrollWidth ${m.sw} > 360`);
    assert.ok(m.sh <= 740, `${label}: scrollHeight ${m.sh} > 740`);
    if (m.btnBottom !== null) assert.ok(m.btnBottom <= 740, `${label}: primary btn bottom ${m.btnBottom} > 740`);
  }

  await page.waitForSelector('.tabla1-commute-scene[data-step="repartir6"]');
  const plateSrc = await page.$eval('.commute-plate-svg', (el) => el.getAttribute('src'));
  assert.equal(plateSrc, 'assets/objects/plato.svg');
  await assertFits('repartir6');

  // pointercancel no modifica progreso
  const box = await page.$eval('[data-commute-token="0"]', (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await page.mouse.move(box.x, box.y);
  await page.mouse.down();
  await page.mouse.move(box.x, box.y - 70);
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, bubbles: true })));
  await page.mouse.up();
  assert.equal(await page.$$eval('[data-commute-token]', (els) => els.length), 6);

  for (let i = 0; i < 6; i += 1) await page.click('[data-commute-token="0"]');
  await page.waitForSelector('.tabla1-commute-scene[data-step="ver6x1"]');
  assert.equal(await page.$eval('#commute-eq-6x1', (el) => el.textContent.trim()), '6 × 1 = 6');
  await assertFits('ver6x1');
  await page.click('#commute-join');

  await page.waitForSelector('.tabla1-commute-scene[data-step="juntar1x6"]');
  assert.equal(await page.$eval('#commute-eq-1x6', (el) => el.textContent.trim()), '1 × 6 = 6');
  assert.match(await page.$eval('#commute-eq-same', (el) => el.textContent), /6 × 1 = 1 × 6/);
  await assertFits('juntar1x6');

  // Recarga conserva paso juntar1x6
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('.tabla1-commute-scene[data-step="juntar1x6"]');
  await page.click('#commute-to-predict');

  await page.waitForSelector('.tabla1-commute-scene[data-step="predecir4"]');
  await assertFits('predecir4');
  await page.click('[data-predict="3"]');
  await assertFits('predecir4-error');
  await page.click('[data-predict="4"]');
  await page.waitForSelector('#commute-to-match');
  await assertFits('predecir4-solved');
  await page.click('#commute-to-match');

  await page.waitForSelector('.tabla1-commute-scene[data-step="emparejar4"]');
  await assertFits('emparejar4');
  await page.click('[data-match-op="1 × 4"]');
  await assertFits('emparejar4-error');
  await page.click('[data-match-op="4 × 1"]');
  await page.waitForSelector('#commute-finish');
  await assertFits('emparejar4-solved');
  await page.click('#commute-finish');

  assert.equal(await page.$('#adventure-activity select'), null);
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
    await p.goto(`${base}/?mute=1`, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('#language-selector-header select');
    await p.select('#language-selector-header select', locale);
    await p.waitForSelector('#btn-start-game:not([disabled])');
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
