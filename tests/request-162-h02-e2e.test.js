import { completeTabla1ObjectAction } from './e2e-tabla1-helper.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { advanceUntilProductActivity, completeTabla1Commute } from './e2e-tabla1-helper.js';
import {
  DETERMINISTIC_CHALLENGE_SEED,
  REQUIRED_VIEWPORTS,
  STAGING_API_ORIGIN,
  classifyNetworkRequest,
  evaluateAccessibleControl,
  evaluateViewportOverflow,
  formatNoAptoDiagnostic
} from './request-162-h02-helpers.js';

const ROOT_DIR = process.cwd();
const STAGING_URL = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '') || '';
const MODE = STAGING_URL ? 'staging' : 'local';
const USE_DETERMINISTIC_SEED = MODE === 'local' && process.env.REQ162_RANDOM_SEED !== '1';
const EVIDENCE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), `req162-h02-e2e-${process.pid}-`));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png'
};

function createStaticServer() {
  return http.createServer((request, response) => {
    const cleanPath = decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(ROOT_DIR, cleanPath);
    if (!file.startsWith(`${ROOT_DIR}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404);
      response.end();
      return;
    }
    const ext = path.extname(file).toLowerCase();
    response.writeHead(200, { 'content-type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

async function saveEvidenceScreenshot(page, name) {
  const filePath = path.join(EVIDENCE_DIR, `${name}.png`);
  await page.screenshot({ path: filePath, fullPage: true });
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
  console.log(`H02 E2E evidence: ${filePath} sha256=${sha256}`);
  return { filePath, sha256 };
}

async function attachNetworkGuard(page, baseUrl) {
  const forbiddenRequests = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const decision = classifyNetworkRequest(request.url(), {
      mode: MODE,
      baseUrl,
      stagingApiUrl: process.env.MULTIPLO_STAGING_API_URL || STAGING_API_ORIGIN
    });
    if (decision.allowed) {
      request.continue();
      return;
    }
    if (decision.forbidden) {
      forbiddenRequests.push({ url: request.url(), reason: decision.reason });
    }
    request.abort();
  });
  return forbiddenRequests;
}

async function installDeterministicBrowserShims(page, { deterministicSeed = true } = {}) {
  await page.evaluateOnNewDocument((seed, useSeed) => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new Error('audio-fallback'));
    if (useSeed && globalThis.crypto) {
      let counter = 0;
      const baseUuid = seed;
      globalThis.crypto.randomUUID = () => {
        counter += 1;
        return counter === 1 ? baseUuid : `00000000-0000-4000-8000-${String(counter).padStart(12, '0')}`;
      };
    }
  }, DETERMINISTIC_CHALLENGE_SEED, deterministicSeed);
}

async function assertResponsiveViewport(page, viewport, phaseLabel, tag) {
  await page.setViewport({
    width: viewport.width,
    height: viewport.height
  });
  const metrics = await page.evaluate(() => {
    const nextEl = document.getElementById('btn-adventure-next');
    const essentialSelectors = nextEl && !nextEl.hidden
      ? ['#btn-adventure-next', '#btn-adventure-exit', '#adventure-activity']
      : ['#btn-adventure-exit', '#adventure-activity'];
    const controls = essentialSelectors
      .map((selector) => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return {
          selector,
          label: el.getAttribute('aria-label') || el.textContent?.trim() || selector,
          visible: !el.hidden && style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0,
          left: rect.left,
          right: rect.right
        };
      })
      .filter(Boolean);
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      innerWidth: window.innerWidth,
      controls
    };
  });
  const check = evaluateViewportOverflow({ ...metrics, viewportName: `${viewport.name}(${viewport.width}x${viewport.height})` });
  if (!check.ok) {
    const shot = await saveEvidenceScreenshot(page, `no-apto-${tag}-${viewport.name}`);
    throw new Error(formatNoAptoDiagnostic({
      reason: check.diagnostic.replace(/^NO APTO:\s*/, ''),
      viewport: `${viewport.width}x${viewport.height}`,
      phase: phaseLabel,
      screenshotPath: shot.filePath,
      sha256: shot.sha256
    }));
  }
}

async function inspectFocusedElement(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body || el === document.documentElement) {
      return { isFocused: false, hasVisibleFocus: false, tagName: 'BODY', selector: 'body' };
    }
    const style = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const labelledBy = el.getAttribute('aria-labelledby');
    const ariaLabelledByText = labelledBy
      ? labelledBy.split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' ')
      : '';
    const outlineWidth = parseFloat(style.outlineWidth || '0');
    const hasOutline = style.outlineStyle !== 'none' && outlineWidth > 0;
    const hasShadow = style.boxShadow && style.boxShadow !== 'none';
    const matchesFocusVisible = (() => { try { return el.matches(':focus-visible'); } catch { return false; } })();
    return {
      isFocused: true,
      hasVisibleFocus: rect.width > 0 && rect.height > 0 && (hasOutline || hasShadow || matchesFocusVisible || el.tabIndex >= 0),
      tagName: el.tagName,
      id: el.id || '',
      selector: el.id ? `#${el.id}` : el.tagName.toLowerCase(),
      ariaLabel: el.getAttribute('aria-label') || '',
      ariaLabelledByText,
      textContent: el.textContent || '',
      title: el.getAttribute('title') || '',
      alt: el.getAttribute('alt') || ''
    };
  });
}

async function tabToSelector(page, selector, { maxTabs = 45, phaseLabel = 'inicio' } = {}) {
  for (let i = 0; i < maxTabs; i += 1) {
    await page.keyboard.press('Tab');
    const matched = await page.evaluate((sel) => {
      const target = document.querySelector(sel);
      return Boolean(target && document.activeElement === target);
    }, selector);
    if (matched) {
      const info = await inspectFocusedElement(page);
      const check = evaluateAccessibleControl(info);
      if (!check.ok) {
        const shot = await saveEvidenceScreenshot(page, `no-apto-focus-${phaseLabel}`);
        throw new Error(formatNoAptoDiagnostic({
          reason: check.diagnostic.replace(/^NO APTO:\s*/, ''),
          viewport: 'keyboard',
          phase: phaseLabel,
          screenshotPath: shot.filePath,
          sha256: shot.sha256
        }));
      }
      return check;
    }
  }
  const shot = await saveEvidenceScreenshot(page, `no-apto-tab-miss-${phaseLabel}`);
  throw new Error(formatNoAptoDiagnostic({
    reason: `no se pudo alcanzar ${selector} con Tab en ${maxTabs} pasos`,
    viewport: 'keyboard',
    phase: phaseLabel,
    screenshotPath: shot.filePath,
    sha256: shot.sha256
  }));
}

async function enterAdventureFromHome(page, { viaKeyboard = false } = {}) {
  const alreadyInAdventure = await page.$eval('#view-aventura', (el) => !el.hidden).catch(() => false);
  if (!alreadyInAdventure) {
    if (await page.$('#view-portada.view-active')) {
      await page.waitForSelector('#btn-cover-play:not([disabled])', { visible: true });
      if (viaKeyboard) {
        await tabToSelector(page, '#btn-cover-play', { phaseLabel: 'portada' });
        await page.keyboard.press('Enter');
      } else {
        await page.click('#btn-cover-play');
      }
    }
    await page.waitForSelector('#view-mapa.view-active #btn-world-apple', { visible: true });
    if (viaKeyboard) {
      await tabToSelector(page, '#btn-world-apple', { phaseLabel: 'mapa' });
      await page.keyboard.press('Enter');
    } else {
      await page.click('#btn-world-apple');
    }
  }
  await page.waitForSelector('#view-aventura.view-active');
}

async function readCheckpointCounts(page) {
  return page.evaluate(() => {
    const key = Object.keys(localStorage).find((item) => item.includes('checkpoint'));
    if (!key) return null;
    const data = JSON.parse(localStorage.getItem(key));
    return {
      phase: data.state?.phase,
      activityIndex: data.state?.activityIndex,
      evidenceCount: Array.isArray(data.state?.evidence) ? data.state.evidence.length : 0,
      interactionsCount: Array.isArray(data.state?.confirmedInteractions) ? data.state.confirmedInteractions.length : 0
    };
  });
}

async function solveVisibleActivity(page, { failFirst = false, useHint = false, skipIfOptional = true } = {}) {
  const isOptional = await page.$eval('#btn-adventure-skip', (el) => !el.hidden);
  if (isOptional && skipIfOptional) {
    const helpBtn = await page.$('#btn-adventure-challenge-help');
    if (helpBtn) {
      await page.click('#btn-adventure-challenge-help');
      await page.waitForSelector('.adventure-challenge-help');
    }
    await page.click('#btn-adventure-skip');
    return { skippedOptional: true };
  }

  const kind = await page.evaluate(() => {
    if (document.querySelector('.mm-series')) return 'mundo-manzana-series';
    if (document.querySelector('.tabla1-action-scene')) return 'tabla-1-object-action';
    if (document.querySelector('.tabla1-commute-scene')) return 'tabla-1-commute';
    if (document.querySelector('.tabla1-scene')) return 'tabla-1-scene';
    if (document.querySelector('.adventure-grouping-card')) return 'grouping';
    if (document.querySelector('.adventure-multiplication-representation-card')) return 'b07';
    if (document.querySelector('.adventure-pattern-card')) return 'pattern';
    if (document.querySelector('.adventure-series')) return 'series';
    if (document.querySelector('.adventure-repeated-sum-card')) return 'repeated-sum';
    if (document.querySelector('.adventure-memory-card')) return 'memory';
    if (document.querySelector('.adventure-options [data-answer]')) return 'product';
    return 'unknown';
  });

  if (kind === 'mundo-manzana-series') {
    const value = await page.$eval('.mm-series-line', (el) => {
      const cells = [...el.children];
      const hole = cells.findIndex(cell => cell.classList.contains('mm-series-gap'));
      const i = hole === 1 ? 2 : 1;
      const first = Number(cells[0].textContent);
      return String(first + hole * (Number(cells[i].textContent) - first) / i);
    });
    for (const digit of value) await page.click('[data-mm-digit="' + digit + '"]');
    await page.click('#btn-adventure-next');
    await page.waitForSelector('.mm-series[data-celebration]');
    return { kind, skippedOptional: false };
  }

  if (kind === 'tabla-1-object-action') {
    await completeTabla1ObjectAction(page);
    return { kind, skippedOptional: false, advancedBySelf: true };
  }

  if (kind === 'tabla-1-commute') {
    await completeTabla1Commute(page);
    return { kind, skippedOptional: false, advancedBySelf: true };
  }

  if (kind === 'tabla-1-scene') {
    await page.waitForSelector('.tabla1-scene[data-phase="repartir"]');
    await page.click('[data-tabla1-token="0"]');
    await page.click('[data-tabla1-token="0"]');
    await page.waitForSelector('#tabla1-next-elegir');
    await page.click('#tabla1-next-elegir');
    await page.waitForSelector('.tabla1-scene[data-phase="elegir"]');
    for (let i = 0; i < 4; i += 1) await page.click(`[data-tabla1-choice="${i}"]`);
    if (failFirst) {
      await page.click('#tabla1-elegir-submit');
      await page.waitForSelector('#tabla1-feedback');
    }
    await page.click('[data-tabla1-choice="4"]');
    await page.click('#tabla1-elegir-submit');
    await page.waitForSelector('#tabla1-elegir-eq');
    await page.click('#tabla1-elegir-submit');
    await page.waitForSelector('.tabla1-scene[data-phase="conectar"]');
    await page.click('[data-tabla1-op="4 × 1"]');
    await page.waitForSelector('.tabla1-scene[data-phase="celebrar"]');
    await page.click('#tabla1-finish');
    await page.waitForFunction(() => !document.querySelector('.tabla1-scene:not(.tabla1-commute-scene)'));
    return { kind, skippedOptional: false, advancedBySelf: true };
  }

  if (kind === 'product') {
    const { correct, wrong } = await page.evaluate(() => {
      const op = document.querySelector('.adventure-operation')?.textContent || '';
      const match = op.match(/(\d+)\s*[×x]\s*(\d+)/);
      const product = match ? Number(match[1]) * Number(match[2]) : NaN;
      const buttons = [...document.querySelectorAll('.adventure-options [data-answer]')];
      return {
        correct: buttons.find((b) => Number(b.dataset.answer) === product)?.dataset.answer || '',
        wrong: buttons.find((b) => Number(b.dataset.answer) !== product)?.dataset.answer || ''
      };
    });
    assert.ok(correct, 'Debe existir una opción correcta visible');
    if (failFirst && wrong) {
      await page.click(`.adventure-options [data-answer="${wrong}"]`);
      await page.waitForSelector('.adventure-feedback.feedback-retry');
      if (useHint) {
        await page.click(`.adventure-options [data-answer="${wrong}"]`);
        await page.waitForSelector('#btn-adventure-c02-hint');
        await page.click('#btn-adventure-c02-hint');
        await page.waitForSelector('.c02-hint');
      }
    }
    await page.click(`.adventure-options [data-answer="${correct}"]`);
    await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
    return { kind, skippedOptional: false };
  }

  if (kind === 'b07') {
    const { correct, wrong } = await page.evaluate(() => {
      const repText = document.querySelector('.adventure-groups-representation')?.textContent || '';
      const promptText = document.querySelector('.adventure-prompt')?.textContent || '';
      const buttons = [...document.querySelectorAll('.adventure-options [data-answer]')];
      let targetProduct = NaN;
      const repMatch = repText.match(/(\d+)\s+(?:grupos?|groups?)\s+(?:de|of)\s+(\d+)/i);
      if (repMatch) {
        targetProduct = Number(repMatch[1]) * Number(repMatch[2]);
      } else {
        const prodMatch = promptText.match(/(\d+)/);
        if (prodMatch) targetProduct = Number(prodMatch[1]);
      }
      const parseExpr = (text) => {
        const m = text.match(/(\d+)\s*[×x]\s*(\d+)/);
        return m ? Number(m[1]) * Number(m[2]) : NaN;
      };
      const matchBtn = buttons.find((b) => parseExpr(b.textContent) === targetProduct);
      const wrongBtn = buttons.find((b) => parseExpr(b.textContent) !== targetProduct);
      return {
        correct: matchBtn?.dataset.answer || buttons[0]?.dataset.answer || '',
        wrong: wrongBtn?.dataset.answer || ''
      };
    });
    if (failFirst && wrong) {
      await page.click(`.adventure-options [data-answer="${wrong}"]`);
      await page.waitForSelector('.adventure-feedback.feedback-retry');
    }
    await page.click(`.adventure-options [data-answer="${correct}"]`);
    await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
    return { kind, skippedOptional: false };
  }

  if (kind === 'grouping') {
    const info = await page.evaluate(() => {
      const card = document.querySelector('.adventure-grouping-card');
      const targetText = document.getElementById('adventure-grouping-target')?.textContent || '';
      const nums = (targetText.match(/\d+/g) || []).map(Number);
      const variant = card?.dataset.groupingVariant || card?.dataset.variant || 'construir';
      const groups = variant === 'redistribuir' ? (nums[1] || 1) : (nums[0] || 1);
      const size = variant === 'redistribuir' ? (nums[2] || 1) : (nums[1] || 1);
      return { variant, groups, size };
    });

    if (info.variant === 'redistribuir') {
      for (let step = 0; step < info.groups * info.size + 4; step += 1) {
        const counts = await page.$$eval('#adventure-grouping-array .grouping-group', (nodes) => nodes.map((n) => n.querySelectorAll('.object-img').length));
        const source = counts.findIndex((c) => c > info.size);
        const target = counts.findIndex((c) => c < info.size);
        if (source < 0 || target < 0) break;
        await page.select('#adventure-grouping-group-select', String(source));
        await page.select('#adventure-grouping-transfer-target', String(target));
        await page.click('#adventure-grouping-transfer');
      }
    } else {
      for (let g = 0; g < info.groups; g += 1) {
        await page.select('#adventure-grouping-group-select', String(g));
        const currentCount = await page.$eval('#adventure-grouping-items', (el) => Number(el.textContent));
        for (let c = currentCount; c < info.size; c += 1) {
          await page.click('#adventure-grouping-plus');
        }
        for (let c = currentCount; c > info.size; c -= 1) {
          await page.click('#adventure-grouping-minus');
        }
      }
    }
    await page.click('#adventure-grouping-check');
    await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
    return { kind, skippedOptional: false };
  }

  if (kind === 'pattern') {
    const answerSelector = await page.evaluate(() => {
      const card = document.querySelector('.adventure-pattern-card');
      const variant = card?.dataset.variant;
      const seqText = document.querySelector('.adventure-pattern-sequence')?.textContent || '';
      const rawTerms = seqText.split(',').map((s) => s.trim());
      const numeric = rawTerms.map((t) => (t === '□' ? null : Number(t)));
      let step = 1;
      for (let i = 0; i < numeric.length - 1; i += 1) {
        if (numeric[i] !== null && numeric[i + 1] !== null) {
          step = numeric[i + 1] - numeric[i];
          break;
        }
      }
      if (step === 1 && numeric[0] !== null && numeric[2] !== null) {
        step = (numeric[2] - numeric[0]) / 2;
      }
      if (variant === 'recognize-rule') {
        const buttons = [...document.querySelectorAll('.adventure-options [data-pattern-rule]')];
        const match = buttons.find((b) => new RegExp(`\\b${Math.abs(step)}\\b`).test(b.textContent));
        return match ? `[data-pattern-rule="${match.dataset.patternRule}"]` : '[data-pattern-rule]';
      }
      const gapIndex = numeric.indexOf(null);
      const expected = gapIndex > 0 && numeric[gapIndex - 1] !== null
        ? numeric[gapIndex - 1] + step
        : numeric[gapIndex + 1] - step;
      return `[data-pattern-answer="${expected}"]`;
    });
    await page.click(answerSelector);
    await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
    return { kind, skippedOptional: false };
  }

  if (kind === 'series') {
    const asc = await page.$('[data-series-answer]');
    if (asc) {
      const answer = await page.evaluate(() => {
        const nodes = [...document.querySelectorAll('.adventure-series > *')];
        const terms = nodes.map((n) => (n.classList.contains('adventure-series-term') ? Number(n.textContent) : null));
        let step = 1;
        for (let i = 0; i < terms.length - 1; i += 1) {
          if (terms[i] !== null && terms[i + 1] !== null) {
            step = terms[i + 1] - terms[i];
            break;
          }
        }
        const gap = terms.indexOf(null);
        return gap > 0 && terms[gap - 1] !== null ? terms[gap - 1] + step : terms[gap + 1] - step;
      });
      await page.click(`[data-series-answer="${answer}"]`);
    } else {
      for (let pass = 0; pass < 25; pass += 1) {
        const swapIndex = await page.evaluate(() => {
          const vals = [...document.querySelectorAll('[data-series-index]')].map((b) => Number(b.textContent));
          return vals.findIndex((v, i) => i < vals.length - 1 && v < vals[i + 1]);
        });
        if (swapIndex < 0) break;
        const moveRight = await page.$$('.adventure-series-item');
        const rightBtn = await moveRight[swapIndex].$('.btn-series-move:last-child');
        await rightBtn.click();
      }
      await page.click('.adventure-series-check');
    }
    await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
    return { kind, skippedOptional: false };
  }

  if (kind === 'repeated-sum') {
    const checkBtn = await page.$('#adventure-repeated-sum-check');
    if (checkBtn) {
      const { groups, value } = await page.evaluate(() => {
        const text = document.querySelector('.adventure-repeated-sum-card .adventure-operation')?.textContent || '';
        const nums = (text.match(/\d+/g) || []).map(Number);
        const g = nums[0] || 2;
        const total = nums[1] || g;
        return { groups: g, value: Math.round(total / g) };
      });
      for (let i = 0; i < groups; i += 1) {
        await page.click(`[data-repeated-sum-term="${value}"]`);
      }
      await page.click('#adventure-repeated-sum-check');
    } else {
      const answer = await page.evaluate(() => {
        const op = document.querySelector('.adventure-repeated-sum-card .adventure-operation')?.textContent || '';
        const [lhs, rhs] = op.split('=').map((s) => s.trim());
        const total = Number(rhs);
        const parts = lhs.split('+').map((s) => s.trim());
        if (parts.includes('___')) {
          const known = parts.find((p) => p !== '___');
          return Number(known);
        }
        return total;
      });
      await page.click(`[data-repeated-sum-answer="${answer}"]`);
    }
    await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
    return { kind, skippedOptional: false };
  }

  if (kind === 'memory') {
    const parseMemoryValue = (text) => {
      const clean = String(text || '').replace(/\s+/g, ' ').trim();
      const mult = clean.match(/(\d+)\s*[×x]\s*(\d+)/);
      if (mult) return Number(mult[1]) * Number(mult[2]);
      const groups = clean.match(/(\d+)\s+grupos?\s+de\s+(\d+)/i);
      if (groups) return Number(groups[1]) * Number(groups[2]);
      const eq = clean.match(/=\s*(\d+)\s*$/);
      if (eq) return Number(eq[1]);
      const num = clean.match(/^\s*(\d+)\s*$/);
      if (num) return Number(num[1]);
      return clean;
    };

    const known = new Map();
    for (let turn = 0; turn < 32; turn += 1) {
      const nextReady = await page.evaluate(() => !document.getElementById('btn-adventure-next')?.disabled);
      if (nextReady) break;

      const cards = await page.$$eval('.adventure-memory-tile', (nodes) => nodes.map((n) => ({
        id: n.dataset.memoryCard,
        resolved: n.classList.contains('is-resolved'),
        disabled: n.disabled
      })));
      const unresolved = cards.filter((c) => !c.resolved && !c.disabled);
      if (unresolved.length < 2) break;

      const first = unresolved.find((c) => !known.has(c.id)) || unresolved[0];
      await page.click(`[data-memory-card="${first.id}"]`);
      const firstText = await page.$eval(`[data-memory-card="${first.id}"]`, (el) => el.textContent || '');
      const firstVal = parseMemoryValue(firstText);
      known.set(first.id, firstVal);

      const match = unresolved.find((c) => c.id !== first.id && known.get(c.id) === firstVal);
      const second = match || unresolved.find((c) => c.id !== first.id && !known.has(c.id)) || unresolved.find((c) => c.id !== first.id);
      await page.click(`[data-memory-card="${second.id}"]`);
    }
    await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);
    return { kind, skippedOptional: false };
  }

  throw new Error(`NO APTO: tipo de actividad no reconocido en el DOM (${kind})`);
}

