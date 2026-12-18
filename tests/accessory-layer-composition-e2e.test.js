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
    const type = ext === '.js' ? 'application/javascript' : ext === '.css' ? 'text/css' : ext === '.svg' ? 'image/svg+xml' : 'text/html';
    response.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(response);
  });
}

test('Request #73/#74 E2E local: cinco capas, vestuario opcional y responsive sin red', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const external = []; const errors = [];
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setRequestInterception(true);
  page.on('request', (request) => request.url().startsWith(base) ? request.continue() : (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url()) ? request.abort() : (external.push(request.url()), request.abort())));
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__multiploApp?.processRewardEvent);
  await page.evaluate(() => {
    const events = [
      { id: 'e2e-first', type: 'cycle.completed', confirmed: true, cycleId: 'e2e-first', varied: true, representations: ['groups', 'sum', 'array'] },
      { id: 'e2e-reinforce', type: 'reinforcement.after-difficulty', confirmed: true, cycleId: 'e2e-first' },
      { id: 'e2e-pattern-a', type: 'pattern.cycle.completed', confirmed: true, cycleId: 'e2e-pattern-a' },
      { id: 'e2e-pattern-b', type: 'pattern.cycle.completed', confirmed: true, cycleId: 'e2e-pattern-b' },
      ...Array.from({ length: 4 }, (_, index) => ({ id: `e2e-varied-${index}`, type: 'cycle.completed', confirmed: true, cycleId: `e2e-varied-${index}`, varied: true }))
    ];
    events.forEach((event) => window.__multiploApp.processRewardEvent(event));
  });
  const result = await page.evaluate(() => ({
    layers: [...document.querySelectorAll('[data-accessory-layer]')].map((node) => node.dataset.accessoryLayer),
    layerLabels: [...document.querySelectorAll('[data-accessory-layer]')].map((node) => ({ alt: node.alt, status: node.dataset.accessoryStatus })),
    alt: document.querySelector('#mascot-img-inicio')?.alt,
    wardrobe: [...document.querySelectorAll('[id*=wardrobe], [id*=vestuario], [id*=tienda]')].length,
    state: window.__multiploApp.getAccessoryState()
  }));
  assert.deepEqual([...new Set(result.layers)].sort(), ['accessory.cape', 'accessory.glasses', 'accessory.hat', 'accessory.shoes', 'accessory.suit']);
  assert.match(result.alt, /Mascota estrella Múltiplo/);
  assert.ok(result.layerLabels.every(({ alt, status }) => alt && status === 'equipped'));
  assert.ok(result.wardrobe >= 1, 'la entrada opcional de vestuario debe existir tras #74');
  assert.deepEqual(result.state.selectedAccessoryIds.sort(), [...new Set(result.layers)].sort());

  const alignment = await page.evaluate(() => {
    const mascot = document.querySelector('#mascot-img-inicio');
    const glasses = mascot?.parentElement?.querySelector('[data-accessory-layer="accessory.glasses"]');
    const mascotBox = mascot?.getBoundingClientRect();
    const glassesBox = glasses?.getBoundingClientRect();
    if (!mascotBox || !glassesBox) return null;
    const sameCanvas = ['x', 'y', 'width', 'height'].every((key) => Math.abs(mascotBox[key] - glassesBox[key]) < 0.5);
    const canvasPoint = (x, y) => ({ x: glassesBox.left + (x / 256) * glassesBox.width, y: glassesBox.top + (y / 256) * glassesBox.height });
    const eyes = [canvasPoint(102, 120), canvasPoint(155, 120)];
    const lenses = [
      { left: glassesBox.left + (77 / 256) * glassesBox.width, right: glassesBox.left + (124 / 256) * glassesBox.width },
      { left: glassesBox.left + (132 / 256) * glassesBox.width, right: glassesBox.left + (179 / 256) * glassesBox.width }
    ];
    return { sameCanvas, eyesCovered: eyes.every((eye, index) => eye.x >= lenses[index].left && eye.x <= lenses[index].right), style: { left: glasses.style.left, top: glasses.style.top, width: glasses.style.width, height: glasses.style.height } };
  });
  assert.ok(alignment?.sameCanvas, JSON.stringify(alignment));
  assert.ok(alignment?.eyesCovered, JSON.stringify(alignment));
  assert.deepEqual(alignment?.style, { left: '0%', top: '0%', width: '100%', height: '100%' });

  const missingResource = await (async () => {
    const missingPage = await browser.newPage();
    await missingPage.setRequestInterception(true);
    missingPage.on('request', (request) => {
      if (request.url() === `${base}assets/accessories/glasses.svg`) request.abort();
      else if (request.url().startsWith(base)) request.continue();
      else request.abort();
    });
    await missingPage.goto(base, { waitUntil: 'domcontentloaded' });
    await missingPage.evaluate(() => localStorage.clear());
    await missingPage.reload({ waitUntil: 'domcontentloaded' });
    await missingPage.evaluate(() => window.__multiploApp.processRewardEvent({ id: 'missing-resource-cycle', type: 'cycle.completed', confirmed: true, cycleId: 'missing-resource-cycle', varied: true, representations: ['groups'] }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    const observed = await missingPage.evaluate(() => ({
      layers: [...document.querySelectorAll('[data-accessory-layer]')].map((node) => node.dataset.accessoryLayer),
      mascot: Boolean(document.querySelector('#mascot-img-inicio'))
    }));
    await missingPage.close();
    return observed;
  })();
  assert.equal(missingResource.mascot, true);
  assert.equal(missingResource.layers.includes('accessory.glasses'), false);
  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    assert.ok(await page.$eval('#mascot-img-inicio', (image) => image.getBoundingClientRect().width > 0));
  }
  const rejected = await page.evaluate(() => {
    const before = window.__multiploApp.getAccessoryState();
    const result = window.__multiploApp.equipAccessory('accessory.unknown');
    return { reason: result.reason, before, after: window.__multiploApp.getAccessoryState() };
  });
  assert.equal(rejected.reason, 'unknown-accessory');
  assert.deepEqual(rejected.after, rejected.before);
  const profileIsolation = await page.evaluate(() => {
    const profileA = '11111111-1111-4111-8111-111111111111';
    const profileB = '22222222-2222-4222-8222-222222222222';
    window.__multiploApp.authSession.selectProfile(profileA);
    window.__multiploApp.processRewardEvent({ id: 'profile-a-cycle', type: 'cycle.completed', confirmed: true, cycleId: 'profile-a-cycle', varied: true, representations: ['groups'] });
    const layersForInicio = () => [...document.querySelectorAll('#mascot-img-inicio ~ [data-accessory-layer]')].map((node) => node.dataset.accessoryLayer);
    const profileALayers = layersForInicio();
    window.__multiploApp.authSession.selectProfile(profileB);
    return {
      profileALayers,
      profileBState: window.__multiploApp.getAccessoryState(),
      profileBLayers: layersForInicio()
    };
  });
  assert.deepEqual(profileIsolation.profileALayers, ['accessory.glasses']);
  assert.deepEqual(profileIsolation.profileBState.selectedAccessoryIds, []);
  assert.deepEqual(profileIsolation.profileBLayers, []);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
});

