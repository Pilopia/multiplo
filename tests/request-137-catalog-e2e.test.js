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
    const file = path.join(root, request.url === '/' ? 'index.html' : request.url.replace(/^\//, '').split('?')[0]);
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const type = path.extname(file) === '.js' ? 'application/javascript' : path.extname(file) === '.css' ? 'text/css' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

test('Request #137 E2E local: el recorrido infantil abre series y observa las tres plantillas sin red externa', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); const externalRequests = [];
  page.on('request', (request) => { if (!request.url().startsWith('http://127.0.0.1')) externalRequests.push(request.url()); });
  await page.goto(`http://127.0.0.1:${httpServer.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.click('#btn-start-game'); await page.waitForSelector('#levels-section:not([hidden])');
  await page.click('#btn-optional-practice'); await page.waitForSelector('#optional-practice-catalog');
  await page.click('[data-activity-family="series-conteo"].adventure-activity-start');
  await page.waitForSelector('#optional-practice-activity:not([hidden])');
  assert.match(await page.$eval('#optional-practice-prompt', (node) => node.textContent), /\d/);
  const templates = await page.evaluate(async () => {
    const catalog = await import('./js/activity-catalog.js');
    return ['series-conteo-template-1', 'series-conteo-template-2', 'series-conteo-template-3'].map((templateId) => {
      const activity = catalog.generateCatalogActivity({ family: 'series-conteo', templateId, grade: 'resolución con apoyo', seed: `e2e:${templateId}` });
      return { templateId, terms: activity.payload.terms, answer: activity.solution, direction: activity.payload.direction, gapIndex: activity.payload.gapIndex, hintAvailable: activity.hintAvailable };
    });
  });
  assert.equal(templates.length, 3);
  assert.equal(templates[0].terms.at(-1), null);
  assert.ok(templates[1].terms[templates[1].gapIndex] === null && templates[1].direction === 'descendente');
  assert.ok(templates[2].gapIndex > 0 && templates[2].gapIndex < templates[2].terms.length - 1);
  assert.ok(templates.every((item) => item.hintAvailable === true));
  assert.deepEqual(externalRequests.filter((url) => !url.includes('fonts.googleapis.com') && !url.includes('fonts.gstatic.com')), []);
  await page.close();
});
