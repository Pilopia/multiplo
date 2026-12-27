import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const ROOT = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

function startServer() {
  return http.createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const rel = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
    const full = path.join(ROOT, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''));
    if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
  });
}

async function touchDrag(page, fromX, fromY, toX, toY, steps = 8) {
  await page.touchscreen.touchStart(fromX, fromY);
  for (let i = 1; i <= steps; i++) {
    const x = fromX + ((toX - fromX) * i) / steps;
    const y = fromY + ((toY - fromY) * i) / steps;
    await page.touchscreen.touchMove(x, y);
  }
  await page.touchscreen.touchEnd();
}

async function enterNormalChildEntry(page, base, locale = 'es-419') {
  await page.evaluateOnNewDocument((loc) => {
    try { localStorage.setItem('multiplo_language_preference_v1_guest', loc); } catch {}
  }, locale);
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.getElementById('btn-adventure-start')?.disabled === false);
  await page.tap('#btn-adventure-start');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.tap('#btn-welcome-continue');
  await page.waitForSelector('.tabla1-scene[data-phase="repartir"]');
}

test('Tabla del 1 E2E desde entrada infantil normal: arrastre táctil, cancelación, errores, recarga y celebración', async (t) => {
  const server = startServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((r) => server.close(r)); });

  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (req) => req.url().startsWith(base) ? req.continue() : req.abort());

  await enterNormalChildEntry(page, base, 'es-419');

  const assertNoScroll = async (stageName) => {
    const dims = await page.evaluate(() => {
      const el = document.querySelector('.tabla1-scene');
      return { vw: window.innerWidth, vh: window.innerHeight, sw: el ? el.scrollWidth : 0, sh: el ? el.scrollHeight : 0 };
    });
    assert.ok(dims.sw <= dims.vw, `${stageName}: horizontal overflow ${dims.sw} > ${dims.vw}`);
    assert.ok(dims.sh <= dims.vh, `${stageName}: vertical overflow ${dims.sh} > ${dims.vh}`);
  };

  await assertNoScroll('repartir');

  // Touch drag cancelled outside baskets must NOT change progress
  const tokenBox1 = await (await page.$('[data-tabla1-token="0"]')).boundingBox();
  await touchDrag(page, tokenBox1.x + tokenBox1.width / 2, tokenBox1.y + tokenBox1.height / 2, 180, 120);
  assert.equal(await page.$$eval('[data-tabla1-token]', (els) => els.length), 2);
  assert.equal(await page.$$eval('.tabla1-drop-circle.has-apple', (els) => els.length), 1);

  // Touch drag onto full basket 0 must NOT change progress
  const basket0Box = await (await page.$('[data-tabla1-basket="0"]')).boundingBox();
  await touchDrag(page, tokenBox1.x + tokenBox1.width / 2, tokenBox1.y + tokenBox1.height / 2, basket0Box.x + basket0Box.width / 2, basket0Box.y + basket0Box.height / 2);
  assert.equal(await page.$$eval('[data-tabla1-token]', (els) => els.length), 2);
  assert.equal(await page.$$eval('.tabla1-drop-circle.has-apple', (els) => els.length), 1);

  // Touch drag onto empty basket 1 cancelled with pointercancel must NOT place apple or change progress
  const basket1Box = await (await page.$('[data-tabla1-basket="1"]')).boundingBox();
  await page.evaluate(({ fx, fy, tx, ty }) => {
    const token = document.querySelector('[data-tabla1-token="0"]');
    token.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, clientX: fx, clientY: fy }));
    window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientX: tx, clientY: ty }));
    window.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1, clientX: tx, clientY: ty }));
  }, { fx: tokenBox1.x + tokenBox1.width / 2, fy: tokenBox1.y + tokenBox1.height / 2, tx: basket1Box.x + basket1Box.width / 2, ty: basket1Box.y + basket1Box.height / 2 });
  assert.equal(await page.$$eval('[data-tabla1-token]', (els) => els.length), 2);
  assert.equal(await page.$$eval('.tabla1-drop-circle.has-apple', (els) => els.length), 1);

  // Touch drag onto empty basket 1 and basket 2 completes repartir
  await touchDrag(page, tokenBox1.x + tokenBox1.width / 2, tokenBox1.y + tokenBox1.height / 2, basket1Box.x + basket1Box.width / 2, basket1Box.y + basket1Box.height / 2);
  assert.equal(await page.$$eval('[data-tabla1-token]', (els) => els.length), 1);

  const tokenBox2 = await (await page.$('[data-tabla1-token="0"]')).boundingBox();
  const basket2Box = await (await page.$('[data-tabla1-basket="2"]')).boundingBox();
  await touchDrag(page, tokenBox2.x + tokenBox2.width / 2, tokenBox2.y + tokenBox2.height / 2, basket2Box.x + basket2Box.width / 2, basket2Box.y + basket2Box.height / 2);

  await page.waitForSelector('#tabla1-repartir-eq');
  assert.equal(await page.$eval('#tabla1-repartir-eq', (n) => n.textContent.trim()), '3 × 1 = 3');
  await page.tap('#tabla1-next-elegir');

  // 2. Elegir: 4 (error), reload recovery, 6 (error), 5 (correct)
  await page.waitForSelector('.tabla1-scene[data-phase="elegir"]');
  await assertNoScroll('elegir');
  for (let i = 0; i < 4; i++) await page.tap(`[data-tabla1-choice="${i}"]`);
  await page.tap('#tabla1-elegir-submit');
  assert.match(await page.$eval('#tabla1-feedback', (n) => n.textContent), /Falta una canasta/);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.getElementById('btn-adventure-start')?.disabled === false);
  await page.tap('#btn-adventure-start');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.tap('#btn-welcome-continue');
  await page.waitForSelector('.tabla1-scene[data-phase="elegir"]');
  assert.equal(await page.$$eval('[data-tabla1-choice][aria-pressed="true"]', (els) => els.length), 4);

  await page.tap('[data-tabla1-choice="4"]');
  await page.tap('[data-tabla1-choice="5"]');
  await page.tap('#tabla1-elegir-submit');
  assert.match(await page.$eval('#tabla1-feedback', (n) => n.textContent), /Sobra 1 manzana/);

  await page.tap('[data-tabla1-choice="5"]');
  await page.tap('#tabla1-elegir-submit');
  await page.waitForSelector('#tabla1-elegir-eq');
  assert.equal(await page.$eval('#tabla1-elegir-eq', (n) => n.textContent.trim()), '5 × 1 = 5');
  await page.tap('#tabla1-elegir-submit');

  // 3. Conectar: wrong 3 × 1 does not advance, cancelled touch drag does not advance, touch drag to 4 × 1 advances
  await page.waitForSelector('.tabla1-scene[data-phase="conectar"]');
  await assertNoScroll('conectar');
  await page.tap('[data-tabla1-op="3 × 1"]');
  assert.equal(await page.$eval('.tabla1-scene', (n) => n.dataset.phase), 'conectar');

  const dotBox = await (await page.$('#tabla1-connect-dot')).boundingBox();
  await touchDrag(page, dotBox.x + dotBox.width / 2, dotBox.y + dotBox.height / 2, dotBox.x + dotBox.width / 2, dotBox.y - 30);
  assert.equal(await page.$eval('.tabla1-scene', (n) => n.dataset.phase), 'conectar');

  const optBox = await (await page.$('[data-tabla1-op="4 × 1"]')).boundingBox();
  // pointercancel over 4 × 1 must clean up drag without selecting option or advancing
  await page.evaluate(({ fx, fy, tx, ty }) => {
    const dot = document.getElementById('tabla1-connect-dot');
    dot.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 2, clientX: fx, clientY: fy }));
    window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 2, clientX: tx, clientY: ty }));
    window.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 2, clientX: tx, clientY: ty }));
  }, { fx: dotBox.x + dotBox.width / 2, fy: dotBox.y + dotBox.height / 2, tx: optBox.x + optBox.width / 2, ty: optBox.y + optBox.height / 2 });
  assert.equal(await page.$eval('.tabla1-scene', (n) => n.dataset.phase), 'conectar');
  assert.equal(await page.$eval('.tabla1-connect-overlay', (n) => n.innerHTML.trim()), '');

  await touchDrag(page, dotBox.x + dotBox.width / 2, dotBox.y + dotBox.height / 2, optBox.x + optBox.width / 2, optBox.y + optBox.height / 2);

  // 4. Celebrar
  await page.waitForSelector('.tabla1-scene[data-phase="celebrar"]');
  await assertNoScroll('celebrar');
  assert.equal(await page.$eval('#tabla1-celebrate-eq', (n) => n.textContent.trim()), '4 × 1 = 4');
});