let sharedLocalServer = null;
let sharedBaseUrl = STAGING_URL;
let sharedBrowser = null;

test.before(async () => {
  if (!STAGING_URL) {
    sharedLocalServer = createStaticServer();
    await new Promise((resolve) => sharedLocalServer.listen(0, '127.0.0.1', resolve));
    sharedBaseUrl = `http://127.0.0.1:${sharedLocalServer.address().port}`;
  }
  sharedBrowser = await puppeteer.launch({
    executablePath: chromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });
});

test.after(async () => {
  if (sharedBrowser) await sharedBrowser.close();
  if (sharedLocalServer) await new Promise((resolve) => sharedLocalServer.close(resolve));
});

test('Request #162 H02 E2E (positiva): tres fases desde Inicio/Jugar, ayuda, reto opcional, recarga parcial y responsive 360/768/1280', async (t) => {
  const baseUrl = sharedBaseUrl;
  const context = await sharedBrowser.createBrowserContext();
  const page = await context.newPage();
  t.after(async () => {
    await context.close();
  });

  const forbiddenRequests = await attachNetworkGuard(page, baseUrl);
  await installDeterministicBrowserShims(page, { deterministicSeed: USE_DETERMINISTIC_SEED });
  await page.setViewport({ width: 360, height: 800 });

  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });

  await page.evaluate(() => {
    localStorage.setItem('multiplo_tabla1_coverage_v1_guest', JSON.stringify({
      version: 1,
      namespace: 'guest',
      introCompleted: true,
      commuteCompleted: true,
      coveredFactors: []
    }));
  });
  await enterAdventureFromHome(page);

  const visitedPhases = new Set();
  let reloadedPartial = false;
  let skippedOptionalCount = 0;

  for (let step = 0; step < 32; step += 1) {
    const finActive = await page.$eval('#view-fin', (el) => el.classList.contains('view-active'));
    if (finActive) break;

    const phaseLabel = await page.$eval('#adventure-phase-label', (el) => el.textContent.trim());
    visitedPhases.add(phaseLabel);

    if (step === 0) {
      for (const viewport of REQUIRED_VIEWPORTS) {
        await assertResponsiveViewport(page, viewport, phaseLabel, `step0-${viewport.name}`);
      }
      await page.setViewport({ width: 360, height: 800 });
      await saveEvidenceScreenshot(page, 'h02-warming-mobile');
    }

    if (step >= 1 && !reloadedPartial && !(await page.$('.tabla1-commute-scene'))) {
      const hasGrouping = Boolean(await page.$('.adventure-grouping-card'));
      if (hasGrouping) {
        const plusBtn = await page.$('#adventure-grouping-plus:not([disabled])');
        const transferBtn = await page.$('#adventure-grouping-transfer:not([disabled])');
        if (plusBtn) await plusBtn.click();
        else if (transferBtn) await transferBtn.click();
        await page.click('#adventure-grouping-check');
      }
      const before = await readCheckpointCounts(page);
      assert.ok(before, 'Debe existir checkpoint local antes de recargar');
      await saveEvidenceScreenshot(page, 'h02-partial-before-reload');

      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.evaluate(() => {
    localStorage.setItem('multiplo_tabla1_coverage_v1_guest', JSON.stringify({
      version: 1,
      namespace: 'guest',
      introCompleted: true,
      commuteCompleted: true,
      coveredFactors: []
    }));
  });
  await enterAdventureFromHome(page);

      const after = await readCheckpointCounts(page);
      assert.equal(after.activityIndex, before.activityIndex, 'La recarga conserva el índice parcial');
      assert.equal(after.phase, before.phase, 'La recarga conserva la fase');
      assert.equal(after.evidenceCount, before.evidenceCount, 'La recarga no duplica evidencia');
      assert.equal(after.interactionsCount, before.interactionsCount, 'La recarga no duplica interacciones');
      reloadedPartial = true;

      for (const viewport of REQUIRED_VIEWPORTS) {
        await assertResponsiveViewport(page, viewport, phaseLabel, `recovered-${viewport.name}`);
      }
      await page.setViewport({ width: 360, height: 800 });
    }

    const result = await solveVisibleActivity(page, {
      failFirst: step === 0,
      useHint: step === 0,
      skipIfOptional: true
    });

    if (result.skippedOptional || result.advancedBySelf) {
      if (result.skippedOptional) skippedOptionalCount += 1;
      await page.waitForFunction(() => document.querySelector('#view-aventura.view-active') || document.querySelector('#view-fin.view-active'));
      continue;
    }

    await page.click('#btn-adventure-next');
    await page.waitForFunction(() => document.querySelector('#view-aventura.view-active') || document.querySelector('#view-fin.view-active'));
  }

  assert.equal(await page.$eval('#view-fin', (el) => el.classList.contains('view-active')), true, 'Debe completar Aventura y llegar a Fin');
  assert.ok(visitedPhases.size >= 3, `Debe recorrer las tres fases (calentamiento, entrenamiento, estiramiento); vistas: ${[...visitedPhases].join(', ')}`);
  assert.equal(reloadedPartial, true, 'Debe haber validado recarga de estado parcial');
  if (USE_DETERMINISTIC_SEED) {
    assert.equal(skippedOptionalCount, 1, 'Debe omitir únicamente un reto opcional en entrenamiento');
  }
  await saveEvidenceScreenshot(page, 'h02-adventure-completed');
  assert.deepEqual(forbiddenRequests, [], `Tráfico prohibido detectado: ${JSON.stringify(forbiddenRequests)}`);
});

