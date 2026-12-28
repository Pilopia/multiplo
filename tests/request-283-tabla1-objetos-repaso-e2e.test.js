import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Commute } from './e2e-tabla1-helper.js';

const root = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav'
};

function startServer() {
  return http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(root, clean);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
}

async function tapVisible(page, selector, label) {
  const rect = await page.$eval(selector, (el) => {
    const r = el.getBoundingClientRect();
    return {
      left: r.left, top: r.top, right: r.right, bottom: r.bottom,
      width: r.width, height: r.height, disabled: Boolean(el.disabled),
      vw: window.innerWidth, vh: window.innerHeight, scrollY: window.scrollY
    };
  });
  assert.equal(rect.scrollY, 0, `${label}: scrollY debe ser 0 antes de tocar ${selector}`);
  assert.equal(rect.disabled, false, `${label}: ${selector} debe estar habilitado`);
  assert.ok(rect.left >= 0 && rect.top >= 0 && rect.right <= rect.vw + 1 && rect.bottom <= rect.vh + 1, `${label}: ${selector} fuera de 360x740`);
  await page.touchscreen.tap(rect.left + rect.width / 2, rect.top + rect.height / 2);
  assert.equal(await page.evaluate(() => window.scrollY), 0, `${label}: scrollY debe seguir en 0 tras tocar ${selector}`);
}