test('Tabla del 1 E2E comprueba textos y controles en es-419, pt-BR y en-US', async (t) => {
  const server = startServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((r) => server.close(r)); });

  const expected = {
    'es-419': { repartir: 'Pon una en cada canasta', elegir: '¿Cuántas manzanas necesitas?', ready: 'Listo' },
    'pt-BR': { repartir: 'Coloque uma em cada cesta', elegir: 'De quantas maçãs você precisa?', ready: 'Pronto' },
    'en-US': { repartir: 'Put one in each basket', elegir: 'How many apples do you need?', ready: 'Done' }
  };

  for (const [locale, labels] of Object.entries(expected)) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
    await page.setRequestInterception(true);
    page.on('request', (req) => req.url().startsWith(base) ? req.continue() : req.abort());

    await enterNormalChildEntry(page, base, locale);
    assert.equal(await page.$eval('.tabla1-title', (n) => n.textContent.trim()), labels.repartir);
    await page.tap('[data-tabla1-token="0"]');
    await page.tap('[data-tabla1-token="0"]');
    await page.waitForSelector('#tabla1-next-elegir');
    await page.tap('#tabla1-next-elegir');

    await page.waitForSelector('.tabla1-scene[data-phase="elegir"]');
    assert.equal(await page.$eval('.tabla1-title', (n) => n.textContent.trim()), labels.elegir);
    assert.equal(await page.$eval('#tabla1-elegir-submit', (n) => n.textContent.trim()), labels.ready);
    await context.close();
  }
});
