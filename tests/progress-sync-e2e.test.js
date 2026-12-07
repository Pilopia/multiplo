import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

test('E2E local: invitado juega y la sincronización permanece apagada hasta acción adulta', async (t) => {
  const root = process.cwd(); const server = http.createServer((req, res) => { const pathname = decodeURI(req.url.split('?')[0]); const file = path.join(root, pathname === '/' ? 'index.html' : pathname.slice(1)); if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } const type = file.endsWith('.js') ? 'application/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html'; res.writeHead(200, { 'content-type': `${type}; charset=utf-8` }); fs.createReadStream(file).pipe(res); });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage(); const calls = []; await page.setRequestInterception(true); page.on('request', (request) => { if (request.url().startsWith('https://api.pilopia.com')) calls.push(request.url()); request.continue(); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.click('#btn-save-progress');
  assert.equal(await page.$eval('#progress-sync-panel', (node) => node.hidden), true);
  assert.equal(calls.length, 0);
  await page.close();
});