async function startNuevaAventura(page) {
  await page.waitForSelector('#btn-start-game:not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('#view-aventura.view-active');
}

async function completeActionAndQuestion(page, expectedFactor, { wrongFirst = false } = {}) {
  if (expectedFactor === 6 && (await page.$('.tabla1-commute-scene'))) {
    await completeTabla1Commute(page);
  } else {
    await page.waitForSelector(`.tabla1-action-scene[data-factor="${expectedFactor}"]`);
    for (let i = 0; i < expectedFactor; i += 1) {
      await tapVisible(page, '[data-action-add="1"]', `accion factor ${expectedFactor}`);
    }
    await page.waitForSelector(`.tabla1-action-scene[data-placed="${expectedFactor}"]`);
    await tapVisible(page, '#btn-adventure-next', `continuar accion ${expectedFactor}`);
  }

  await page.waitForSelector(`.tabla1-practice-scene[data-factor="${expectedFactor}"]`);
  await page.waitForFunction(
    (f) => window.__multiploApp.getAudioPlaybackLog().some((e) => e.family === 'multiplicacion' && e.factor === f),
    { timeout: 6000 },
    expectedFactor
  );
  const info = await page.evaluate(() => {
    const s = window.__multiploApp.getSessionRecovery();
    const act = s.plan.activities[s.state.activityIndex];
    return { product: act.payload.product, options: act.payload.options, op: document.querySelector('.tabla1-practice-scene .adventure-operation')?.textContent?.trim() };
  });
  assert.equal(info.op, `1 × ${expectedFactor}`);

  if (wrongFirst) {
    const wrong = info.options.find((o) => o !== info.product);
    await tapVisible(page, `.tabla1-practice-scene [data-answer="${wrong}"]`, `error 1x${expectedFactor}`);
    await page.waitForSelector('.tabla1-practice-scene .adventure-feedback.feedback-retry');
  }

  await tapVisible(page, `.tabla1-practice-scene [data-answer="${info.product}"]`, `acierto 1x${expectedFactor}`);
  await page.waitForSelector('.tabla1-practice-scene .adventure-feedback.feedback-success');
  await tapVisible(page, '#btn-adventure-next', `continuar 1x${expectedFactor}`);
}

test('Tabla del 1 #283 E2E móvil 360x740: aprendizaje 1..10 (acción->pregunta, #272 en 6), repaso completo y audio coherente 1×7..1×10', async (t) => {
  const srv = startServer();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => {
    await browser.close();
    await new Promise((r) => srv.close(r));
  });

  const page = await browser.newPage();
  const external = [];
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    if (req.url().startsWith(base) || req.url().startsWith('data:')) req.continue();
    else if (/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(req.url())) req.abort();
    else { external.push(req.url()); req.abort(); }
  });

  await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });

  // Sonido activo para registrar los clips reales reproducidos
  await startNuevaAventura(page);

  // Ronda 1: factores 1..4 en orden (acción -> pregunta), con error y corrección en factor 2
  await completeActionAndQuestion(page, 1);
  await completeActionAndQuestion(page, 2, { wrongFirst: true });

  // Salir después de colocar las 3 manzanas del factor 3 (antes de responder 1×3) y verificar reanudación exacta en pregunta 1×3
  await page.waitForSelector('.tabla1-action-scene[data-factor="3"]');
  for (let i = 0; i < 3; i += 1) {
    await tapVisible(page, '[data-action-add="1"]', 'accion factor 3 antes de salir');
  }
  await page.click('#btn-adventure-exit');
  await page.waitForSelector('#view-inicio.view-active');
  await page.reload({ waitUntil: 'networkidle0' });
  await startNuevaAventura(page);
  await page.waitForSelector('.tabla1-action-scene[data-factor="3"][data-placed="3"]');
  await tapVisible(page, '#btn-adventure-next', 'continuar accion 3 recuperada');
  await page.waitForSelector('.tabla1-practice-scene[data-factor="3"]');
  const info3 = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex].payload);
  await tapVisible(page, `.tabla1-practice-scene [data-answer="${info3.product}"]`, 'reanudar 1x3');
  await tapVisible(page, '#btn-adventure-next', 'continuar 1x3');

  // Completar factor 4 y terminar Ronda 1 -> Fin
  await completeActionAndQuestion(page, 4);
  await page.waitForSelector('#view-fin.view-active');
  await page.click('#btn-fin-home');
  await page.waitForSelector('#view-inicio.view-active');

  // Ronda 2: factores 5, 6 (#272 integrado), 7
  await startNuevaAventura(page);
  await completeActionAndQuestion(page, 5);
  await completeActionAndQuestion(page, 6);
  await completeActionAndQuestion(page, 7);
  // Avanzar factor 8 si está en la ronda 2
  if (await page.$('#view-aventura.view-active .tabla1-action-scene[data-factor="8"]')) {
    await completeActionAndQuestion(page, 8);
  }
  await page.waitForSelector('#view-fin.view-active');
  await page.click('#btn-fin-home');
  await page.waitForSelector('#view-inicio.view-active');

  // Ronda 3: factores 9, 10 -> pasa a stage === 'review'
  await startNuevaAventura(page);
  while (await page.$('#view-aventura.view-active')) {
    const cur = await page.evaluate(() => {
      const s = window.__multiploApp.getSessionRecovery();
      const act = s?.plan?.activities?.[s?.state?.activityIndex];
      return { family: act?.family, factor: act?.payload?.factor ?? act?.payload?.b, stage: act?.payload?.tabla1Stage };
    });
    if (cur.family === 'tabla-1-object-action') {
      await completeActionAndQuestion(page, cur.factor);
    } else if (cur.family === 'multiplicacion') {
      const p = await page.evaluate(() => window.__multiploApp.getSessionRecovery().plan.activities[window.__multiploApp.getSessionRecovery().state.activityIndex].payload.product);
      await tapVisible(page, `.tabla1-practice-scene [data-answer="${p}"]`, `review 1x${cur.factor}`);
      await tapVisible(page, '#btn-adventure-next', `continuar review 1x${cur.factor}`);
    } else break;
  }
  await page.waitForSelector('#view-fin.view-active');

  const afterLearning = await page.evaluate(() => ({
    cov: window.__multiploApp.getTabla1Coverage(),
    audioLog: window.__multiploApp.getAudioPlaybackLog()
  }));
  assert.equal(afterLearning.cov.stage, 'review');
  assert.deepEqual(afterLearning.cov.learnedFactors, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

  // Verificar que los clips reproducidos para 1×7..1×10 son pregunta_01x07..pregunta_01x10 y NUNCA adv_multiply_match_instruction
  for (const f of [7, 8, 9, 10]) {
    const entry = afterLearning.audioLog.find((item) => item.family === 'multiplicacion' && item.factor === f);
    assert.ok(entry, `Debe registrar audio para 1×${f}`);
    assert.equal(entry.audioId, `pregunta_01x${String(f).padStart(2, '0')}`);
    assert.notEqual(entry.audioId, 'adv_multiply_match_instruction');
  }

  assert.deepEqual(external, []);
});
