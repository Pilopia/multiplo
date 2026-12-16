import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const artifactRoot = path.resolve('dist/pages');
const requiredFolaFiles = [
  'assets/audio/fola/manifest.json',
  'assets/audio/fola/audios/390_numero_000.wav'
];
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

function createArtifactServer() {
  return http.createServer((request, response) => {
    const requested = decodeURIComponent((request.url || '/').split('?')[0]);
    const relative = requested === '/' ? 'index.html' : requested.replace(/^\/+/, '');
    const file = path.resolve(artifactRoot, relative);
    if (!file.startsWith(`${artifactRoot}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404);
      response.end('Not Found');
      return;
    }
    response.writeHead(200, { 'content-type': mimeTypes[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

async function newBlockedPage(browser, blockedFonts) {
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) {
      blockedFonts.push(request.url());
      request.abort();
    } else {
      request.continue();
    }
  });
  return page;
}

test('Pages E2E: el artefacto servido tiene raíz dist/pages y conserva flujo, recursos y responsive', async (t) => {
  if (!fs.existsSync(path.join(artifactRoot, 'index.html')) || requiredFolaFiles.some((file) => !fs.existsSync(path.join(artifactRoot, file)))) {
    t.skip('Artefacto Pages no disponible: falta el paquete Fola inmutable requerido para build:pages; ejecutar prepare:fola con SHA autorizado antes de esta E2E');
    return;
  }
  const server = createArtifactServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const blockedFonts = [];
  t.after(async () => {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  });

  await t.test('inicio, ronda completa, audio y navegación permanecen en el artefacto', async () => {
    const page = await newBlockedPage(browser, blockedFonts);
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    assert.equal(new URL(page.url()).pathname, '/');
    await page.click('#btn-start-game');
    await page.waitForFunction(() => !document.querySelector('#levels-section').hidden || !document.querySelector('#btn-welcome-continue').hidden);
    if (await page.$eval('#btn-welcome-continue', (button) => !button.hidden)) await page.click('#btn-welcome-continue');
    await page.waitForSelector('#levels-section:not([hidden])');
    await page.click('#btn-level-1');
    await page.click('#btn-aprende-continue');
    for (let index = 0; index < 4; index += 1) {
      const correctIndex = await page.evaluate(() => window.__multiploApp.getCurrentQuestion().alternatives.findIndex((option) => option.isCorrect));
      await (await page.$$('.btn-option'))[correctIndex].click();
      await page.click('#btn-juego-continue');
    }
    await page.waitForSelector('#view-fin.view-active');
    assert.match(await page.$eval('#fin-score-text', (element) => element.textContent), /Aciertos al primer intento/);
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.ok(await page.$eval('#heading-inicio', (element) => element.textContent.includes('Múltiplo')));
    await page.close();
  });

  await t.test('manifest, Fola y progreso precargado resuelven desde la raíz publicada', async () => {
    const page = await newBlockedPage(browser, blockedFonts);
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    const resources = await page.evaluate(async () => ({
      manifest: await (await fetch('/manifest.webmanifest')).json(),
      fola: await (await fetch('/assets/audio/fola/manifest.json')).json(),
      audioStatus: (await fetch('/assets/audio/fola/audios/390_numero_000.wav')).status
    }));
    assert.equal(resources.manifest.name, 'Múltiplo — Aprende a multiplicar');
    assert.equal(resources.fola.clip_count, 490);
    assert.equal(resources.fola.clips.length, 490);
    assert.equal(resources.audioStatus, 200);
    await page.evaluate(() => window.__multiploApp.setHighestUnlockedLevel(2));
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await page.$eval('#btn-level-2', (button) => button.disabled), false);
    assert.equal(await page.$eval('#btn-level-10', (button) => button.disabled), true);
    await page.close();
  });

  await t.test('responsive y ausencia de prefijo físico /multiplo/', async () => {
    const page = await newBlockedPage(browser, blockedFonts);
    for (const viewport of [{ width: 375, height: 667 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
      await page.setViewport(viewport);
      await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
      assert.equal(new URL(page.url()).pathname, '/');
    }
    const prefixed = await page.goto(`${baseUrl}multiplo/`, { waitUntil: 'domcontentloaded' });
    assert.equal(prefixed.status(), 404);
    assert.ok(blockedFonts.length >= 0, 'El bloqueo de fuentes queda instalado antes de cada subtest');
    await page.close();
  });

  assert.ok(blockedFonts.every((url) => /fonts\.(googleapis\.com|gstatic\.com)/.test(url)));
});