test('Request #162 H02 E2E (teclado): recorrido por teclado con foco observable, nombres accesibles y recarga usable', async (t) => {
  const baseUrl = sharedBaseUrl;
  const context = await sharedBrowser.createBrowserContext();
  const page = await context.newPage();
  t.after(async () => {
    await context.close();
  });

  const forbiddenRequests = await attachNetworkGuard(page, baseUrl);
  await installDeterministicBrowserShims(page, { deterministicSeed: USE_DETERMINISTIC_SEED });
  await page.setViewport({ width: 1280, height: 800 });

  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });

  await enterAdventureFromHome(page, { viaKeyboard: true });

  if (await page.$('.tabla1-scene')) {
    await tabToSelector(page, '[data-tabla1-token="0"]', { phaseLabel: 'tabla1-repartir-1' });
    await page.keyboard.press('Enter');
    await tabToSelector(page, '[data-tabla1-token="0"]', { phaseLabel: 'tabla1-repartir-2' });
    await page.keyboard.press('Enter');
    await tabToSelector(page, '#tabla1-next-elegir', { phaseLabel: 'tabla1-repartir-continuar' });
    await page.keyboard.press('Enter');
    await page.waitForSelector('.tabla1-scene[data-phase="elegir"]');
    for (let i = 0; i < 5; i += 1) {
      await tabToSelector(page, `[data-tabla1-choice="${i}"]`, { phaseLabel: `tabla1-elegir-${i}` });
      await page.keyboard.press('Enter');
    }
    await tabToSelector(page, '#tabla1-elegir-submit', { phaseLabel: 'tabla1-elegir-listo' });
    await page.keyboard.press('Enter');
    await page.waitForSelector('#tabla1-elegir-eq');
    await tabToSelector(page, '#tabla1-elegir-submit', { phaseLabel: 'tabla1-elegir-continuar' });
    await page.keyboard.press('Enter');
    await page.waitForSelector('.tabla1-scene[data-phase="conectar"]');
    await tabToSelector(page, '[data-tabla1-op="4 × 1"]', { phaseLabel: 'tabla1-conectar-4x1' });
    await page.keyboard.press('Enter');
    await page.waitForSelector('.tabla1-scene[data-phase="celebrar"]');
    await tabToSelector(page, '#tabla1-finish', { phaseLabel: 'tabla1-celebrar-terminar' });
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !document.querySelector('.tabla1-scene:not(.tabla1-commute-scene)'));
    await advanceUntilProductActivity(page);
  }

  const correctSelector = await page.evaluate(() => {
    if (document.querySelector('.tabla1-action-scene [data-action-add="1"]')) {
      return '.tabla1-action-scene [data-action-add="1"]';
    }
    const s = window.__multiploApp?.getSessionRecovery?.();
    const act = s?.plan?.activities?.[s?.state?.activityIndex];
    const validOpt = act?.payload?.options?.find((o) => typeof o === 'object' && o.valid);
    if (validOpt) return `.adventure-options [data-answer="${validOpt.id}"]`;
    const op = document.querySelector('.adventure-operation')?.textContent || '';
    const match = op.match(/(\d+)\s*[×x]\s*(\d+)/);
    const product = match ? Number(match[1]) * Number(match[2]) : NaN;
    const btn = [...document.querySelectorAll('.adventure-options [data-answer]')].find((b) => Number(b.dataset.answer) === product);
    return btn ? `.adventure-options [data-answer="${btn.dataset.answer}"]` : '.adventure-options [data-answer]';
  });

  const focusedOption = await tabToSelector(page, correctSelector, { phaseLabel: 'calentamiento-teclado' });
  assert.ok(focusedOption.accessibleName.length > 0);
  await page.keyboard.press('Space');
  await page.waitForFunction(() => !document.getElementById('btn-adventure-next')?.disabled);

  await tabToSelector(page, '#btn-adventure-next', { phaseLabel: 'calentamiento-continuar' });
  await page.keyboard.press('Enter');

  await page.waitForFunction(() => document.querySelector('.adventure-grouping-card') || document.querySelector('#adventure-activity'));
  await tabToSelector(page, '#btn-adventure-exit', { phaseLabel: 'entrenamiento-teclado' });
  await saveEvidenceScreenshot(page, 'h02-keyboard-desktop');

  await page.reload({ waitUntil: 'domcontentloaded' });
  await enterAdventureFromHome(page, { viaKeyboard: true });

  const exitFocusAfterReload = await tabToSelector(page, '#btn-adventure-exit', { phaseLabel: 'entrenamiento-post-recarga' });
  assert.ok(exitFocusAfterReload.accessibleName.length > 0);
  assert.deepEqual(forbiddenRequests, []);
});

