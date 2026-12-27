import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry } from './e2e-tabla1-helper.js';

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

async function tapVisibleControl(page, selector, label) {
  const rect = await page.$eval(selector, (el) => {
    const r = el.getBoundingClientRect();
    return {
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      width: r.width,
      height: r.height,
      disabled: Boolean(el.disabled),
      vw: window.innerWidth,
      vh: window.innerHeight,
      scrollY: window.scrollY
    };
  });
  assert.equal(rect.scrollY, 0, `${label}: scrollY debe ser 0 antes de tocar ${selector}`);
  assert.equal(rect.disabled, false, `${label}: ${selector} debe estar habilitado`);
  assert.ok(rect.width > 0 && rect.height > 0, `${label}: ${selector} debe ser visible`);
  assert.ok(
    rect.left >= 0 && rect.top >= 0 && rect.right <= rect.vw + 1 && rect.bottom <= rect.vh + 1,
    `${label}: ${selector} fuera del viewport (${JSON.stringify(rect)})`
  );
  await page.touchscreen.tap(rect.left + rect.width / 2, rect.top + rect.height / 2);
  const afterScrollY = await page.evaluate(() => window.scrollY);
  assert.equal(afterScrollY, 0, `${label}: scrollY debe seguir en 0 tras tocar ${selector}`);
}

async function assertFitsViewportAndNoFola(page, label) {
  const check = await page.evaluate(() => {
    const rootEl = document.documentElement;
    const hScroll = rootEl.scrollWidth > window.innerWidth + 1;
    const practiceScene = document.querySelector('.tabla1-practice-scene');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const fitsRect = (el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.left >= 0 && r.top >= 0 && r.right <= vw + 1 && r.bottom <= vh + 1;
    };
    let controlsFit = true;
    let promptRepeatsOp = false;
    if (practiceScene) {
      const promptEl = practiceScene.querySelector('.adventure-prompt');
      const opEl = practiceScene.querySelector('.adventure-operation');
      const optionEls = [...practiceScene.querySelectorAll('.btn-option')];
      const nextBtn = document.getElementById('btn-adventure-next');
      controlsFit = fitsRect(promptEl)
        && fitsRect(opEl)
        && optionEls.length === 3
        && optionEls.every(fitsRect)
        && fitsRect(nextBtn);
      const opText = opEl?.textContent?.trim() || '';
      promptRepeatsOp = Boolean(opText && promptEl?.textContent?.includes(opText));
    }
    const activeView = document.querySelector('#view-aventura');
    const text = activeView ? activeView.innerText : '';
    const imgs = Array.from(document.querySelectorAll('#adventure-activity img'));
    const badAlt = imgs.some((img) => /fola/i.test(img.getAttribute('alt') || '') || /fola/i.test(img.getAttribute('aria-label') || ''));
    const badText = /\bfola\b/i.test(text);
    const hasDropdown = Boolean(document.querySelector('#adventure-activity select'));
    return {
      hScroll,
      scrollY: window.scrollY,
      controlsFit,
      promptRepeatsOp,
      scrollWidth: rootEl.scrollWidth,
      innerWidth: vw,
      badAlt,
      badText,
      hasDropdown
    };
  });
  assert.equal(check.hScroll, false, `${label}: scroll horizontal inesperado (${check.scrollWidth} > ${check.innerWidth})`);
  assert.equal(check.scrollY, 0, `${label}: scrollY debe permanecer en 0`);
  assert.equal(check.controlsFit, true, `${label}: consigna, operación, opciones y Continuar deben caber completos en 360×740`);
  assert.equal(check.promptRepeatsOp, false, `${label}: la consigna no debe repetir 1 × b`);
  assert.equal(check.badAlt, false, `${label}: alt/aria-label no debe exponer Fola`);
  assert.equal(check.badText, false, `${label}: texto visible no debe exponer Fola`);
  assert.equal(check.hasDropdown, false, `${label}: no debe usar dropdowns`);
}

