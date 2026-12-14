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

test('Issue 80 Chromium local: recorrido continuo, omisión, responsive y red bloqueada', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort();
    else { external.push(request.url()); request.abort(); }
  });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const harness = await page.evaluate(async () => {
    const qa = await import('/tests/pedagogical-adventure-qa.js');
    const result = qa.runPedagogicalQa({ scope: { gitLog: 'Merge pull request #120 Ref #79', traceability: 'Request #79 offline local evidence' } });
    let missingEvidenceBlocked = false;
    try { qa.runPedagogicalQa(); } catch (error) { missingEvidenceBlocked = /BLOQUEADO/.test(error.message); }
    let blocked = false;
    try { qa.runPedagogicalQa({ scope: { gitLog: 'sin merge', traceability: 'sin evidencia' } }); } catch (error) { blocked = /BLOQUEADO/.test(error.message); }
    return { profiles: result.profiles.length, cycles: result.profiles[0].runs.length, network: result.network, missingEvidenceBlocked, blocked, skip: qa.skipContextualChallenge().skipped };
  });
  assert.deepEqual(harness, { profiles: 4, cycles: 3, network: { mode: 'blocked', externalRequests: [] }, missingEvidenceBlocked: true, blocked: true, skip: { status: 'skipped', penalty: 0, blocked: false, mandatoryMenu: false, context: harness.skip.context } });
  await page.click('#btn-start-game');
  await page.waitForFunction(() => !document.querySelector('#btn-welcome-continue').hidden || !document.querySelector('#levels-section').hidden);
  if (await page.$eval('#btn-welcome-continue', (node) => !node.hidden)) await page.click('#btn-welcome-continue');
  await page.waitForSelector('#btn-adventure-start'); await page.click('#btn-adventure-start');
  await page.waitForSelector('#view-aventura.view-active');
  assert.equal(await page.$eval('#adventure-phase-label', (node) => node.textContent), 'Calentamiento');
  assert.equal(await page.$eval('#btn-adventure-skip', (node) => node.hidden), true);
  const first = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[0]);
  const wrong = first.payload.options.find((value) => value !== first.payload.product);
  await page.click(`[data-answer="${wrong}"]`);
  await page.click(`[data-answer="${first.payload.product}"]`);
  await page.click('#btn-adventure-next');
  assert.equal(await page.$eval('#adventure-phase-label', (node) => node.textContent), 'Entrenamiento');
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) { await page.setViewport(viewport); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)); }
  assert.deepEqual(external, []);
});
