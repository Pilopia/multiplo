import { enterAppleWorld } from './world-map-entry-helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Commute, completeTabla1ObjectAction } from './e2e-tabla1-helper.js';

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

async function tapVisible(page, selector, label, at = 0.5) {
  await page.waitForSelector(selector, { visible: true });
  const rect = await page.$eval(selector, async (el, at) => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const r = el.getBoundingClientRect();
    return {
      left: r.left, top: r.top, right: r.right, bottom: r.bottom,
      width: r.width, height: r.height, disabled: Boolean(el.disabled),
      vw: window.innerWidth, vh: window.innerHeight, scrollY: window.scrollY,
      hit: el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height * at))
    };
  }, at);
  assert.equal(rect.scrollY, 0, `${label}: scrollY debe ser 0 antes de tocar ${selector}`);
  assert.equal(rect.disabled, false, `${label}: ${selector} debe estar habilitado`);
  assert.ok(rect.left >= 0 && rect.top >= 0 && rect.right <= rect.vw + 1 && rect.bottom <= rect.vh + 1, `${label}: ${selector} fuera de 360x740: ${JSON.stringify(rect)}`);
  assert.ok(rect.hit, `${label}: el centro de ${selector} está tapado`);
  await page.touchscreen.tap(rect.left + rect.width / 2, rect.top + rect.height * at);
  assert.equal(await page.evaluate(() => window.scrollY), 0, `${label}: scrollY debe seguir en 0 tras tocar ${selector}`);
}

async function startNuevaAventura(page) {
  await enterAppleWorld(page);
  await page.waitForSelector('#view-aventura.view-active');
}

async function finishSeries(page, factor, { wrong = false } = {}) {
  if (factor <= 5 || factor === 10) {
    const expected = new Set(['1 × 1']);
    for (let n = 2; n <= factor; n += 1) {
      expected.add('1 × ' + n); if (factor !== 10) expected.add(n + ' × 1');
    }
    for (let i = 0; i < (factor === 10 ? 10 : factor * 2 - 1); i += 1) {
      const q = '.mm-choice[data-review-after="' + factor + '"]';
      await page.waitForSelector(q);
      const op = await page.$eval(q + ' .adventure-operation', el => el.textContent);
      assert.equal(expected.delete(op), true, 'Cada operación se repasa exactamente una vez');
      const [a,b] = op.split(' × ').map(Number);
      if (factor === 2 && i === 0) {
        await tapVisible(page, q + ' [data-answer]:not([data-answer="' + a*b + '"])', 'intento de repaso incorrecto');
        await page.waitForSelector(q + ' .feedback-retry');
        assert.equal(await page.$eval('#btn-adventure-next', b => b.disabled), true);
        await page.click('#btn-adventure-exit');
        await page.reload({ waitUntil: 'networkidle0' });
        await startNuevaAventura(page);
        assert.equal(await page.$eval(q + ' .adventure-operation', el => el.textContent), op);
      }
      await tapVisible(page, q + ' [data-answer="' + a*b + '"]', 'repaso ' + op);
      await page.waitForSelector(q + ' .feedback-success');
      await tapVisible(page, '#btn-adventure-next', 'continuar repaso');
    }
    assert.equal(expected.size, 0);
  }
  await page.waitForSelector('.mm-series[data-after-factor="' + factor + '"]');
  const tap = (s, label) => tapVisible(page, s, label);
  assert.equal(await page.$eval('#btn-adventure-next', b => b.disabled), true);
  if (wrong) {
    await tap('[data-mm-digit="9"]', 'entrada incorrecta');
    await tap('#btn-adventure-next', 'comprobar serie incorrecta');
    await page.waitForSelector('.mm-series .feedback-retry');
    await page.click('#btn-adventure-exit');
    await page.reload({ waitUntil: 'networkidle0' });
    await startNuevaAventura(page);
    await page.waitForSelector('.mm-series .feedback-retry');
    assert.equal(await page.$eval('.mm-series-gap', (el) => el.textContent), '9');
    await tap('[data-mm-digit="⌫"]', 'borrar entrada');
  }
  const cells = await page.$$eval('.mm-series-line > span', ns => ns.map(n => n.textContent));
  const hole = cells.indexOf('□');
  if (factor === 5) assert.deepEqual(cells, ['100', '95', '□', '85', '80']);
  const neighbor = hole === 1 ? 2 : 1;
  const first = Number(cells[0]);
  const answer = first + hole * (Number(cells[neighbor]) - first) / neighbor;
  for (const digit of String(answer)) await tap('[data-mm-digit="' + digit + '"]', 'completar serie');
  assert.equal(await page.$('.mm-series[data-celebration]'), null);
  await tap('#btn-adventure-next', 'validar serie');
  await page.waitForSelector('.mm-series[data-celebration="' + ((factor - 2) % 5) + '"]');
  const effects = await page.$eval('.mm-celebration', el => {
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return [el.dataset.show, style.pointerEvents, style.position, r.width === innerWidth, r.height === innerHeight, el.children.length];
  });
  const expected = ['fireworks', 'balloons', 'confetti', 'stars', 'flowers'][(factor - 2) % 5];
  assert.deepEqual(effects.slice(0,5), [expected, 'none', 'fixed', true, true]);
  assert.ok(effects[5] >= 10);
  await tap('#btn-adventure-next', 'pasar a la siguiente multiplicación');
}

