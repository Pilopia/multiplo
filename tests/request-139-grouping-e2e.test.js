import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
function server() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

test('Request #139 E2E local: Aventura muestra agrupación, corrige, omite y no sale a red externa', async (t) => {
  const httpServer = stagingUrl ? null : server(); if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (request.url().startsWith('https://fonts.googleapis.com/') || request.url().startsWith('https://fonts.gstatic.com/')) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.click('#btn-start-game');
  await page.waitForSelector('#levels-section:not([hidden])');
  await page.click('#btn-adventure-start'); await page.waitForSelector('#view-aventura.view-active');

  let found = false;
  for (let step = 0; step < 13 && !found; step += 1) {
    const activity = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex]);
    if (!activity) break;
    if (activity?.family === 'agrupaciones' && activity.interaction === 'grouping-practice-v2') {
      found = true;
      await page.screenshot({ path: '/tmp/req-139-grouping-initial.png', fullPage: true });
      const progressBefore = await page.evaluate(() => window.__multiploApp.getProgressionState());
      assert.equal(await page.$eval('#adventure-activity [data-grouping-variant]', (node) => node.dataset.groupingVariant), activity.payload.variant);
      assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
      await page.click('#adventure-grouping-check');
      await page.screenshot({ path: '/tmp/req-139-grouping-corrected.png', fullPage: true });
      assert.deepEqual(await page.evaluate(() => window.__multiploApp.getProgressionState()), progressBefore);
      assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), /iguales|conservamos/);
      const counts = activity.payload.solution.groups;
      if (activity.payload.variant === 'redistribuir') {
        for (let pass = 0; pass < 12; pass += 1) {
          const groups = await page.$$eval('#grouping-array .grouping-group', (nodes) => nodes.map((node) => node.querySelectorAll('.object-img').length));
          const source = groups.findIndex((value) => value > activity.payload.b); const target = groups.findIndex((value) => value < activity.payload.b);
          if (source < 0 || target < 0) break;
          await page.select('#grouping-group-select', String(source)); await page.select('#grouping-transfer-target', String(target)); await page.click('#grouping-transfer');
        }
      } else for (let index = 0; index < counts.length; index += 1) {
        await page.select('#grouping-group-select', String(index));
        const current = await page.$eval('#grouping-items', (node) => Number(node.textContent));
        for (let add = current; add < counts[index]; add += 1) await page.click('#grouping-plus');
      }
      await page.click('#adventure-grouping-check');
      assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
      const before = await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex);
      await page.click('#btn-adventure-next');
      await page.waitForFunction((expected) => window.__multiploApp.getSessionRecovery().state.activityIndex === expected, {}, before + 1);
      assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex), before + 1);
    } else if (activity?.interaction === 'multiplication-choice-v1') {
      await page.click(`[data-answer="${activity.payload.product}"]`); await page.$eval('#btn-adventure-next', (node) => node.click());
    } else if (activity?.family === 'series-conteo' && activity.payload.direction === 'ascendente') {
      await page.click(`[data-series-answer="${activity.payload.answer}"]`); await page.$eval('#btn-adventure-next', (node) => node.click());
    } else if (activity?.family === 'series-conteo' && activity.payload.direction === 'descendente') {
      for (let pass = 0; pass < 20; pass += 1) {
        const values = await page.$$eval('.adventure-series-item > .adventure-series-term', (nodes) => nodes.map((node) => Number(node.textContent)));
        const desired = activity.payload.terms.map((term) => term === null ? activity.payload.answer : term);
        const index = values.findIndex((value, position) => value !== desired[position]);
        if (index < 0) break;
        const target = values.indexOf(desired[index]);
        await page.click(`.adventure-series-item:nth-child(${target + 1}) .btn-series-move` + (target > index ? ':last-child' : ':first-child'));
      }
      await page.click('.adventure-series-check'); await page.$eval('#btn-adventure-next', (node) => node.click());
    } else if (await page.$eval('#btn-adventure-skip', (node) => !node.hidden)) {
      await page.click('#btn-adventure-skip');
    } else {
      const nextState = await page.$eval('#btn-adventure-next', (node) => ({ hidden: node.hidden, disabled: node.disabled, text: node.textContent }));
      if (nextState.hidden || nextState.disabled) throw new Error(`avance inesperadamente bloqueado: ${JSON.stringify({ activity, nextState })}`);
      await page.$eval('#btn-adventure-next', (node) => node.click());
    }
  }
  assert.equal(found, true, 'la ruta normal de Aventura debe poder seleccionar agrupaciones');
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  }
  assert.deepEqual(external, []);
});