test('Request #74 E2E local: vestuario opcional equipa/quita y persiste tras recarga', async (t) => {
  const httpServer = server(); await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${httpServer.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const external = []; const errors = [];
  t.after(async () => { await browser.close(); await new Promise((resolve) => httpServer.close(resolve)); });
  const page = await browser.newPage(); page.on('pageerror', (error) => errors.push(error.message));
  await page.setRequestInterception(true);
  page.on('request', (request) => request.url().startsWith(base) ? request.continue() : (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url()) ? request.abort() : (external.push(request.url()), request.abort())));
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__multiploApp?.processRewardEvent);
  await page.evaluate(() => window.__multiploApp.processRewardEvent({ id: 'wardrobe-e2e', type: 'cycle.completed', confirmed: true, cycleId: 'wardrobe-e2e' }));
  await page.waitForSelector('#btn-start-game:not([disabled])'); await page.click('#btn-start-game'); await page.waitForSelector('#btn-welcome-continue:not([hidden])'); await page.click('#btn-welcome-continue'); await page.waitForSelector('#view-aventura.view-active');
  await page.evaluate(() => window.__multiploApp.navigateTo('inicio')); await page.evaluate(() => document.getElementById('btn-open-wardrobe')?.click()); await page.waitForSelector('#wardrobe-surface:not([hidden])');
  assert.equal(await page.$$eval('#wardrobe-surface [data-accessory-id]', (nodes) => nodes.length), 1);
  await page.evaluate(() => window.__multiploApp.unequipAccessory('accessory.glasses'));
  await page.evaluate(() => document.getElementById('btn-open-wardrobe')?.click());
  await page.evaluate(() => document.querySelector('[data-accessory-id="accessory.glasses"]')?.click());
  assert.deepEqual(await page.evaluate(() => window.__multiploApp.getAccessoryState().selectedAccessoryIds), ['accessory.glasses']);
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.__multiploApp?.getAccessoryState);
  assert.deepEqual(await page.evaluate(() => window.__multiploApp.getAccessoryState().selectedAccessoryIds), ['accessory.glasses']);
  assert.deepEqual(errors, []); assert.deepEqual(external, []);
});