async function completeActionAndQuestion(page, expectedFactor, { wrongFirst = false } = {}) {
  if (expectedFactor >= 6) {
    await page.waitForSelector(`[data-mm-quest="${expectedFactor}"]`);
    await completeTabla1ObjectAction(page, {
      press: s => tapVisible(page, s, 'escena del ' + expectedFactor), extraWrong: true
    });
    if (expectedFactor === 6 && await page.$('.tabla1-commute-scene')) await completeTabla1Commute(page);
  } else {
    await page.waitForSelector(`.mm-action[data-factor="${expectedFactor}"]`);
    await completeTabla1ObjectAction(page);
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
    return { product: act.payload.product, options: [...document.querySelectorAll('.tabla1-practice-scene [data-answer]')].map((b) => Number(b.dataset.answer)), op: document.querySelector('.tabla1-practice-scene .adventure-operation')?.textContent?.trim() };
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
  if (expectedFactor > 5 && expectedFactor <= 10) await finishSeries(page, expectedFactor);
}

test('Tabla del 1 #283 E2E móvil 360x740: aprendizaje 1..10 (acción->pregunta, #272 en 6), repaso completo y audio coherente 1×7..1×10', async (t) => {
  const staging = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '');
  const srv = staging ? null : startServer();
  if (srv) await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = staging || `http://127.0.0.1:${srv.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => {
    await browser.close();
    if (srv) await new Promise((r) => srv.close(r));
  });

  const page = await browser.newPage();
  page.setDefaultTimeout(9000);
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

  const next = '#btn-adventure-next';
  await page.waitForSelector('.mm-choice[data-factor="1"]');
  assert.equal(await page.$eval('.mm-choice .adventure-operation', (el) => el.textContent), '2 × 1');
  assert.deepEqual(await page.$$eval('.mm-choice-basket', (items) => items.map((item) => item.querySelectorAll('.tabla1-practice-apple').length)), [1, 1]);
  const inverseOrder = await page.$$eval('.mm-choice [data-answer]', (items) => items.map((item) => item.dataset.answer));
  await tapVisible(page, '.mm-choice [data-answer]:not([data-answer="2"])', 'error independiente 2 × 1');
  await page.waitForSelector('.mm-choice .feedback-retry');
  assert.deepEqual(await page.$$eval('.mm-choice [data-answer]', (items) => items.map((item) => item.dataset.answer)), inverseOrder);
  assert.equal(await page.$eval(next, (button) => button.disabled), true);
  await tapVisible(page, '.mm-choice [data-answer="2"]', 'acierto 2 × 1');
  await page.waitForSelector('.mm-choice .feedback-success');
  await tapVisible(page, next, 'continuar 2 × 1');
  await finishSeries(page, 2, { wrong: true });

  const move = async (id, zone) => {
    await tapVisible(page, `[data-mm-apple="${id}"]`, 'elegir manzana');
    await tapVisible(page, `[data-mm-zone="${zone}"] :is(.mm-basket-control,.mm-pool-control)`, 'mover manzana');
  };
  const distribution = () => page.$$eval('.mm-basket-target', (baskets) => baskets.map((b) => b.querySelectorAll('[data-mm-apple]').length));
  await page.waitForSelector('[data-basket-layout="threeOfOne"]');
  assert.doesNotMatch(await page.$eval('#view-aventura', (el) => el.innerText), /Aventura|Calentamiento|Seguimos juntos|3 × 1 = 3/);
  await move(0, 'a');
  await move(1, 'a');
  await tapVisible(page, next, 'error al llenar tres canastas');
  await page.waitForSelector('.mm-action .feedback-retry');
  assert.deepEqual(await distribution(), [2, 0, 0]);
  await move(1, 'b');
  await move(2, 'c');
  assert.equal(await page.$('.mm-equation'), null);
  await tapVisible(page, next, 'comprobar tres canastas');
  await page.waitForSelector('.mm-explain .adventure-operation');
  assert.equal(await page.$eval('.mm-explain .adventure-operation', (el) => el.textContent), '3 × 1 = 3');
  await tapVisible(page, next, 'continuar tres canastas');

  await page.waitForSelector('[data-basket-layout="oneOfThree"]');
  assert.deepEqual(await distribution(), [0]);
  await move(0, 'a');
  await move(1, 'a');
  await page.click('#btn-adventure-exit');
  await page.waitForSelector('#view-mapa.view-active');
  await page.reload({ waitUntil: 'networkidle0' });
  await startNuevaAventura(page);
  await page.waitForSelector('[data-basket-layout="oneOfThree"]');
  assert.deepEqual(await distribution(), [2]);
  await move(2, 'a');
  await move(3, 'a');
  assert.equal(await page.$('.mm-equation'), null);
  await tapVisible(page, next, 'error al llenar una canasta');
  assert.deepEqual(await distribution(), [4]);
  await move(3, 'pool0');
  await tapVisible(page, next, 'comprobar una canasta');
  assert.equal(await page.$eval('.mm-explain .adventure-operation', (el) => el.textContent), '1 × 3 = 3');
  await tapVisible(page, next, 'continuar una canasta');
  await page.waitForSelector('.mm-choice[data-factor="3"]');
  assert.equal(await page.$eval('.mm-choice .adventure-operation', (el) => el.textContent), '1 × 3');
  assert.equal(await page.$$eval('.mm-choice .tabla1-practice-apple', (items) => items.length), 3);
  await tapVisible(page, '.mm-choice [data-answer="3"]', 'acierto 1 × 3');
  await page.waitForSelector('.mm-choice .feedback-success');
  await tapVisible(page, next, 'continuar 1 × 3');
  await page.waitForFunction(() => document.querySelector('.mm-choice .adventure-operation')?.textContent === '3 × 1');
  await tapVisible(page, '.mm-choice [data-answer="3"]', 'acierto 3 × 1');
  await page.waitForSelector('.mm-choice .feedback-success');
  await tapVisible(page, next, 'continuar 3 × 1');
  await finishSeries(page, 3);

  await page.waitForSelector('#view-fin.view-active');
  await page.waitForSelector('#btn-fin-next', { visible: true });
  assert.match(await page.$eval('#btn-fin-next', el => el.textContent), /Seguir con el 4/);
  await page.click('#btn-fin-next');
  // Ronda siguiente: del cerdo y los caballos a ambas preguntas, sin volver al mapa.

  await page.waitForSelector('.mm-action[data-basket-layout="feedPig"]');
  assert.equal(await page.$eval('.mm-basket-board', b => b.dataset.animal), 'pig');
  for (let id = 0; id < 5; id += 1) await move(id, 'a');
  await tapVisible(page, next, 'cerdo no acepta cinco');
  await page.waitForSelector('.mm-action .feedback-retry');
  assert.deepEqual(await distribution(), [5]);
  await move(4, 'pool0');
  await tapVisible(page, next, 'comprobar cuatro para el cerdo');
  await page.waitForSelector('.mm-explain[data-expression="1x4"] [data-animal="pig"]');
  await tapVisible(page, next, 'continuar cerdo');
  await page.waitForSelector('.mm-action[data-basket-layout="feedHorses"]');
  assert.deepEqual(await distribution(), [0, 0, 0, 0]);
  for (const [id, zone] of ['a','b','c','d'].entries()) await move(id, zone);
  await tapVisible(page, next, 'comprobar cuatro caballos');
  await page.waitForSelector('.mm-explain[data-expression="4x1"] [data-animal="horse"]');
  await tapVisible(page, next, 'continuar caballos');
  for (const [operation, animal, count] of [['1 × 4', 'pig', 1], ['4 × 1', 'horse', 4]]) {
    await page.waitForFunction((op) => document.querySelector('.mm-choice .adventure-operation')?.textContent === op, {}, operation);
    assert.equal(await page.$$eval('.mm-choice [data-animal="' + animal + '"] .mm-animal-group', nodes=>nodes.length), count);
    await tapVisible(page, '.mm-choice [data-answer="4"]', 'resolver ' + operation);
    await page.waitForSelector('.mm-choice .feedback-success');
    await tapVisible(page, next, 'continuar ' + operation);
  }
  await finishSeries(page, 4);

  await page.waitForSelector('.mm-action[data-basket-layout="crossFive"]');
  assert.equal(await page.$$eval('[data-mm-zone="pool0"] [data-mm-apple]', nodes=>nodes.length), 7);
  const riverPoint = (selector) => page.$eval(selector, el => {
    const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  const source = await riverPoint('[data-mm-apple="0"]');
  const landing = await riverPoint('[data-mm-zone="a"] .mm-basket-control');
  assert.ok(landing.x - source.x > 70, 'El destino queda al otro lado del río');
  const riverTouch = await page.createCDPSession();
  for (const [type, touchPoints] of [['touchStart', [source]], ['touchMove', [landing]], ['touchEnd', []]]) {
    await riverTouch.send('Input.dispatchTouchEvent', { type, touchPoints });
  }
  await page.waitForSelector('.mm-river-flight');
  assert.deepEqual(await distribution(), [1]);
  for (let id = 1; id < 6; id += 1) {
    await tapVisible(page, '[data-mm-apple="' + id + '"]', 'elegir manzana para lanzar');
    await tapVisible(page, '[data-mm-zone="a"] .mm-basket-control', 'lanzar a la bandeja', .25);
  }
  await tapVisible(page, next, 'seis manzanas no son cinco');
  await page.waitForSelector('.mm-action .feedback-retry');
  assert.deepEqual(await distribution(), [6]);
  await move(5, 'pool0');
  await tapVisible(page, next, 'comprobar cinco manzanas');
  await page.waitForSelector('.mm-explain[data-expression="1x5"]');
  await tapVisible(page, next, 'continuar río de una bandeja');
  await page.waitForSelector('.mm-action[data-basket-layout="crossEach"]');
  for (const [id, zone] of ['a','b','c','d','e'].entries()) {
    await tapVisible(page, '[data-mm-apple="' + id + '"]', 'elegir manzana');
    await tapVisible(page, '[data-mm-zone="' + zone + '"] .mm-basket-control', 'cruzar el río', .25);
  }
  assert.deepEqual(await distribution(), [1,1,1,1,1]);
  await tapVisible(page, next, 'comprobar cinco bandejas');
  await page.waitForSelector('.mm-explain[data-expression="5x1"]');
  await tapVisible(page, next, 'continuar río de cinco bandejas');
  for (const operation of ['1 × 5', '5 × 1']) {
    await page.waitForFunction(op => document.querySelector('.mm-choice .adventure-operation')?.textContent === op, {}, operation);
    await tapVisible(page, '.mm-choice [data-answer="5"]', 'resolver ' + operation);
    await page.waitForSelector('.mm-choice .feedback-success');
    await tapVisible(page, next, 'continuar ' + operation);
  }
  await finishSeries(page, 5);
  for (let factor = 6; factor <= 10; factor += 1) {
    if (await page.$('#view-fin.view-active')) {
      await tapVisible(page, '#btn-fin-next', 'retomar el recorrido con el ' + factor);
    }
    await completeActionAndQuestion(page, factor);
  }
  await page.waitForSelector('#view-fin.view-active');

  const afterLearning = await page.evaluate(() => ({
    cov: window.__multiploApp.getTabla1Coverage(),
    audioLog: window.__multiploApp.getAudioPlaybackLog()
  }));
  assert.deepEqual(afterLearning.cov.reviewCoveredFactors, [1,2,3,4,5,6,7,8,9,10]);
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

// Verifica los controles visibles desde la portada; el CDP emite eventos táctiles reales.
test('Mundo Manzana 1 × 1 y 1 × 2: solo Continuar evalúa y se puede corregir sin perder manzanas', async (t) => {
  const srv = startServer();
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => srv.close(resolve)); });
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (request) => request.url().startsWith(base) || request.url().startsWith('data:') ? request.continue() : request.abort());
  await page.goto(base, { waitUntil: 'networkidle0' });
  await enterAppleWorld(page);
  const next = '#btn-adventure-next';
  const touch = (s) => tapVisible(page, s, 'Mundo Manzana');
  await page.waitForSelector('.mm-action[data-factor="1"]');
  const startUi = await page.$eval('#view-aventura', (element) => element.innerText);
  assert.equal((startUi.match(/Pon una manzana en el plato/g) || []).length, 1);
  assert.doesNotMatch(startUi, /Aventura|Calentamiento|Seguimos juntos|0\s*(?:\/|de)\s*1|1 × 1 = 1/i);
  assert.equal(await page.$eval('[data-action-remove]', (b) => b.disabled), true);
  await touch('[data-action-add]');
  assert.equal(await page.$('.mm-plate.is-complete'), null);
  await touch('[data-action-add]');
  await page.waitForSelector('.mm-action[data-placed="2"]');
  assert.equal(await page.$('.mm-equation'), null);
  await touch(next);
  await page.waitForSelector('.mm-action .feedback-retry');
  assert.equal(await page.$eval('.mm-action', (el) => el.dataset.placed), '2');
  await touch('[data-action-remove]');
  assert.equal(await page.$('.mm-plate.is-complete'), null);
  await touch(next);
  await page.waitForSelector('.mm-plate.is-complete');
  assert.match(await page.$eval('.mm-action-feedback', (el) => el.innerText), /Esto es un grupo de uno\s+1 × 1 = 1/);
  await touch(next);
  await page.waitForSelector('.mm-choice[data-factor="1"]');
  const typography = await page.$eval('.mm-choice', (el) => {
    const a = getComputedStyle(el.querySelector('.adventure-operation'));
    const b = getComputedStyle(el.querySelector('.btn-option'));
    return [a.fontFamily, a.fontSize, a.fontWeight].join() === [b.fontFamily, b.fontSize, b.fontWeight].join();
  });
  assert.equal(typography, true);
  const readOrder = () => page.$$eval('.mm-choice [data-answer]', (buttons) => buttons.map((b) => b.dataset.answer));
  const order = await readOrder();
  assert.doesNotMatch(await page.$eval('#view-aventura', (el) => el.innerText), /Elige una respuesta para continuar|Seguimos juntos/);
  await touch('[data-answer]:not([data-answer="1"])');
  assert.deepEqual(await readOrder(), order);
  await touch('#btn-adventure-exit');
  await page.reload({ waitUntil: 'networkidle0' });
  await enterAppleWorld(page);
  assert.notDeepEqual(await readOrder(), order);
  assert.notEqual((await readOrder()).indexOf('1'), order.indexOf('1'));
  assert.ok((await readOrder()).filter(n => n !== '1').every(n => !order.includes(n)));
  await touch('[data-answer="1"]');
  await touch(next);
  await page.waitForSelector('.mm-action[data-factor="2"]');
  const point = async (selector) => page.$eval(selector, (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  const client = await page.createCDPSession();
  const drag = async (id, zone, cancel = false) => {
    const source = await point('[data-mm-apple="' + id + '"]');
    const dest = await point('[data-mm-zone="' + zone + '"] .mm-basket-control');
    for (const [type, points] of [['touchStart', [source]], ['touchMove', [dest]], [cancel ? 'touchCancel' : 'touchEnd', []]]) {
      await client.send('Input.dispatchTouchEvent', { type, touchPoints: points });
    }
  };
  const count = async (zone) => (await page.$$('[data-mm-zone="' + zone + '"] [data-mm-apple]')).length;
  assert.equal(await count('pool0'), 5);
  assert.equal(await count('pool1'), 5);
  await drag(0, 'a', true);
  assert.equal(await count('a'), 0);
  await drag(0, 'a');
  assert.equal(await count('a'), 1);
  await drag(1, 'a');
  assert.equal(await count('a'), 2);
  await touch('[data-mm-apple="5"]');
  await touch('[data-mm-zone="c"] .mm-basket-control');
  assert.equal(await count('c'), 1);
  assert.equal(await page.$('.mm-equation'), null);
  await touch(next);
  await page.waitForSelector('.mm-action .feedback-retry');
  assert.deepEqual([await count('a'), await count('b'), await count('c')], [2, 0, 1]);
  await drag(1, 'b');
  await drag(6, 'c');
  assert.deepEqual([await count('a'), await count('b'), await count('c')], [1, 1, 2]);
  assert.equal(await page.$('.mm-basket-panel.is-complete'), null);
  await touch(next);
  await page.waitForSelector('.mm-explain[data-expression="2x1"]');
  assert.deepEqual(await page.$$eval('.mm-explain .mm-choice-basket', (items) => items.map(b => b.querySelectorAll('.tabla1-practice-apple').length)), [1, 1]);
  await touch(next);
  await page.waitForSelector('.mm-explain[data-expression="1x2"]');
  assert.deepEqual(await page.$$eval('.mm-explain .mm-choice-basket', (items) => items.map(b => b.querySelectorAll('.tabla1-practice-apple').length)), [2]);
  await touch(next);
  await page.waitForSelector('.mm-choice[data-factor="2"]');
});
