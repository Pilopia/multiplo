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

async function assertMobileFit(page, label) {
  const layout = await page.evaluate(() => {
    const root = document.querySelector('#view-aventura.view-active #adventure-activity');
    const wide = root ? [...root.querySelectorAll(
      '.mm-lesson, .mm-choice-groups, .mm-choice-groups > *, .mm-choice-groups img, .mm-basket-board, .mm-basket-target, .mm-quest, .mm-quest-field, .mm-series-line'
    )].flatMap(el => {
      const box = el.getBoundingClientRect();
      return box.width && (box.left < -1 || box.right > innerWidth + 1)
        ? [{ node: el.className.baseVal || el.className, left: Math.round(box.left), right: Math.round(box.right) }] : [];
    }) : [];
    return { width: innerWidth, scrollWidth: document.documentElement.scrollWidth, wide };
  });
  assert.ok(layout.scrollWidth <= layout.width + 1 && layout.wide.length === 0,
    `${label}: desbordamiento horizontal ${JSON.stringify(layout)}`);
}

async function checkRiverFit(page, selector) {
  await page.waitForSelector(selector);
  const viewport = page.viewport();
  for (const width of [320, 360, 390]) {
    await page.setViewport({ width, height: 740, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await assertMobileFit(page, selector + ' @' + width);
    assert.equal(await page.$$eval(selector + ' [data-river-groups] > .tabla1-practice-plate', items => items.length), 5);
    assert.equal(await page.$$eval(selector + ' [data-river-groups] .tabla1-practice-apple', items => items.length), 5);
    assert.equal(await page.$$eval(selector + ' [data-river-groups] .mm-river-catcher', items => items.length), 5);
  }
  await page.setViewport(viewport);
}

async function tapVisible(page, selector, label, at = 0.5) {
  await assertMobileFit(page, label);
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
  assert.ok(rect.left >= 0 && rect.top >= 0 && rect.right <= rect.vw + 1 && rect.bottom <= rect.vh + 1, `${label}: ${selector} fuera del viewport: ${JSON.stringify(rect)}`);
  assert.ok(rect.hit, `${label}: el centro de ${selector} está tapado`);
  const wasInWorld = await page.$('#view-aventura.view-active');
  await page.touchscreen.tap(rect.left + rect.width / 2, rect.top + rect.height * at);
  if (wasInWorld && selector !== '#btn-adventure-exit') {
    assert.equal(await page.$('#view-mapa.view-active'), null, label + ': un avance nunca debe regresar al mapa');
  }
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
      if (factor === 10 && i === 0) {
        assert.equal(await page.$(q + ' .mm-choice-groups'), null, 'El repaso final no revela la respuesta de entrada');
        await tapVisible(page, q + ' [data-answer]:not([data-answer="' + a*b + '"])', 'error en el repaso final');
        await page.waitForSelector(q + ' .mm-choice-groups');
        assert.equal(await page.$eval('#btn-adventure-next', b => b.disabled), true);
      }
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
      if ((factor === 5 || factor === 10) && i === 4) {
        const nextOperation = await page.$eval(q + ' .adventure-operation', el => el.textContent);
        await tapVisible(page, '#btn-adventure-exit', 'guardar el repaso para después');
        await page.reload({ waitUntil:'networkidle0' });
        await startNuevaAventura(page);
        await page.waitForSelector(q);
        assert.equal(await page.$eval(q + ' .adventure-operation', el => el.textContent), nextOperation);
      }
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
  await page.waitForSelector('#view-aventura.view-active .mm-series[data-celebration="' + ((factor - 2) % 5) + '"]');
  assert.equal(await page.$('#view-mapa.view-active'), null, 'La celebración debe aparecer sobre la serie y no sobre el mapa');
  assert.match(await page.$eval('.mm-series .adventure-prompt', el => el.textContent), /¡Avanzaste!/);
  const achievement = await page.$eval('.mm-series-progress', el => el.textContent);
  if (factor < 10) assert.match(achievement, new RegExp('Completaste la serie.*' + (factor + 1)));
  else assert.match(achievement, /repaso de la tabla del uno/);
  const effects = await page.$eval('.mm-celebration', el => {
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return [el.dataset.show, style.pointerEvents, style.position, r.width === innerWidth, r.height === innerHeight, el.children.length];
  });
  const expected = ['fireworks', 'balloons', 'confetti', 'stars', 'flowers'][(factor - 2) % 5];
  assert.deepEqual(effects.slice(0,5), [expected, 'none', 'fixed', true, true]);
  assert.ok(effects[5] >= 10);
  await tap('#btn-adventure-next', 'pasar a la siguiente multiplicación');
  assert.equal(await page.$('.mm-celebration'), null, 'La celebración no cubre una pantalla posterior');
  if (factor < 10) {
    assert.equal(await page.$('#view-fin.view-active'), null, 'La serie no cierra el mundo');
    assert.ok(await page.$('#view-aventura.view-active'), 'Continuar mantiene el mundo abierto');
    if (factor === 2) {
      // Un click de compatibilidad reasignado a Salir no empezó sobre Salir.
      await page.$eval('#btn-adventure-exit', button => {
        button.dispatchEvent(new MouseEvent('click', { bubbles:true, detail:1 }));
      });
      assert.equal(await page.$('#view-mapa.view-active'), null,
        'Un click reasignado después de la serie no lleva al mapa');
    }
  }
}

async function completeActionAndQuestion(page, expectedFactor, { wrongFirst = false } = {}) {
  if (expectedFactor >= 6) {
    await page.waitForSelector(`[data-mm-quest="${expectedFactor}"]`);
    const tap = s => tapVisible(page, s, 'escena del ' + expectedFactor);
    const control = key => '[data-mm-quest-control="' + key + '"]';
    const count = () => page.$eval('[data-mm-quest-count]', el => Number(el.dataset.mmQuestCount));
    const next = '#btn-adventure-next';
    const before = await count();
    await tap(next);
    await page.waitForSelector('.mm-quest .feedback-retry');
    assert.equal(await count(), before, 'Un intento incorrecto conserva la escena y las manzanas');
    if (expectedFactor === 7) {
      await tap(control(0)); // Descubrir no recoge ni revela el total.
      assert.equal(await count(), 0);
      await tap(control(0));
      assert.equal(await count(), 1);
      await tap('#btn-adventure-exit');
      await page.reload({ waitUntil: 'networkidle0' });
      await startNuevaAventura(page);
      await page.waitForSelector('[data-mm-quest="7"]');
      assert.equal(await count(), 1, 'Volver después conserva las manzanas recuperadas');
      assert.equal(await page.$eval(control(0), el => el.getAttribute('aria-pressed')), 'true');
      await tap(control(0)); // Dejar la manzana devuelta al escondite.
    }
    if (expectedFactor === 8) {
      await tap(control('send'));
      assert.equal(await count(), 0, 'La compuerta recta deja pasar la manzana sin entrar al saco');
      await tap(control('undo'));
    }
    if (expectedFactor === 6) {
      assert.equal(await page.$$eval('[data-mm-tree-fruit]', items => items.length), 10);
      for (let i = 0; i < 7; i++) await tap(control('shake'));
      assert.equal(await count(), 7);
      assert.equal(await page.$('.mm-explain'), null, 'Sacudir no valida por sí solo');
      await tap(next);
      await page.waitForSelector('.mm-quest .feedback-retry');
      await tap(control('undo'));
      assert.equal(await count(), 6);
      assert.equal(await page.$$eval('[data-mm-tree-fruit]', items => items.length), 4);
      assert.ok(await page.$eval('.mm-tree-basket', host => {
        const basket = host.getBoundingClientRect();
        const apples = [...host.querySelectorAll('[data-mm-tree-collected]')];
        return apples.length === 6 && apples.every(apple => {
          const r = apple.getBoundingClientRect();
          return r.left >= basket.left && r.right <= basket.right && r.top > basket.top + basket.height * .37 && r.bottom <= basket.bottom;
        });
      }), 'Las seis manzanas quedan dentro de la canasta');
      await tap(next);
      await page.waitForSelector('.mm-explain[data-expression="1x6"]');
      assert.match(await page.$eval('.mm-explain #mm-instruction',el=>el.textContent), /canasta con seis/);
      await tap(next);
    } else if (expectedFactor === 8) {
      await tap(control('gate'));
      assert.match(await page.$eval(control('gate'),el=>el.textContent), /Al saco/);
      for (let i=0; i<9; i++) await tap(control('send'));
      assert.equal(await count(),9,'La compuerta no rechaza la novena antes de Continuar');
      await tap(next);
      await page.waitForSelector('.mm-quest .feedback-retry');
      await tap(control('undo'));
      assert.equal(await count(),8);
      assert.ok(await page.$eval('.mm-mill-sack',host => {
        const bag=host.getBoundingClientRect();
        const apples=[...host.querySelectorAll('.mm-mill-collected')];
        return apples.length===8 && apples.every(apple => {
          const r=apple.getBoundingClientRect();
          return r.left>=bag.left && r.right<=bag.right && r.top>bag.top+bag.height*.26 && r.bottom<=bag.bottom;
        });
      }), 'Las ocho manzanas se dibujan dentro del saco');
      await tap(next);
      await page.waitForSelector('.mm-explain[data-expression="1x8"]');
      await tap(next);
    } else if (expectedFactor === 10) {
      await tap(control(2));
      await tap(control(3)); // Segunda solución válida: cinco más cinco.
      assert.equal(await count(), 10);
      await tap(control(0)); // No valida automáticamente ni impide poner de más.
      assert.equal(await count(), 12);
      await tap(next);
      await page.waitForSelector('.mm-quest .feedback-retry');
      await tap(control(0));
      await tap(next);
      await page.waitForSelector('.mm-explain[data-expression="1x10"]');
      await tap(next);
    } else if (expectedFactor === 7) {
      // El primer escondite ya se conoce después de reanudar la partida.
      for (const key of [0,2,2,3,3,4,4,5,5,7,7,8,8]) await tap(control(key));
      assert.equal(await count(), 7, 'Cada toque en el escondite se registra exactamente una vez');
      await tap(next);
      await page.waitForSelector('.mm-explain[data-expression="1x7"]');
      await tap(next);
    } else {
      await completeTabla1ObjectAction(page, { press:tap, extraWrong:true });
    }
    if (expectedFactor === 6 && await page.$('.tabla1-commute-scene')) await completeTabla1Commute(page);
  } else {
    await page.waitForSelector(`.mm-action[data-factor="${expectedFactor}"]`);
    await completeTabla1ObjectAction(page);
  }

  await page.waitForSelector(`.tabla1-practice-scene[data-factor="${expectedFactor}"]`);
  await page.waitForFunction(
    (f) => window.__multiploApp.getAudioPlaybackLog().some((e) =>
      e.family === 'multiplicacion' && e.factor === f && e.audioId === 'pregunta_01x' + String(f).padStart(2,'0')),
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
  assert.equal(await page.$eval('.tabla1-practice-scene .adventure-operation', el => el.textContent), `1 × ${expectedFactor} = ${expectedFactor}`);
  await tapVisible(page, '#btn-adventure-next', `continuar 1x${expectedFactor}`);
  if (expectedFactor > 5 && expectedFactor <= 10) await finishSeries(page, expectedFactor);
}

// El recorrido completo nuevo se prueba en mundo-manzana-final-e2e.test.js.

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
