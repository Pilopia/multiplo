import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function server() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

test('Request #72 E2E local: persistencia, recarga, repetición, invitado y responsive sin red', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const external = []; const errors = [];
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__multiploApp?.getRewards);
  const first = await page.evaluate(() => window.__multiploApp.processRewardEvent({ id: 'cycle-e2e', type: 'cycle.completed', confirmed: true, cycleId: 'e2e-1', varied: true, representations: ['groups', 'sum', 'array'] }));
  const duplicate = await page.evaluate(() => window.__multiploApp.processRewardEvent({ id: 'cycle-e2e', type: 'cycle.completed', confirmed: true, cycleId: 'e2e-1', varied: true, representations: ['groups', 'sum', 'array'] }));
  assert.equal(first.granted.length, 2, 'primer ciclo y tres representaciones se otorgan una vez');
  assert.deepEqual(duplicate.granted, []);
  assert.equal((await page.evaluate(() => window.__multiploApp.getRewards())).badges.length, 2);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__multiploApp?.getRewards);
  assert.equal((await page.evaluate(() => window.__multiploApp.getRewards())).badges.length, 2);
  await page.click('#btn-start-game');
  await page.waitForFunction(() => !document.querySelector('#levels-section').hidden || !document.querySelector('#btn-welcome-continue').hidden);
  assert.equal(await page.$eval('#levels-section', (node) => node.hidden), false);
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
});

test('Request #72 E2E local: almacenamiento fallido mantiene juego y aviso honesto', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); await page.setRequestInterception(true); page.on('request', (request) => request.url().startsWith(base) ? request.continue() : request.abort());
  await page.goto(base, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.__multiploApp?.getRewards);
  const result = await page.evaluate(() => {
    const original = window.localStorage.setItem;
    window.localStorage.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
    const output = window.__multiploApp.processRewardEvent({ id: 'quota-e2e', type: 'cycle.completed', confirmed: true, cycleId: 'quota' });
    window.localStorage.setItem = original;
    return { persistent: output.persistent, badges: output.state.badges.length, banner: document.querySelector('#storage-status-banner')?.textContent || '' };
  });
  assert.equal(result.persistent, false); assert.equal(result.badges, 1); assert.match(result.banner, /persistencia no está garantizada/);
});
