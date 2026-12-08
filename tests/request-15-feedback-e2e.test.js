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
    const requested = request.url === '/' ? '/index.html' : request.url.split('?')[0];
    const file = path.join(root, requested.replace(/^\//, ''));
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404); response.end(); return; }
    const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

test('Request #15 E2E local: primer error, Otra forma, retorno y scoring aislado', async (t) => {
  const staticServer = server();
  await new Promise((resolve) => staticServer.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => staticServer.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${staticServer.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    window.__multiploApp.startNewRound(1, { bValues: [4, 1, 2, 3], modalities: [4, 2, 3, 5], randomFn: () => 0 });
    window.__multiploApp.navigateTo('aprende', { speak: false });
  });
  await page.click('#btn-aprende-continue');
  const wrongIndex = await page.evaluate(() => window.__multiploApp.getCurrentQuestion().alternatives.findIndex((item) => !item.isCorrect));
  await page.click(`.btn-option:nth-child(${wrongIndex + 1})`);
  const first = await page.evaluate(() => ({
    feedback: document.querySelector('#juego-feedback-box').textContent,
    firstAttempt: window.__multiploApp.getCurrentQuestion().firstAttemptCorrect,
    optionCount: document.querySelectorAll('.btn-option').length,
    supportVisible: !document.querySelector('#juego-support-panel').hidden
  }));
  assert.equal(first.firstAttempt, false);
  assert.equal(first.optionCount, 3);
  assert.match(first.feedback, /grupos|calma/i);
  assert.equal(first.supportVisible, false);

  await page.click(`.btn-option:nth-child(${wrongIndex + 1})`);
  const laterError = await page.$eval('#juego-feedback-box', (node) => ({
    text: node.textContent,
    groupsHidden: document.querySelector('#juego-groups-container').hidden
  }));
  assert.match(laterError.text, /intentarlo otra vez con calma/i);
  assert.doesNotMatch(laterError.text, /La opción elegida se puede organizar así/i);
  assert.equal(laterError.groupsHidden, true, 'el segundo error no reutiliza la comparación anterior');
  await page.waitForSelector('#btn-juego-other-form:not([hidden])');
  await page.click('#btn-juego-other-form');
  await page.waitForSelector('#juego-support-panel:not([hidden])');
  const support = await page.$eval('#juego-support-panel', (node) => ({
    text: node.textContent,
    visualStrategies: [...node.querySelectorAll('[class*="feedback-visual-"]')].map((item) => item.className),
    exerciseOptions: node.querySelectorAll('.support-exercise-option').length
  }));
  assert.match(support.text, /Otra forma|práctica/i);
  assert.ok(support.visualStrategies.some((name) => /sum|count|array/.test(name)), 'Otra forma usa la representación solicitada');
  assert.ok(support.visualStrategies.some((name) => /commutative/.test(name)), 'la alternativa conmutativa queda rotulada y visible');
  assert.equal(support.exerciseOptions, 3, 'el refuerzo tiene opciones resolubles propias');
  const firstSupport = await page.evaluate(() => ({
    strategy: window.__multiploApp.getCurrentQuestion().support.reinforcement.strategy,
    exerciseId: window.__multiploApp.getCurrentQuestion().support.reinforcement.exerciseId
  }));
  await page.click('#btn-juego-other-form');
  const secondSupport = await page.evaluate(() => ({
    strategy: window.__multiploApp.getCurrentQuestion().support.reinforcement.strategy,
    exerciseId: window.__multiploApp.getCurrentQuestion().support.reinforcement.exerciseId,
    visualStrategies: [...document.querySelectorAll('#juego-support-panel [class*="feedback-visual-"]')].map((item) => item.className)
  }));
  assert.notEqual(secondSupport.strategy, firstSupport.strategy, 'Otra forma cambia la estrategia');
  assert.equal(secondSupport.exerciseId, firstSupport.exerciseId, 'el ejercicio de refuerzo se reutiliza');
  assert.ok(secondSupport.visualStrategies.some((name) => /count|array/.test(name)), 'la segunda explicación usa otra representación');
  const wrongSupportIndex = await page.evaluate(() => {
    const exercise = window.__multiploApp.getCurrentQuestion().support.reinforcement.exercise;
    return exercise.alternatives.findIndex((item) => !item.isCorrect);
  });
  await page.evaluate((index) => document.querySelectorAll('#juego-support-panel .support-exercise-option')[index].click(), wrongSupportIndex);
  const afterWrongSupport = await page.$eval('#juego-support-panel', (node) => ({
    prompt: node.querySelector('.support-exercise p').textContent,
    disabled: [...node.querySelectorAll('.support-exercise-option')].map((button) => button.disabled)
  }));
  assert.match(afterWrongSupport.prompt, /prueba otra opción/i);
  assert.deepEqual(afterWrongSupport.disabled, [false, false, false], 'un fallo de refuerzo permite reintentar');
  const correctSupportIndex = await page.evaluate(() => {
    const exercise = window.__multiploApp.getCurrentQuestion().support.reinforcement.exercise;
    return exercise.alternatives.findIndex((item) => item.isCorrect);
  });
  await page.evaluate((index) => document.querySelectorAll('#juego-support-panel .support-exercise-option')[index].click(), correctSupportIndex);
  assert.deepEqual(await page.$$eval('#juego-support-panel .support-exercise-option', (buttons) => buttons.map((button) => button.disabled)), [true, true, true], 'un acierto cierra el refuerzo');
  await page.evaluate(() => {
    window.__multiploApp.guide.audioFactory = () => ({ play: () => Promise.reject(new Error('audio bloqueado')), pause() {} });
    window.__multiploApp.guide.notifyUserGesture();
    window.__multiploApp.guide.speakInstruction('Texto de respaldo', { event: 'refuerzoRonda' });
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('storage bloqueado'); } });
  });
  assert.equal(await page.$eval('#juego-support-panel', (node) => node.hidden), false, 'el fallback de audio no oculta el apoyo');
  assert.match(await page.$eval('#juego-support-panel', (node) => node.textContent), /Texto|prueba|Otra forma/i);
  assert.equal(await page.$eval('#juego-feedback-box', (node) => node.hidden), false, 'el storage bloqueado no bloquea la retroalimentación');
  await page.click('#btn-feedback-return');
  const returned = await page.evaluate(() => ({
    attempts: window.__multiploApp.getCurrentQuestion().attemptsCount,
    firstAttempt: window.__multiploApp.getCurrentQuestion().firstAttemptCorrect,
    panelHidden: document.querySelector('#juego-support-panel').hidden
  }));
  assert.equal(returned.attempts, 2);
  assert.equal(returned.firstAttempt, false);
  assert.equal(returned.panelHidden, true);
  await page.close();
});

