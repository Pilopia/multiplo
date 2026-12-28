import { selectGameLanguage } from './world-map-entry-helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry, completeTabla1Commute } from './e2e-tabla1-helper.js';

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

async function solveRemainingToFin(page, { failOne = false } = {}) {
  let didFail = false;
  for (let step = 0; step < 15; step += 1) {
    if (await page.$('#view-fin.view-active')) return;
    if (await page.$('.tabla1-scene:not(.tabla1-commute-scene)')) {
      await completeTabla1Entry(page);
      continue;
    }
    if (await page.$('.tabla1-action-scene')) {
      const factor = await page.$eval('.tabla1-action-scene', (el) => Number(el.dataset.factor || 1));
      for (let i = 0; i < factor; i += 1) {
        const addBtn = await page.$('.tabla1-action-scene [data-action-add="1"]:not([disabled])');
        if (!addBtn) break;
        await addBtn.click();
      }
    } else if (await page.$('.tabla1-commute-scene')) {
      if (failOne && !didFail) {
        didFail = true;
        await page.waitForSelector('.tabla1-commute-scene[data-step="repartir6"]');
        for (let i = 0; i < 6; i += 1) await page.click('[data-commute-token="0"]');
        await page.waitForSelector('.tabla1-commute-scene[data-step="ver6x1"]');
        await page.click('#commute-join');
        await page.waitForSelector('.tabla1-commute-scene[data-step="juntar1x6"]');
        await page.click('#commute-to-predict');
        await page.waitForSelector('.tabla1-commute-scene[data-step="predecir4"]');
        await page.click('[data-predict="3"]');
        await page.click('[data-predict="4"]');
        await page.waitForSelector('#commute-to-match');
        await page.click('#commute-to-match');
        await page.waitForSelector('.tabla1-commute-scene[data-step="emparejar4"]');
        await page.click('[data-match-op="4 × 1"]');
        await page.waitForSelector('#commute-finish');
        await page.click('#commute-finish');
        await page.waitForFunction(() => !document.querySelector('.tabla1-commute-scene'));
      } else {
        await completeTabla1Commute(page);
      }
      continue;
    }
    const isOpt = await page.$eval('#btn-adventure-skip', (el) => !el.hidden).catch(() => false);
    if (isOpt) {
      await page.click('#btn-adventure-skip');
      continue;
    }
    if (await page.$('.adventure-multiplication-representation-card')) {
      const validId = await page.evaluate(() => {
        const s = window.__multiploApp.getSessionRecovery();
        const opts = s.plan.activities[s.state.activityIndex].payload.options;
        return opts.find((o) => o.valid)?.id || opts[0].id;
      });
      await page.click(`[data-b07-option="${validId}"]`);
    } else if (await page.$('.adventure-repeated-sum-card')) {
      const solved = await page.evaluate(() => {
        const s = window.__multiploApp.getSessionRecovery();
        const p = s.plan.activities[s.state.activityIndex].payload;
        return { variant: p.variant, value: p.value, product: p.product, groups: p.groups };
      });
      if (solved.variant === 'construir') {
        for (let i = 0; i < (solved.groups || 1); i += 1) await page.click(`[data-repeated-sum-term="${solved.value}"]`);
        await page.click('#adventure-repeated-sum-check');
      } else {
        await page.click(`[data-repeated-sum-answer="${solved.variant === 'asociar' ? solved.product : solved.value}"]`);
      }
    } else if (await page.$('.adventure-grouping-card')) {
      const target = await page.evaluate(() => {
        const s = window.__multiploApp.getSessionRecovery();
        const p = s.plan.activities[s.state.activityIndex].payload;
        return { groups: p.a, value: p.b };
      });
      for (let i = 0; i < 20; i += 1) {
        const counts = await page.$$eval('.grouping-group', (nodes) => nodes.map((n) => Number((n.getAttribute('aria-label') || '').match(/(\d+)/g)?.[1] ?? 0)));
        if (counts.length === target.groups && counts.every((c) => c === target.value)) break;
        if (await page.$('#adventure-grouping-plus')) {
          const g = counts.findIndex((c) => c < target.value);
          if (g >= 0) { await page.select('#adventure-grouping-group-select', String(g)); await page.click('#adventure-grouping-plus'); }
        } else if (await page.$('#adventure-grouping-transfer')) {
          const src = counts.findIndex((c) => c > target.value);
          const dst = counts.findIndex((c) => c < target.value);
          if (src >= 0 && dst >= 0) { await page.select('#adventure-grouping-group-select', String(src)); await page.select('#adventure-grouping-transfer-target', String(dst)); await page.click('#adventure-grouping-transfer'); }
        }
      }
      await page.click('#adventure-grouping-check');
    } else if (await page.$('.adventure-memory-card')) {
      const pairs = await page.evaluate(() => {
        const s = window.__multiploApp.getSessionRecovery();
        return s.plan.activities[s.state.activityIndex].payload.pairs.map((p) => p.cards.map((c) => c.id));
      });
      for (const [c1, c2] of pairs) {
        await page.click(`[data-memory-card="${c1}"]`);
        await page.click(`[data-memory-card="${c2}"]`);
      }
    } else {
      const ans = await page.evaluate(() => {
        const s = window.__multiploApp.getSessionRecovery();
        const act = s.plan.activities[s.state.activityIndex];
        return act?.payload?.product ?? act?.payload?.answer ?? act?.payload?.value ?? act?.payload?.rule;
      });
      const sel = `[data-answer="${ans}"], [data-series-answer="${ans}"], [data-series-option="${ans}"], [data-pattern-answer="${ans}"], [data-pattern-option="${ans}"], [data-pattern-rule="${ans}"]`;
      if (await page.$(sel)) await page.click(sel);
    }
    await page.waitForFunction(() => document.querySelector('#view-fin.view-active') || !document.getElementById('btn-adventure-next')?.disabled);
    if (!(await page.$('#view-fin.view-active'))) {
      await page.$eval('#btn-adventure-next', (el) => el.scrollIntoView({ block: 'center' }));
      await page.click('#btn-adventure-next');
    }
  }
}

