import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
function server() { return http.createServer((request, response) => { const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; } response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html' }); fs.createReadStream(file).pipe(response); }); }

test('Request #140 B04 E2E local: completa, construye y asocia desde Aventura sin red externa', async (t) => {
  const httpServer = stagingUrl ? null : server(); if (httpServer) await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl ? `${stagingUrl}/` : `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); if (httpServer) await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const external = [];
  await page.setRequestInterception(true); page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else if (request.url().startsWith('https://fonts.googleapis.com/') || request.url().startsWith('https://fonts.gstatic.com/')) request.abort(); else { external.push(request.url()); request.abort(); } });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'domcontentloaded' });
  await page.click('#btn-start-game'); await page.waitForFunction(() => !document.querySelector('#levels-section').hidden); await page.click('#btn-adventure-start');
  await page.waitForSelector('#view-aventura.view-active');
  for (const [index, variant] of ['completar', 'construir', 'asociar'].entries()) {
    await page.evaluate(({ index, variant }) => import('/js/adventure-orchestrator.js').then(async ({ generateAdventurePlan }) => {
      const { generateCatalogActivity } = await import('/js/activity-catalog.js');
      const { createRepeatedSumVariantActivity } = await import('/js/optional-practice.js');
      const plan = generateAdventurePlan({ seed: `req140-${variant}`, sessionId: `req140-${variant}`, table: 1, counts: { warming: 1, practice: 3, closing: 1 } });
      const baseActivity = generateCatalogActivity({ family: 'sumas-repetidas', templateId: `sumas-repetidas-template-${index + 1}`, seed: `req140-${variant}` });
      const payload = createRepeatedSumVariantActivity({ groups: 3, value: 4, variant, seed: `req140-${variant}` });
      plan.activities[1] = { ...plan.activities[1], ...baseActivity, payload, solution: payload.product, index: 1, phase: 'practice', kind: 'practice', optional: true, reason: 'b04-sumas-repetidas' };
      window.__multiploApp.startAdventureWithPlan(plan); window.__multiploApp.startAdventure();
    }), { index, variant });
    const warming = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[0]);
    await page.click(`[data-answer="${warming.payload.product}"]`); await page.click('#btn-adventure-next');
    await page.waitForFunction(() => window.__multiploApp.getSessionRecovery().state.activityIndex === 1);
    await page.waitForSelector('#adventure-activity');
    const debug = await page.evaluate(() => ({ html: document.querySelector('#adventure-activity')?.innerHTML, current: window.__multiploApp.getSessionRecovery().plan.activities[1] }));
    const renderedVariant = await page.$eval('#adventure-activity', (node) => node.querySelector('.adventure-repeated-sum-card')?.dataset.variant || null);
    assert.equal(renderedVariant, variant, JSON.stringify(debug));
    if (variant === 'completar') {
      await page.click('[data-repeated-sum-answer="3"]');
      assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
      await page.click('[data-repeated-sum-answer="4"]');
    } else if (variant === 'construir') {
      for (let count = 0; count < 3; count += 1) await page.click('[data-repeated-sum-term="4"]');
      await page.click('#adventure-repeated-sum-check');
    } else {
      await page.click('[data-repeated-sum-answer="8"]');
      assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), true);
      await page.click('[data-repeated-sum-answer="12"]');
    }
    assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
    await page.screenshot({ path: `/tmp/request-140-b04-${variant}.png`, fullPage: true });
    await page.click('#btn-adventure-next');
    assert.equal(await page.evaluate(() => window.__multiploApp.getSessionRecovery().state.activityIndex), 2);
  }
  assert.deepEqual(external, []);
});
