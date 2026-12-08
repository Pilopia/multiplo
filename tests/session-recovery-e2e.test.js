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
    const ext = path.extname(file);
    response.writeHead(200, { 'content-type': ext === '.js' ? 'application/javascript' : ext === '.css' ? 'text/css' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Issue #17 E2E local: checkpoint atraviesa recarga, namespaces no cruzan y no hay tráfico público', async (t) => {
  const httpServer = server();
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (!request.url().startsWith(base) && !request.url().startsWith('data:')) { if (request.url().startsWith('https://fonts.googleapis.com/') || request.url().startsWith('https://fonts.gstatic.com/')) request.abort(); else { external.push(request.url()); request.abort(); } } else request.continue(); });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => window.__multiploApp.startNewRound(1, { seed: 'issue-17-e2e' }));
  const before = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(before.plan.seed, 'issue-17-e2e');
  assert.equal(before.state.phase, 'warming');
  await page.reload({ waitUntil: 'domcontentloaded' });
  const after = await page.evaluate(() => window.__multiploApp.getSessionRecovery());
  assert.equal(after.sessionId, before.sessionId);
  assert.deepEqual(after.plan.activities, before.plan.activities);
  assert.equal(await page.evaluate(() => [...Object.keys(localStorage)].filter((key) => key.startsWith('multiplo_checkpoint_v1_')).length), 1);
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }, { width: 1536, height: 900 }]) {
    await page.setViewport(viewport);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  }
  assert.deepEqual(external, []);
});