test('Bug #273 E2E privado: cierre fiel de Aventura (primer intento, corrección, sin evidencia) y regreso a modo clásico', async (t) => {
  const srv = startServer();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => {
    await browser.close();
    await new Promise((r) => srv.close(r));
  });

  // 1. Acierto al primer intento desde Nueva aventura
  const ctx1 = await browser.createBrowserContext();
  const p1 = await ctx1.newPage();
  await p1.setRequestInterception(true);
  p1.on('request', (req) => (req.url().startsWith(base) || req.url().startsWith('data:')) ? req.continue() : req.abort());
  await p1.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await p1.waitForSelector('#btn-start-game:not([disabled])');
  await p1.click('#btn-start-game');
  await p1.waitForSelector('#btn-welcome-continue:not([hidden])');
  await p1.click('#btn-welcome-continue');
  await p1.waitForSelector('#view-aventura.view-active');
  const cycleId1 = await p1.evaluate(() => window.__multiploApp.getSessionRecovery()?.plan?.cycleId);
  assert.ok(cycleId1, 'Debe existir cycleId en la sesión de Aventura');
  await solveRemainingToFin(p1, { failOne: false });
  await p1.waitForSelector('#view-fin.view-active');

  const fin1 = await p1.evaluate(() => ({
    heading: document.getElementById('heading-fin')?.textContent,
    msg: document.getElementById('fin-summary-message')?.textContent,
    starsText: document.getElementById('fin-stars-count')?.textContent,
    scoreText: document.getElementById('fin-score-text')?.textContent,
    domainHidden: document.getElementById('fin-domain-summary')?.hidden,
    starsContainerHidden: document.getElementById('fin-stars-container')?.hidden
  }));
  assert.equal(fin1.heading, '¡Aventura completada!');
  assert.doesNotMatch(fin1.msg, /cuatro preguntas/);
  assert.doesNotMatch(fin1.starsText, /0 de 4 estrellas/);
  const [completed1, total1] = fin1.starsText.match(/\d+/g).map(Number);
  const [firstTry1, firstTotal1] = fin1.scoreText.match(/\d+/g).map(Number);
  assert.equal(completed1, total1);
  assert.equal(firstTry1, completed1);
  assert.equal(firstTotal1, total1);
  assert.equal(fin1.domainHidden, true);
  assert.equal(fin1.starsContainerHidden, true);

  // Re-renderizar el cierre no duplica recompensas ni historial (verificando claves reales)
  const persistenceBeforeRerender = await p1.evaluate((cycleId) => {
    const rewards = JSON.parse(localStorage.getItem('multiplo_rewards_v1_guest') || 'null');
    const history = window.__multiploApp.getLearningHistory();
    return {
      cycleId,
      processedCount: Array.isArray(rewards?.processedEventKeys)
        ? rewards.processedEventKeys.filter((k) => k === `cycle:${cycleId}`).length
        : 0,
      badgesCount: Array.isArray(rewards?.badges) ? rewards.badges.length : 0,
      processedKeys: rewards?.processedEventKeys || [],
      historySessions: history?.sessions || []
    };
  }, cycleId1);
  assert.equal(persistenceBeforeRerender.processedCount, 1, 'cycle:<cycleId> debe estar registrado una sola vez en processedEventKeys');
  assert.ok(persistenceBeforeRerender.badgesCount >= 1, 'Debe existir al menos un logro real guardado en multiplo_rewards_v1_guest');
  await p1.evaluate(() => window.__multiploApp.navigateTo('fin', { fromAdventure: true }));
  const persistenceAfterRerender = await p1.evaluate((cycleId) => {
    const rewards = JSON.parse(localStorage.getItem('multiplo_rewards_v1_guest') || 'null');
    const history = window.__multiploApp.getLearningHistory();
    return {
      cycleId,
      processedCount: Array.isArray(rewards?.processedEventKeys)
        ? rewards.processedEventKeys.filter((k) => k === `cycle:${cycleId}`).length
        : 0,
      badgesCount: Array.isArray(rewards?.badges) ? rewards.badges.length : 0,
      processedKeys: rewards?.processedEventKeys || [],
      historySessions: history?.sessions || []
    };
  }, cycleId1);
  assert.deepEqual(persistenceAfterRerender, persistenceBeforeRerender);

  // Regreso al modo clásico desde la UI en la misma página ("Repetir ronda" -> Aprende -> Juego 4 preguntas -> fin clásico)
  await p1.click('#btn-fin-repeat');
  await p1.waitForSelector('#view-aprende.view-active');
  await p1.click('#btn-aprende-continue');
  await p1.waitForSelector('#view-juego.view-active');
  for (let q = 0; q < 4; q += 1) {
    const prod = await p1.evaluate(() => {
      const txt = document.getElementById('heading-juego')?.textContent || '';
      const m = txt.match(/(\d+)\s*(?:[×x]|grupos?\s*(?:de|con)|veces)\s*(\d+)/i);
      if (m) return Number(m[1]) * Number(m[2]);
      const sumMatch = txt.match(/\d+(?:\s*\+\s*\d+)+/);
      if (sumMatch) return sumMatch[0].split('+').reduce((s, n) => s + Number(n.trim()), 0);
      const imgs = document.querySelectorAll('#juego-groups-container img');
      if (imgs.length) return imgs.length;
      return null;
    });
    const optSel = prod !== null
      ? `#juego-options-grid button[data-value="${prod}"], #juego-options-grid button[data-answer="${prod}"]`
      : '#juego-options-grid button';
    const clicked = await p1.evaluate((p, s) => {
      const el = document.querySelector(s) || [...document.querySelectorAll('#juego-options-grid button')].find((b) => Number(b.textContent.trim()) === p);
      if (el) { el.click(); return true; }
      return false;
    }, prod, optSel);
    assert.equal(clicked, true);
    await p1.waitForFunction(() => document.querySelector('#view-fin.view-active') || !document.getElementById('btn-juego-continue')?.hidden);
    if (!(await p1.$('#view-fin.view-active'))) await p1.click('#btn-juego-continue');
  }
  await p1.waitForSelector('#view-fin.view-active');
  const classic = await p1.evaluate(() => ({
    starsText: document.getElementById('fin-stars-count')?.textContent,
    scoreText: document.getElementById('fin-score-text')?.textContent,
    domainHidden: document.getElementById('fin-domain-summary')?.hidden,
    starsContainerHidden: document.getElementById('fin-stars-container')?.hidden
  }));
  assert.match(classic.starsText, /4 de 4 estrellas/);
  assert.match(classic.scoreText, /Aciertos al primer intento: 4 de 4/);
  assert.equal(classic.domainHidden, false);
  assert.equal(classic.starsContainerHidden, false);
  await ctx1.close();

  // 2. Error interno en #272 (predecir4) -> completado pero NO primer intento + caso sin evidencia
  const ctx2 = await browser.createBrowserContext();
  const p2 = await ctx2.newPage();
  await p2.setRequestInterception(true);
  p2.on('request', (req) => (req.url().startsWith(base) || req.url().startsWith('data:')) ? req.continue() : req.abort());
  await p2.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await p2.evaluate(() => {
    localStorage.setItem('multiplo_tabla1_coverage_v1_guest', JSON.stringify({
      version: 1,
      namespace: 'guest',
      introCompleted: true,
      commuteCompleted: false,
      stage: 'learning',
      learningFactor: 5,
      learningStep: 'action',
      learnedFactors: [1, 2, 3, 4],
      coveredFactors: [1, 2, 3, 4]
    }));
  });
  await p2.waitForSelector('#btn-start-game:not([disabled])');
  await p2.click('#btn-start-game');
  await p2.waitForSelector('#btn-welcome-continue:not([hidden])');
  await p2.click('#btn-welcome-continue');
  await p2.waitForSelector('#view-aventura.view-active');
  await solveRemainingToFin(p2, { failOne: true });
  await p2.waitForSelector('#view-fin.view-active');
  const fin2 = await p2.evaluate(() => ({
    starsText: document.getElementById('fin-stars-count')?.textContent,
    scoreText: document.getElementById('fin-score-text')?.textContent
  }));
  const [completed2, total2] = fin2.starsText.match(/\d+/g).map(Number);
  const [firstTry2] = fin2.scoreText.match(/\d+/g).map(Number);
  assert.equal(completed2, total2);
  assert.equal(firstTry2, completed2 - 1, 'El error interno en #272 debe restar exactamente un acierto al primer intento');

  // Plan válido sin evidencia -> cierre neutro sin cifras
  await p2.evaluate(() => {
    const plan = window.__multiploApp.getSessionRecovery().plan;
    window.__multiploApp.startAdventureWithPlan({ ...plan, cycleId: 'empty-ev' });
    window.__multiploApp.navigateTo('fin', { fromAdventure: true });
  });
  const finEmpty = await p2.evaluate(() => ({
    msg: document.getElementById('fin-summary-message')?.textContent,
    starsHidden: document.getElementById('fin-stars-count')?.hidden,
    scoreHidden: document.getElementById('fin-score-text')?.hidden
  }));
  assert.match(finEmpty.msg, /Gracias por jugar Aventura/);
  assert.equal(finEmpty.starsHidden, true);
  assert.equal(finEmpty.scoreHidden, true);
  await ctx2.close();
});

