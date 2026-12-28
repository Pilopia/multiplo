import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry, advanceUntilProductActivity } from './e2e-tabla1-helper.js';

const root = process.cwd();
const stagingUrl = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
const screenshotDir = fs.mkdtempSync(path.join(os.tmpdir(), `req159-f01-e2e-${process.pid}-`));

function server() {
  return http.createServer((request, response) => {
    const file = path.resolve(root, decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const ext = path.extname(file);
    response.writeHead(200, { 'content-type': ext === '.js' ? 'application/javascript' : ext === '.css' ? 'text/css' : ext === '.svg' ? 'image/svg+xml' : 'text/html' });
    fs.createReadStream(file).pipe(response);
  });
}

const LOCALE_EXPECTATIONS = {
  'es-419': {
    htmlLang: 'es',
    startAction: 'Nueva aventura',
    phase: 'Calentamiento',
    exit: 'Volver después',
    next: 'Continuar',
    prompt: /Elige la respuesta|Resuelve \d+ × \d+\.|Encuentra la operación que representa \d+\./,
    retry: /Aún no\./,
    hintOffer: /Podemos mirar una pista/,
    hintButton: 'Ver pista',
    hintText: /Piensa en grupos iguales/,
    interrupted: /Tu partida quedó lista para volver luego, sin castigo\./
  },
  'pt-BR': {
    htmlLang: 'pt-BR',
    startAction: 'Nova aventura',
    phase: 'Aquecimento',
    exit: 'Voltar depois',
    next: 'Continuar',
    prompt: /Escolha a resposta|Resolva \d+ × \d+\.|Encontre a operação que representa \d+\./,
    retry: /Ainda não\./,
    hintOffer: /Podemos olhar uma dica/,
    hintButton: 'Ver dica',
    hintText: /Pense em grupos iguais/,
    interrupted: /Sua partida ficou pronta para voltar depois, sem punição\./
  },
  'en-US': {
    htmlLang: 'en-US',
    startAction: 'New adventure',
    phase: 'Warm-up',
    exit: 'Come back later',
    next: 'Continue',
    prompt: /Choose the answer|Solve \d+ × \d+\.|Find the operation that represents \d+\./,
    retry: /Not yet\./,
    hintOffer: /We can look at a hint/,
    hintButton: 'See a hint',
    hintText: /Think of equal groups/,
    interrupted: /Your game is saved so you can come back later, with no penalty\./
  }
};

test('Request #159 F01 E2E: recorrido infantil de Aventura con ayuda y reintento en es-419, pt-BR y en-US', async (t) => {
  const local = stagingUrl ? null : server();
  if (local) await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl || `http://127.0.0.1:${local.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort();
    else { external.push(request.url()); request.abort(); }
  });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new Error('audio-fallback')); });
  t.after(async () => { await browser.close(); if (local) await new Promise((resolve) => local.close(resolve)); });

  for (const [locale, expected] of Object.entries(LOCALE_EXPECTATIONS)) {
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#language-selector-header select');
    await page.select('#language-selector-header select', locale);

    await page.waitForSelector('#btn-start-game:not([disabled])');
    await page.click('#btn-start-game');
    await page.waitForSelector('#btn-welcome-continue:not([hidden])');
    await page.click('#btn-welcome-continue');
    await page.waitForSelector('#view-aventura.view-active');
    const promptText = await page.$eval('#adventure-activity .tabla1-title, #adventure-activity .adventure-prompt', (node) => node.textContent);
    assert.match(promptText, /Pon 1 manzana en el plato|Coloque 1 maçã no prato|Put 1 apple on the plate|Pon una en cada canasta|Coloque uma em cada cesta|Put one in each basket/);
    await completeTabla1Entry(page);
    await advanceUntilProductActivity(page);

    const initialUi = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      phase: document.getElementById('adventure-phase-label')?.textContent,
      exit: document.getElementById('btn-adventure-exit')?.textContent,
      next: document.getElementById('btn-adventure-next')?.textContent,
      prompt: document.querySelector('#adventure-activity .adventure-prompt')?.textContent
    }));
    assert.equal(initialUi.lang, expected.htmlLang);
    assert.equal(initialUi.exit, expected.exit);
    assert.equal(initialUi.next, expected.next);
    assert.match(initialUi.prompt, expected.prompt);

    const wrong = await page.evaluate(() => {
      const s = window.__multiploApp.getSessionRecovery();
      const act = s.plan.activities[s.state.activityIndex];
      const opt = act.payload.options.find((o) => (typeof o === 'object' ? !o.valid : o !== act.payload.product));
      return typeof opt === 'object' ? opt.id : String(opt);
    });
    assert.ok(wrong);
    await page.click(`[data-answer="${wrong}"]`);
    assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), expected.retry);

    await page.click(`[data-answer="${wrong}"]`);
    await page.waitForSelector('#btn-adventure-c02-hint');
    assert.match(await page.$eval('.c02-support-offer', (node) => node.textContent), expected.hintOffer);
    assert.equal(await page.$eval('#btn-adventure-c02-hint', (node) => node.textContent), expected.hintButton);

    await page.click('#btn-adventure-c02-hint');
    assert.match(await page.$eval('.c02-hint', (node) => node.textContent), expected.hintText);
    await page.screenshot({ path: path.join(screenshotDir, `adventure-${locale}.png`), fullPage: true });

    await page.click('#btn-adventure-exit');
    await page.waitForSelector('#view-inicio.view-active');
    assert.equal(await page.$eval('#btn-adventure-start', (node) => node.textContent.trim()), expected.startAction);

    await page.waitForSelector('#btn-adventure-start:not([disabled])');
    await page.click('#btn-adventure-start');
    await page.waitForSelector('#btn-welcome-continue:not([hidden])');
    await page.click('#btn-welcome-continue');
    await page.waitForSelector('#view-aventura.view-active');
    await page.evaluate(() => window.__multiploApp.navigateTo('inicio'));
    await page.waitForSelector('#view-inicio.view-active');
    assert.match(await page.$eval('#storage-status-banner', (node) => node.textContent), expected.interrupted);
  }

  assert.deepEqual(external, []);
});

test('Request #159 F01 E2E: cambio de idioma en caliente dentro de Aventura conserva ciclo, posición e intentos', async (t) => {
  const local = stagingUrl ? null : server();
  if (local) await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve));
  const base = stagingUrl || `http://127.0.0.1:${local.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  const external = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(request.url())) request.abort();
    else { external.push(request.url()); request.abort(); }
  });
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new Error('audio-fallback')); });
  t.after(async () => { await browser.close(); if (local) await new Promise((resolve) => local.close(resolve)); });

  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-start-game:not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('#view-aventura.view-active');
  await completeTabla1Entry(page);
  await advanceUntilProductActivity(page);

  const wrong = await page.evaluate(() => {
    const s = window.__multiploApp.getSessionRecovery();
    const act = s.plan.activities[s.state.activityIndex];
    const opt = act.payload.options.find((o) => (typeof o === 'object' ? !o.valid : o !== act.payload.product));
    return typeof opt === 'object' ? opt.id : String(opt);
  });
  await page.click(`[data-answer="${wrong}"]`);
  await page.click(`[data-answer="${wrong}"]`);
  await page.waitForSelector('#btn-adventure-c02-hint');

  const beforeSwitch = await page.evaluate(() => {
    const session = window.__multiploApp.getSessionRecovery();
    return {
      cycleId: session.plan.cycleId,
      activityIndex: session.state.activityIndex,
      phase: session.state.phase,
      evidenceLength: session.state.evidence.length,
      consecutiveErrors: session.state.c02Support.consecutiveErrors
    };
  });

  await page.select('#language-selector-header select', 'pt-BR');
  const afterPt = await page.evaluate(() => {
    const session = window.__multiploApp.getSessionRecovery();
    return {
      lang: document.documentElement.lang,
      cycleId: session.plan.cycleId,
      activityIndex: session.state.activityIndex,
      phase: session.state.phase,
      evidenceLength: session.state.evidence.length,
      consecutiveErrors: session.state.c02Support.consecutiveErrors,
      phaseText: document.getElementById('adventure-phase-label')?.textContent,
      exitText: document.getElementById('btn-adventure-exit')?.textContent,
      hintBtnText: document.getElementById('btn-adventure-c02-hint')?.textContent,
      feedbackText: document.querySelector('.adventure-feedback')?.textContent
    };
  });
  assert.equal(afterPt.lang, 'pt-BR');
  assert.equal(afterPt.cycleId, beforeSwitch.cycleId);
  assert.equal(afterPt.activityIndex, beforeSwitch.activityIndex);
  assert.equal(afterPt.phase, beforeSwitch.phase);
  assert.equal(afterPt.evidenceLength, beforeSwitch.evidenceLength);
  assert.equal(afterPt.consecutiveErrors, beforeSwitch.consecutiveErrors);
  assert.equal(afterPt.phaseText, 'Treinamento');
  assert.equal(afterPt.exitText, 'Voltar depois');
  assert.equal(afterPt.hintBtnText, 'Ver dica');
  assert.match(afterPt.feedbackText, /Ainda não\./);

  await page.select('#language-selector-header select', 'en-US');
  const afterEn = await page.evaluate(() => {
    const session = window.__multiploApp.getSessionRecovery();
    return {
      lang: document.documentElement.lang,
      cycleId: session.plan.cycleId,
      activityIndex: session.state.activityIndex,
      phase: session.state.phase,
      evidenceLength: session.state.evidence.length,
      consecutiveErrors: session.state.c02Support.consecutiveErrors,
      phaseText: document.getElementById('adventure-phase-label')?.textContent,
      exitText: document.getElementById('btn-adventure-exit')?.textContent,
      hintBtnText: document.getElementById('btn-adventure-c02-hint')?.textContent,
      feedbackText: document.querySelector('.adventure-feedback')?.textContent
    };
  });
  assert.equal(afterEn.lang, 'en-US');
  assert.equal(afterEn.cycleId, beforeSwitch.cycleId);
  assert.equal(afterEn.activityIndex, beforeSwitch.activityIndex);
  assert.equal(afterEn.phase, beforeSwitch.phase);
  assert.equal(afterEn.evidenceLength, beforeSwitch.evidenceLength);
  assert.equal(afterEn.consecutiveErrors, beforeSwitch.consecutiveErrors);
  assert.equal(afterEn.phaseText, 'Practice');
  assert.equal(afterEn.exitText, 'Come back later');
  assert.equal(afterEn.hintBtnText, 'See a hint');
  assert.match(afterEn.feedbackText, /Not yet\./);

  const right = await page.evaluate(() => {
    const s = window.__multiploApp.getSessionRecovery();
    const act = s.plan.activities[s.state.activityIndex];
    const opt = act.payload.options.find((o) => (typeof o === 'object' ? o.valid : o === act.payload.product));
    return typeof opt === 'object' ? opt.id : String(opt);
  });
  await page.click(`[data-answer="${right}"]`);
  assert.match(await page.$eval('.adventure-feedback', (node) => node.textContent), /Correct! The answer is|Great job!/);
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.textContent), 'Continue');
  assert.equal(await page.$eval('#btn-adventure-next', (node) => node.disabled), false);
  await page.screenshot({ path: path.join(screenshotDir, 'adventure-live-switch.png'), fullPage: true });

  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
  assert.deepEqual(external, []);
});
