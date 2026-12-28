import assert from 'node:assert/strict';

/** Helper E2E para recorrer la entrada normal de Tabla del 1 (#262) sin saltar comprobaciones. */
export async function completeTabla1Entry(page) {
  const scene = await page.$('.tabla1-scene');
  if (!scene) return false;
  await page.waitForSelector('.tabla1-scene[data-phase="repartir"]');
  await page.click('[data-tabla1-token="0"]');
  await page.click('[data-tabla1-token="0"]');
  await page.waitForSelector('#tabla1-next-elegir');
  await page.click('#tabla1-next-elegir');

  await page.waitForSelector('.tabla1-scene[data-phase="elegir"]');
  for (let i = 0; i < 5; i += 1) {
    await page.click(`[data-tabla1-choice="${i}"]`);
  }
  await page.click('#tabla1-elegir-submit');
  await page.waitForSelector('#tabla1-elegir-eq');
  await page.click('#tabla1-elegir-submit');

  await page.waitForSelector('.tabla1-scene[data-phase="conectar"]');
  await page.click('[data-tabla1-op="4 × 1"]');
  await page.waitForSelector('.tabla1-scene[data-phase="celebrar"]');
  await page.click('#tabla1-finish');
  await page.waitForFunction(() => !document.querySelector('.tabla1-scene:not(.tabla1-commute-scene)'));
  return true;
}

