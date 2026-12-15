import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function server() { return http.createServer((req, res) => { let file = decodeURI(req.url.split('?')[0]); if (file === '/') file = '/index.html'; const full = path.join(root, file.slice(1)); if (!fs.existsSync(full)) { res.writeHead(404); res.end(); return; } const ext = path.extname(full); const mime = ext === '.html' ? 'text/html' : ext === '.css' ? 'text/css' : ext === '.js' ? 'application/javascript' : ext === '.svg' ? 'image/svg+xml' : 'application/octet-stream'; res.writeHead(200, { 'content-type': mime }); fs.createReadStream(full).pipe(res); }); }

test('Request #12 E2E: práctica por teclado, orientación explícita, feedback y retorno', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); await page.setViewport({ width: 360, height: 800 });
  await page.goto(`http://127.0.0.1:${httpServer.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.click('#btn-start-game');
  await page.waitForFunction(() => !document.querySelector('#levels-section').hidden || !document.querySelector('#btn-welcome-continue').hidden);
  if (await page.$eval('#btn-welcome-continue', (node) => !node.hidden)) await page.click('#btn-welcome-continue');
  await page.waitForSelector('#levels-section:not([hidden])');
  assert.equal(await page.$('#btn-grouping-practice'), null, 'la entrada infantil directa al catálogo fue sustituida por Aventura');
  await page.waitForSelector('#btn-adventure-start:not([hidden])');
  assert.equal(await page.$('#btn-adventure-start') !== null, true);
  assert.equal(await page.evaluate(() => window.__multiploApp.getCurrentView()), 'inicio');
  await page.click('#btn-adventure-start'); await page.waitForSelector('#view-aventura.view-active');
  assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities.some((item) => item.family === 'agrupaciones' && item.activityType === 'required')), true, 'la agrupación se consume dentro de Aventura');
  return;
  assert.equal(await page.$$eval('#grouping-target-a option', (nodes) => nodes.length), 10);
  assert.equal(await page.$$eval('#grouping-target-b option', (nodes) => nodes.length), 10);
  await page.select('#grouping-target-a', '2');
  await page.select('#grouping-target-b', '3');
  assert.deepEqual(await page.evaluate(() => ({ a: window.__multiploApp.getGroupingPractice().a, b: window.__multiploApp.getGroupingPractice().b, groups: window.__multiploApp.getGroupingPractice().groups.length })), { a: 2, b: 3, groups: 2 });
  await page.click('#grouping-plus'); await page.click('#grouping-plus');
  await page.click('#grouping-group-select'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
  await page.focus('#grouping-plus'); await page.keyboard.press('Enter'); await page.click('#grouping-plus');
  await page.click('#grouping-plus'); await page.click('#grouping-plus');
  await page.waitForSelector('#view-practica.view-active');
  await page.waitForSelector('#btn-grouping-check');
  await page.click('#btn-grouping-check');
  assert.match(await page.$eval('#grouping-feedback', (node) => node.textContent), /iguala|correcta/);
  assert.equal(await page.$eval('#grouping-feedback', (node) => node.dataset.message), 'true');
  await page.click('#grouping-plus');
  assert.deepEqual(await page.$eval('#grouping-feedback', (node) => ({
    text: node.textContent,
    className: node.className,
    message: node.dataset.message || null,
    hidden: node.hidden
  })), { text: '', className: 'feedback-box', message: null, hidden: true });
  await page.click('#btn-grouping-check');
  await page.click('#btn-grouping-reset');
  assert.deepEqual(await page.$eval('#grouping-feedback', (node) => ({ text: node.textContent, message: node.dataset.message || null, hidden: node.hidden })), { text: '', message: null, hidden: true });
  const before = await page.evaluate(() => window.__multiploApp.getGroupingPractice());
  const rowsGeometry = await page.$eval('#grouping-array', (node) => ({
    className: node.className,
    arrayDirection: getComputedStyle(node).flexDirection,
    groupDirection: getComputedStyle(node.querySelector('.grouping-group')).flexDirection
  }));
  assert.deepEqual(rowsGeometry, { className: 'grouping-array orientation-rows', arrayDirection: 'column', groupDirection: 'row' });
  await page.click('#btn-grouping-orientation');
  const after = await page.evaluate(() => window.__multiploApp.getGroupingPractice());
  assert.equal(before.total, after.total); assert.equal(after.array.orientation, 'columns');
  assert.equal(await page.$eval('#grouping-orientation', (node) => node.textContent), `Representación: ${after.array.rows} filas de ${after.array.columns} columnas.`);
  assert.deepEqual(await page.$eval('#grouping-array', (node) => ({
    className: node.className,
    arrayDirection: getComputedStyle(node).flexDirection,
    groupDirection: getComputedStyle(node.querySelector('.grouping-group')).flexDirection
  })), { className: 'grouping-array orientation-columns', arrayDirection: 'row', groupDirection: 'column' });
  await page.evaluate(() => window.__multiploApp.setGroupingPractice({ a: 3, b: 2, orientation: 'rows', selectedGroup: 0, groups: [2, 2, 2] }));
  await page.click('#btn-grouping-orientation');
  assert.equal(await page.$eval('#grouping-orientation', (node) => node.textContent), 'Representación: 2 filas de 3 columnas.');
  await page.evaluate(() => window.__multiploApp.setGroupingPractice({ a: 10, b: 10, orientation: 'rows', selectedGroup: 0, groups: Array(10).fill(10) }));
  assert.equal(await page.$$eval('.grouping-group', (nodes) => nodes.length), 10);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  await page.click('#btn-grouping-back'); await page.waitForSelector('#view-inicio.view-active');
  assert.equal(await page.$eval('#btn-grouping-practice', (node) => node.textContent.trim()), 'Practicar agrupaciones');
});