test('Request #15 E2E local: Otra forma permanece visible sin ejercicio equivalente', async (t) => {
  const staticServer = server();
  await new Promise((resolve) => staticServer.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => staticServer.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${staticServer.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    window.__multiploApp.startNewRound(1, { bValues: [1, 2, 3, 4], modalities: [4, 2, 3, 5], randomFn: () => 0 });
    window.__multiploApp.navigateTo('aprende', { speak: false });
  });
  await page.click('#btn-aprende-continue');
  const wrongIndex = await page.evaluate(() => window.__multiploApp.getCurrentQuestion().alternatives.findIndex((item) => !item.isCorrect));
  await page.click(`.btn-option:nth-child(${wrongIndex + 1})`);
  await page.click(`.btn-option:nth-child(${wrongIndex + 1})`);
  await page.waitForSelector('#btn-juego-other-form:not([hidden])');
  await page.click('#btn-juego-other-form');

  const support = await page.$eval('#juego-support-panel', (node) => ({
    hidden: node.hidden,
    title: node.querySelector('h3')?.textContent,
    visualCount: node.querySelectorAll('[class*="feedback-visual-"]').length,
    exerciseOptions: node.querySelectorAll('.support-exercise-option').length
  }));
  const question = await page.evaluate(() => {
    const current = window.__multiploApp.getCurrentQuestion();
    return { a: current.a, b: current.b, exercise: current.support.reinforcement.exercise };
  });
  assert.deepEqual({ a: question.a, b: question.b }, { a: 1, b: 1 });
  assert.equal(support.hidden, false);
  assert.equal(support.title, 'Otra forma');
  assert.ok(support.visualCount > 0, 'el panel conserva la representación alternativa');
  assert.equal(support.exerciseOptions, 0, 'omite el refuerzo cuando no existe un par equivalente');
});