async function scrollAndClick(page, selector) {
  await page.waitForSelector(selector);
  await page.$eval(selector, (el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
  await page.click(selector);
}

export async function completeTabla1Commute(page) {
  const scene = await page.$('.tabla1-commute-scene');
  if (!scene) return false;
  await page.waitForSelector('.tabla1-commute-scene[data-step="repartir6"]');
  const remaining = () => page.$$eval('[data-commute-token]:not([disabled])', tokens => tokens.length);
  assert.equal(await remaining(), 6, 'El puente debe abrir sin manzanas ya colocadas');
  for (let i = 0; i < 6; i += 1) {
    await page.click('[data-commute-token]:not([disabled])');
    assert.equal(await remaining(), 5 - i, 'Cada gesto coloca una sola manzana');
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
  return true;
}

export async function completeTabla1ObjectAction(page, { press = selector => page.click(selector), extraWrong = false } = {}) {
  const scene = await page.$('.tabla1-action-scene');
  if (!scene) return false;
  if (await page.$('[data-mm-quest]')) {
    const factor = await page.$eval('[data-mm-quest]', el => Number(el.dataset.mmQuest));
    const keys = { 6: Array(6).fill('shake'), 7: [0,0,2,2,3,3,4,4,5,5,7,7,8,8], 8: ['gate', ...Array(8).fill('send')], 9: [6], 10: [1,4] }[factor];
    if (extraWrong && factor === 9) {
      await press('[data-mm-quest-control="0"]');
      await press('#btn-adventure-next');
      await page.waitForSelector('.mm-quest .feedback-retry');
      await press('[data-mm-quest-control="0"]');
    }
    for (const key of keys) await press(`[data-mm-quest-control="${key}"]`);
    await press('#btn-adventure-next');
    await page.waitForSelector(`.mm-explain[data-expression="1x${factor}"]`);
    await press('#btn-adventure-next');
    return true;
  }
  if (await page.$('.mm-basket-board') && !(await page.$('.mm-basket-panel.is-complete'))) {
    const layout = await page.$eval('.mm-action', (el) => el.dataset.basketLayout);
    const moves = {
      compareTwo: [[0, 'a'], [1, 'b'], [5, 'c'], [6, 'c']],
      threeOfOne: [[0, 'a'], [1, 'b'], [2, 'c']],
      oneOfThree: [[0, 'a'], [1, 'a'], [2, 'a']],
      feedPig: [[0, 'a'], [1, 'a'], [2, 'a'], [3, 'a']],
      feedHorses: [[0, 'a'], [1, 'b'], [2, 'c'], [3, 'd']],
      crossFive: [[0, 'a'], [1, 'a'], [2, 'a'], [3, 'a'], [4, 'a']],
      crossEach: [[0, 'a'], [1, 'b'], [2, 'c'], [3, 'd'], [4, 'e']]
    }[layout];
    for (const [id, zone] of moves) {
      const inZone = await page.$(`[data-mm-zone="${zone}"] [data-mm-apple="${id}"]`);
      if (inZone) continue;
      await page.click(`[data-mm-apple="${id}"]`);
      if (layout.startsWith('cross')) await page.click('[data-mm-load]');
      await page.click(`[data-mm-zone="${zone}"] .mm-basket-control`);
      if (layout.startsWith('cross')) await page.click('[data-mm-fire]');

    }
  } else {
    const factor = await page.$eval('.tabla1-action-scene', (el) => Number(el.dataset.factor || 1));
    for (let i = 0; i < factor; i += 1) {
      const addBtn = await page.$('.tabla1-action-scene [data-action-add="1"]:not([disabled])');
      if (!addBtn) break;
      await addBtn.click();
    }
  }
  await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
  const alreadyChecked = Boolean(await page.$('.mm-action .is-complete'));
  await page.click('#btn-adventure-next');
  if (!alreadyChecked && await page.$('.mm-action .is-complete')) await page.click('#btn-adventure-next');
  for (let i = 0; i < 2 && await page.$('.mm-explain'); i += 1) await page.click('#btn-adventure-next');
  return true;
}

export async function advanceUntilProductActivity(page, maxSteps = 12) {
  for (let step = 0; step < maxSteps; step += 1) {
    if (await page.$('.mm-explain')) { await page.click('#btn-adventure-next'); continue; }
    const isProduct = await page.evaluate(() => {
      const s = window.__multiploApp?.getSessionRecovery?.();
      const act = s?.plan?.activities?.[s?.state?.activityIndex];
      return (act?.interaction === 'multiplication-choice-v1' || act?.interaction === 'multiplication-operation-choice-v1')
        && Boolean(document.querySelector('.adventure-options [data-answer]'));
    });
    if (isProduct) return true;
    if (await page.$('.tabla1-action-scene')) {
      await completeTabla1ObjectAction(page);
      continue;
    }
    if (await page.$('.tabla1-commute-scene')) {
      await completeTabla1Commute(page);
      continue;
    }
    if (await page.$('.tabla1-scene')) {
      await completeTabla1Entry(page);
      continue;
    }
    const isOptional = await page.$eval('#btn-adventure-skip', (el) => !el.hidden).catch(() => false);
    if (isOptional) {
      await scrollAndClick(page, '#btn-adventure-skip');
      continue;
    }
    if (await page.$('.adventure-multiplication-representation-card')) {
      const validId = await page.evaluate(() => {
        const s = window.__multiploApp.getSessionRecovery();
        const p = s.plan.activities[s.state.activityIndex].payload;
        return p.options.find((o) => o.valid)?.id || p.options[0]?.id;
      });
      await scrollAndClick(page, `[data-b07-option="${validId}"]`);
      await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
      await scrollAndClick(page, '#btn-adventure-next');
      continue;
    }
    if (await page.$('.adventure-grouping-card')) {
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
          if (g >= 0) { await page.select('#adventure-grouping-group-select', String(g)); await scrollAndClick(page, '#adventure-grouping-plus'); }
        } else if (await page.$('#adventure-grouping-transfer')) {
          const src = counts.findIndex((c) => c > target.value);
          const dst = counts.findIndex((c) => c < target.value);
          if (src >= 0 && dst >= 0) { await page.select('#adventure-grouping-group-select', String(src)); await page.select('#adventure-grouping-transfer-target', String(dst)); await scrollAndClick(page, '#adventure-grouping-transfer'); }
        }
      }
      await scrollAndClick(page, '#adventure-grouping-check');
      await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
      await scrollAndClick(page, '#btn-adventure-next');
      continue;
    }
    if (await page.$('.adventure-repeated-sum-card')) {
      const solved = await page.evaluate(() => {
        const s = window.__multiploApp.getSessionRecovery();
        const p = s.plan.activities[s.state.activityIndex].payload;
        return { variant: p.variant, value: p.value, product: p.product, groups: p.groups };
      });
      if (solved.variant === 'construir') {
        for (let i = 0; i < (solved.groups || 1); i += 1) {
          await scrollAndClick(page, `[data-repeated-sum-term="${solved.value}"]`);
        }
        await scrollAndClick(page, '#adventure-repeated-sum-check');
      } else {
        const targetVal = solved.variant === 'asociar' ? solved.product : solved.value;
        await scrollAndClick(page, `[data-repeated-sum-answer="${targetVal}"]`);
      }
      await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
      await scrollAndClick(page, '#btn-adventure-next');
      continue;
    }
    const solved = await page.evaluate(() => {
      const s = window.__multiploApp?.getSessionRecovery?.();
      const act = s?.plan?.activities?.[s?.state?.activityIndex];
      return act?.payload?.answer ?? act?.payload?.value ?? act?.payload?.rule ?? null;
    });
    if (solved !== null) {
      const opt = await page.$(`#adventure-activity [data-series-option="${solved}"], #adventure-activity [data-pattern-option="${solved}"], #adventure-activity [data-answer="${solved}"]`);
      if (opt) { await opt.click(); await page.click('#btn-adventure-next'); continue; }
    }
    break;
  }
  return await page.evaluate(() => {
    const s = window.__multiploApp?.getSessionRecovery?.();
    const act = s?.plan?.activities?.[s?.state?.activityIndex];
    return act?.interaction === 'multiplication-choice-v1' && Boolean(document.querySelector('.adventure-options [data-answer]'));
  });
}

// Los MP3 globales de fase se prueban en una lección que todavía los usa.
// Mundo Manzana 1×1/1×2 no anuncia fases fuera del contenido visible.
export async function startEditorialPhaseFixture(page) {
  await page.evaluate(() => {
    const app = window.__multiploApp;
    const plan = app.getSessionRecovery().plan;
    const source = plan.activities.find((a) => a.interaction === 'multiplication-choice-v1');
    const phases = ['warming', 'practice', 'practice', 'practice', 'closing'];
    const activities = phases.map((phase, index) => {
      const payload = { ...source.payload };
      delete payload.world;
      delete payload.tabla1Stage;
      return { ...source, id: 'editorial-fixture-' + index, phase, index, payload, audio_id: 'adv_mult_choice_instruction' };
    });
    app.startAdventureWithPlan({ ...plan, activities, counts: { warming: 1, practice: 3, closing: 1 } });
  });
}
