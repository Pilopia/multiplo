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

test('Tabla del 1 E2E mobile 360x740 muted: repartir -> elegir (4/6 -> 5) -> conectar (3x1 -> 4x1) -> reload recovery -> celebrar', async (t) => {
  const server = startServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((r) => server.close(r)); });

  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (req) => req.url().startsWith(base) ? req.continue() : req.abort());

  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    window.__multiploApp.startAdventure(1, { includeTabla1Scene: true, counts: { warming: 1, practice: 3, closing: 1 } });
  });

  const assertNoScroll = async (stageName) => {
    const dims = await page.evaluate(() => {
      const el = document.querySelector('.tabla1-scene');
      return { vw: window.innerWidth, vh: window.innerHeight, sw: el ? el.scrollWidth : 0, sh: el ? el.scrollHeight : 0 };
    });
    assert.ok(dims.sw <= dims.vw, `${stageName}: horizontal overflow ${dims.sw} > ${dims.vw}`);
    assert.ok(dims.sh <= dims.vh, `${stageName}: vertical overflow ${dims.sh} > ${dims.vh}`);
  };

  // 1. Repartir
  await page.waitForSelector('.tabla1-scene[data-phase="repartir"]');
  await assertNoScroll('repartir');
  await page.click('[data-tabla1-token="0"]');
  await page.click('[data-tabla1-token="0"]');
  await page.waitForSelector('#tabla1-repartir-eq');
  assert.equal(await page.$eval('#tabla1-repartir-eq', (n) => n.textContent.trim()), '3 × 1 = 3');
  await page.click('#tabla1-next-elegir');

  // 2. Elegir: 4 (error), 6 (error), reload recovery, 5 (correct)
  await page.waitForSelector('.tabla1-scene[data-phase="elegir"]');
  await assertNoScroll('elegir');
  for (let i = 0; i < 4; i++) await page.click(`[data-tabla1-choice="${i}"]`);
  await page.click('#tabla1-elegir-submit');
  assert.match(await page.$eval('#tabla1-feedback', (n) => n.textContent), /Falta una canasta/);

  // Reload recovery preserves phase 'elegir' and 4 selected apples
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.getElementById('btn-adventure-start')?.disabled === false);
  await page.click('#btn-adventure-start');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('.tabla1-scene[data-phase="elegir"]');
  assert.equal(await page.$$eval('[data-tabla1-choice][aria-pressed="true"]', (els) => els.length), 4);

  // Add 2 -> 6 (error)
  await page.click('[data-tabla1-choice="4"]');
  await page.click('[data-tabla1-choice="5"]');
  await page.click('#tabla1-elegir-submit');
  assert.match(await page.$eval('#tabla1-feedback', (n) => n.textContent), /Sobra 1 manzana/);

  // Correct to 5
  await page.click('[data-tabla1-choice="5"]');
  await page.click('#tabla1-elegir-submit');
  await page.waitForSelector('#tabla1-elegir-eq');
  assert.equal(await page.$eval('#tabla1-elegir-eq', (n) => n.textContent.trim()), '5 × 1 = 5');
  await page.click('#tabla1-elegir-submit');

  // 3. Conectar: wrong 3 × 1 does not advance, pointer drag to 4 × 1 advances
  await page.waitForSelector('.tabla1-scene[data-phase="conectar"]');
  await assertNoScroll('conectar');
  await page.click('[data-tabla1-op="3 × 1"]');
  assert.equal(await page.$eval('.tabla1-scene', (n) => n.dataset.phase), 'conectar');

  const dot = await page.$('#tabla1-connect-dot');
  const opt = await page.$('[data-tabla1-op="4 × 1"]');
  const dotBox = await dot.boundingBox();
  const optBox = await opt.boundingBox();
  await page.mouse.move(dotBox.x + dotBox.width / 2, dotBox.y + dotBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(optBox.x + optBox.width / 2, optBox.y + optBox.height / 2, { steps: 8 });
  await page.mouse.up();

  // 4. Celebrar
  await page.waitForSelector('.tabla1-scene[data-phase="celebrar"]');
  await assertNoScroll('celebrar');
  assert.equal(await page.$eval('#tabla1-celebrate-eq', (n) => n.textContent.trim()), '4 × 1 = 4');
});