test('Request #162 H02 E2E (negativa): impide omitir o avanzar actividad obligatoria y rechaza tráfico prohibido', async (t) => {
  const baseUrl = sharedBaseUrl;
  const context = await sharedBrowser.createBrowserContext();
  const page = await context.newPage();
  t.after(async () => {
    await context.close();
  });

  const forbiddenRequests = await attachNetworkGuard(page, baseUrl);
  await installDeterministicBrowserShims(page, { deterministicSeed: USE_DETERMINISTIC_SEED });
  await page.setViewport({ width: 360, height: 800 });

  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('multiplo_tabla1_coverage_v1_guest', JSON.stringify({
      version: 1,
      namespace: 'guest',
      introCompleted: true,
      commuteCompleted: true,
      coveredFactors: []
    }));
  });
  await enterAdventureFromHome(page);

  assert.equal(await page.$eval('#btn-adventure-skip', (el) => el.hidden), true, 'Actividad obligatoria oculta Omitir reto');
  assert.equal(await page.$eval('#btn-adventure-next', (el) => el.disabled), true, 'Actividad obligatoria bloquea Continuar');
  assert.equal(await page.$eval('#btn-adventure-next', (el) => el.hidden), true, 'Continuar permanece oculto mientras la pregunta está pendiente');

  const before = await readCheckpointCounts(page);
  assert.equal(await page.evaluate(() => window.__multiploApp.advanceAdventure()), false, 'No avanza sin respuesta válida');
  const after = await readCheckpointCounts(page);
  assert.equal(after.activityIndex, before.activityIndex, 'No avanza sin respuesta válida');
  assert.equal(after.evidenceCount, before.evidenceCount, 'No registra evidencia ficticia');

  const blockedResults = await page.evaluate(async (mode) => {
    const targets = mode === 'staging'
      ? ['http://localhost:8080/', 'https://pilopia.com/multiplo/', 'https://api.pilopia.com/health']
      : ['http://192.168.0.194:8101/', 'https://pilopia.com/multiplo/', 'https://api.pilopia.com/health'];
    const outcomes = [];
    for (const url of targets) {
      try {
        await fetch(url);
        outcomes.push({ url, blocked: false });
      } catch {
        outcomes.push({ url, blocked: true });
      }
    }
    return outcomes;
  }, MODE);

  assert.ok(blockedResults.every((entry) => entry.blocked === true), 'Todo tráfico prohibido debe ser bloqueado');
  assert.equal(forbiddenRequests.length, 3, 'El interceptor debe registrar los 3 intentos de tráfico prohibido');
});