async function startNuevaAventura(page) {
  await page.waitForSelector('#btn-start-game:not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('#view-aventura.view-active');
}

async function solveCurrentMundoManzanaChallenge(page, { wrongFirst = false } = {}) {
  await page.waitForSelector('.tabla1-practice-scene');
  const info = await page.evaluate(() => {
    const s = window.__multiploApp.getSessionRecovery();
    const act = s.plan.activities[s.state.activityIndex];
    const op = document.querySelector('.tabla1-practice-scene .adventure-operation')?.textContent?.trim() || '';
    const hasPlate = Boolean(document.querySelector('.tabla1-practice-plate-svg[src*="plato.svg"]'));
    const appleCount = document.querySelectorAll('.tabla1-practice-apple[src*="manzana.svg"]').length;
    return {
      b: act.payload.b,
      product: act.payload.product,
      options: act.payload.options,
      op,
      hasPlate,
      appleCount
    };
  });
  assert.equal(info.op, `1 × ${info.b}`);
  assert.equal(info.hasPlate, true);
  assert.equal(info.appleCount, info.b);
  assert.equal(info.op.includes('='), false, 'No debe revelar el resultado antes de responder');

  if (wrongFirst) {
    const wrong = info.options.find((opt) => opt !== info.product);
    await tapVisibleControl(page, `.tabla1-practice-scene [data-answer="${wrong}"]`, `error 1x${info.b}`);
    await page.waitForSelector('.tabla1-practice-scene .adventure-feedback.feedback-retry');
    await assertFitsViewportAndNoFola(page, `error 1x${info.b}`);
    const fb = await page.$eval('.tabla1-practice-scene .adventure-feedback', (el) => el.textContent);
    assert.equal(fb.includes(String(info.product)), false, 'El mensaje de error no debe revelar la respuesta');
  }

  const answerSel = `.tabla1-practice-scene [data-answer="${info.product}"]`;
  await tapVisibleControl(page, answerSel, `respuesta 1x${info.b}`);
  await page.waitForSelector('.tabla1-practice-scene .adventure-feedback.feedback-success');
  await assertFitsViewportAndNoFola(page, `acierto 1x${info.b}`);
  await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
  await tapVisibleControl(page, '#btn-adventure-next', `continuar 1x${info.b}`);
  return info.b;
}

test('Tabla del 1 #274 E2E móvil 360x740: salida entre #262 y #272, cobertura 1×1..1×10, error sin dominio, sin Fola e i18n', async (t) => {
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

  // Silencio activado
  const muted = await page.evaluate(() => {
    const p = window.__multiploApp.getProgressionState();
    return !p.soundEnabled;
  });
  if (!muted) await page.click('#btn-sound-toggle');

  // 1. Entrada normal desde Nueva aventura -> #262
  await startNuevaAventura(page);
  await assertFitsViewportAndNoFola(page, 'intro #262');
  await completeTabla1Entry(page);

  // Al terminar #262, debe aparecer #272 y introCompleted=true, commuteCompleted=false
  await page.waitForSelector('.tabla1-commute-scene');
  const afterIntroCov = await page.evaluate(() => window.__multiploApp.getTabla1Coverage());
  assert.equal(afterIntroCov.introCompleted, true);
  assert.equal(afterIntroCov.commuteCompleted, false);

  // 2. Colocar 1 manzana en el puente #272, salir entre #262 y #272 y regresar por Nueva aventura -> no repite #262 y retoma #272 con esa manzana
  await page.click('[data-commute-token="0"]');
  await page.waitForSelector('[data-commute-plate="0"].is-filled');
  await page.click('#commute-close');
  await page.waitForSelector('#view-inicio.view-active');
  await startNuevaAventura(page);
  await page.waitForSelector('.tabla1-commute-scene');
  assert.equal(await page.$('.tabla1-scene:not(.tabla1-commute-scene)'), null);
  assert.equal(Boolean(await page.$('[data-commute-plate="0"].is-filled')), true, 'El puente #272 debe recuperar la manzana colocada antes de salir');
  await assertFitsViewportAndNoFola(page, 'puente #272');

  // Completar las 5 manzanas restantes y el resto de #272
  for (let i = 0; i < 5; i += 1) {
    await page.click('[data-commute-token="0"]');
  }
  await page.waitForSelector('.tabla1-commute-scene[data-step="ver6x1"]');
  await page.click('#commute-join');
  await page.waitForSelector('.tabla1-commute-scene[data-step="juntar1x6"]');
  await page.click('#commute-to-predict');
  await page.waitForSelector('.tabla1-commute-scene[data-step="predecir4"]');
  await page.click('[data-predict="4"]');
  await page.waitForSelector('#commute-to-match');
  await page.click('#commute-to-match');
  await page.waitForSelector('.tabla1-commute-scene[data-step="emparejar4"]');
  await page.click('[data-match-op="4 × 1"]');
  await page.waitForSelector('#commute-finish');
  await page.click('#commute-finish');
  await page.waitForFunction(() => !document.querySelector('.tabla1-commute-scene'));
  const afterCommuteCov = await page.evaluate(() => window.__multiploApp.getTabla1Coverage());
  assert.equal(afterCommuteCov.introCompleted, true);
  assert.equal(afterCommuteCov.commuteCompleted, true);

  // 3. Primera práctica 1 × b en Mundo Manzana: probar error + corrección sin dominio
  await assertFitsViewportAndNoFola(page, 'practica Mundo Manzana');
  const correctedB = await solveCurrentMundoManzanaChallenge(page, { wrongFirst: true });

  const afterFirstAnswer = await page.evaluate(() => ({
    cov: window.__multiploApp.getTabla1Coverage(),
    prog: window.__multiploApp.getProgressionState(),
    session: window.__multiploApp.getSessionRecovery()
  }));
  assert.ok(afterFirstAnswer.cov.coveredFactors.includes(correctedB));
  assert.equal(afterFirstAnswer.prog.tables?.[1]?.stars ?? 0, 0, 'Práctica corregida no debe acreditar estrellas ni dominio');
  assert.equal(Boolean(afterFirstAnswer.prog.tables?.[1]?.accredited), false, 'Práctica corregida no debe acreditar dominio');
  assert.equal(afterFirstAnswer.session.state.evidence.at(-1).firstAttemptCorrect, false);

  // 4. Salir y recargar con tabla parcialmente practicada -> retoma pendientes sin repetir #262 ni #272
  await page.click('#btn-adventure-exit');
  await page.waitForSelector('#view-inicio.view-active');
  await page.reload({ waitUntil: 'networkidle0' });
  await startNuevaAventura(page);
  assert.equal(await page.$('.tabla1-scene'), null, 'No debe repetir #262 ni #272 al volver');
  await page.waitForSelector('.tabla1-practice-scene');

  // 5. Completar rondas cortas hasta cubrir las 10 operaciones 1 × 1 … 1 × 10 en el mismo perfil
  let seenTenApples = false;
  for (let round = 0; round < 3; round += 1) {
    const covNow = await page.evaluate(() => window.__multiploApp.getTabla1Coverage());
    if (covNow.coveredFactors.length === 10) break;
    while (await page.$('#view-aventura.view-active .tabla1-practice-scene')) {
      const solvedB = await solveCurrentMundoManzanaChallenge(page);
      if (solvedB === 10) seenTenApples = true;
    }
    await page.waitForSelector('#view-fin.view-active');
    await page.click('#btn-fin-home');
    await page.waitForSelector('#view-inicio.view-active');
    const covAfterRound = await page.evaluate(() => window.__multiploApp.getTabla1Coverage());
    if (covAfterRound.coveredFactors.length === 10) break;
    await startNuevaAventura(page);
  }

  const finalCov = await page.evaluate(() => window.__multiploApp.getTabla1Coverage());
  assert.deepEqual(finalCov.coveredFactors, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(seenTenApples, true, 'Debe validar el caso de 10 manzanas en 360×740');

  // 6. Probar pt-BR y en-US en Mundo Manzana
  for (const locale of ['pt-BR', 'en-US']) {
    await page.waitForSelector('#language-selector-header select');
    await page.select('#language-selector-header select', locale);
    await startNuevaAventura(page);
    await page.waitForSelector('.tabla1-practice-scene');
    await assertFitsViewportAndNoFola(page, `locale ${locale}`);
    await page.click('#btn-adventure-exit');
    await page.waitForSelector('#view-inicio.view-active');
  }

  assert.deepEqual(external, []);
});
