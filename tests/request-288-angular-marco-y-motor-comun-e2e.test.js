import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function freePort() { return new Promise((resolve, reject) => { const server = http.createServer(); server.once('error', reject); server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(() => resolve(port)); }); }); }
async function launchPilot() {
  const port = await freePort(); const child = spawn(process.execPath, ['frontend/server.mjs'], { cwd: root, env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error('El servidor del piloto no arrancó')), 10000); child.stdout.on('data', (chunk) => { if (String(chunk).includes(`127.0.0.1:${port}`)) { clearTimeout(timer); resolve(); } }); child.once('exit', (code) => { if (code) reject(new Error(`Servidor terminó con ${code}`)); }); });
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  return { child, browser, base: `http://127.0.0.1:${port}/` };
}
async function stopPilot({ child, browser }) { await browser.close(); child.kill('SIGTERM'); }
async function continuePhase(page) { const previous = await page.$eval('.pilot-shell', (node) => node.dataset.phase); await page.click('[data-action="continue"]'); await page.waitForFunction((before) => document.querySelector('.pilot-shell')?.dataset.phase !== before, { timeout: 3000 }, previous); }

test('piloto recorre cerdo, marco estable, corrección y toque residual', { timeout: 120000 }, async () => {
  const pilot = await launchPilot(); const page = await pilot.browser.newPage(); const external = [];
  await page.setRequestInterception(true); page.on('request', (request) => { if (request.url().startsWith(pilot.base) || request.url().startsWith('http://127.0.0.1') || request.url().startsWith('data:')) request.continue(); else { external.push(request.url()); request.abort(); } });
  await page.goto(pilot.base, { waitUntil: 'domcontentloaded' });
  const widths = [];
  for (const phase of ['instruction', 'repeat', 'interaction', 'correction', 'explanation', 'count']) {
    widths.push(await page.$eval('.pilot-shell', (node) => node.getBoundingClientRect().width));
    if (phase === 'interaction') { for (let i = 1; i <= 4; i += 1) await page.click(`[data-apple="${i}"]`); assert.equal(await page.$eval('.pilot-shell', (node) => node.dataset.apples), '4'); await page.$eval('[data-action="check"]', (node) => node.click()); await page.evaluate(() => window.__pilotEngine.advance()); await page.waitForSelector('.pilot-shell[data-phase="correction"]'); }
    if (phase === 'count') { for (let count = 0; count < 5; count += 1) await page.evaluate(() => window.__pilotEngine.advance()); await page.waitForSelector('.pilot-shell[data-phase="question"]'); }
    else if (phase !== 'interaction') await continuePhase(page);
  }
  await page.click('[data-answer="3"]'); await page.waitForSelector('.feedback-error');
  assert.equal(await page.$eval('.pilot-shell', (node) => node.dataset.phase), 'question');
  await page.click('[data-answer="4"]'); await page.click('[data-action="continue"]'); await page.waitForFunction(() => document.querySelector('.pilot-shell')?.dataset.phase === 'feedback');
  const before = await page.$eval('.pilot-shell', (node) => node.dataset.phase); await page.click('[data-action="continue"]');
  assert.equal(await page.$eval('.pilot-shell', (node) => node.dataset.phase), before);
  assert.ok(widths.every((width) => width === widths[0]), `marco estable: ${widths.join(',')}`); assert.deepEqual(external, []);
  await page.screenshot({ path: path.join(os.tmpdir(), `req-288-pilot-${process.pid}.png`), fullPage: true });
  await stopPilot(pilot);
});

test('idioma, viewport, audio apagado y scroll content/none', { timeout: 120000 }, async () => {
  const pilot = await launchPilot(); const page = await pilot.browser.newPage(); const external = [];
  await page.setRequestInterception(true); page.on('request', (request) => { if (request.url().startsWith(pilot.base) || request.url().startsWith('http://127.0.0.1') || request.url().startsWith('data:')) request.continue(); else { external.push(request.url()); request.abort(); } });
  for (const lang of ['es', 'en', 'pt']) {
    await page.setViewport({ width: 360, height: 500, isMobile: true, hasTouch: true }); await page.goto(`${pilot.base}?lang=${lang}&audio=off`, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.$eval('html', (node) => node.lang), lang); assert.equal(await page.$eval('.pilot-shell', (node) => node.dataset.scrollMode), 'content');
    assert.equal(await page.$eval('[data-action="back"]', (node) => getComputedStyle(node).display !== 'none'), true); assert.equal(await page.$eval('[data-action="continue"]', (node) => node.hidden), false);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  }
  await page.setViewport({ width: 1280, height: 800 }); await page.goto(`${pilot.base}?lang=es&audio=off`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.querySelector('.pilot-shell').dataset.scrollMode = 'none');
  assert.equal(await page.$eval('.pilot-content', (node) => getComputedStyle(node).overflowY), 'hidden'); assert.deepEqual(external, []);
  await stopPilot(pilot);
});