test('Bug #273 E2E trilingüe: cierre fiel de Aventura en es-419, pt-BR y en-US', async (t) => {
  const srv = startServer();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => {
    await browser.close();
    await new Promise((r) => srv.close(r));
  });

  const expected = {
    'es-419': '¡Aventura completada!',
    'pt-BR': 'Aventura concluída!',
    'en-US': 'Adventure complete!'
  };
  for (const [locale, heading] of Object.entries(expected)) {
    const ctx = await browser.createBrowserContext();
    const p = await ctx.newPage();
    await p.setRequestInterception(true);
    p.on('request', (req) => (req.url().startsWith(base) || req.url().startsWith('data:')) ? req.continue() : req.abort());
    await p.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('#language-selector-header .language-flag[data-locale="es-419"]');
    await selectGameLanguage(p, locale);
    await p.waitForSelector('#btn-start-game:not([disabled])');
    await p.click('#btn-start-game');
    await p.waitForSelector('#btn-welcome-continue:not([hidden])');
    await p.click('#btn-welcome-continue');
    await p.waitForSelector('#view-aventura.view-active');
    await p.evaluate(() => window.__multiploApp.navigateTo('fin', { fromAdventure: true }));
    await p.waitForSelector('#view-fin.view-active');
    assert.equal(await p.$eval('#heading-fin', (el) => el.textContent.trim()), heading);
    await ctx.close();
  }
});
