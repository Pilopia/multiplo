import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { completeTabla1Entry, advanceUntilProductActivity } from './e2e-tabla1-helper.js';
import {
  EDITORIAL_AUDIO_ROOT,
  EDITORIAL_LOCALES,
  EDITORIAL_LOCALE_MANIFESTS,
  EDITORIAL_MANIFEST,
  EFFECT_AUDIO_FILES,
  FOLA_WAV_PATTERN,
  NUMBER_NARRATION_PATTERN,
  STAGING_API_ORIGIN,
  buildPagesArtifact,
  classifyNetworkRequest,
  evaluateFullAudioQaReport,
  evaluateLocaleAudioQaReport,
  validateServedEditorialManifests,
  validateUniqueAudioPackage
} from './request-163-h03-audio-qa-helpers.js';

const ROOT_DIR = process.cwd();
const PAGES_DIR = path.join(ROOT_DIR, 'dist', 'pages');
const STAGING_URL = process.env.MULTIPLO_STAGING_URL?.replace(/\/+$/, '') || '';
const MODE = STAGING_URL ? 'staging' : 'local';
const EVIDENCE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), `req163-h03-e2e-${process.pid}-`));
let sharedPkgSummary = null;
let sharedHttpServer = null;
let sharedBrowser = null;
let sharedBaseUrl = '';

before(async () => {
  if (MODE === 'local') {
    sharedPkgSummary = buildPagesArtifact({ root: ROOT_DIR, output: PAGES_DIR });
    const localPkgValidation = validateUniqueAudioPackage({ artifactRoot: PAGES_DIR });
    assert.equal(localPkgValidation.ok, true, localPkgValidation.diagnostics.join('; '));
    sharedHttpServer = createStaticArtifactServer(PAGES_DIR);
    await new Promise((resolve) => sharedHttpServer.listen(0, '127.0.0.1', resolve));
    sharedBaseUrl = `http://127.0.0.1:${sharedHttpServer.address().port}`;
  } else {
    sharedBaseUrl = STAGING_URL;
  }
  sharedBrowser = await puppeteer.launch({
    executablePath: chromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required']
  });
});

after(async () => {
  if (sharedBrowser) await sharedBrowser.close();
  if (sharedHttpServer) await new Promise((resolve) => sharedHttpServer.close(resolve));
});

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

function createStaticArtifactServer(artifactRoot) {
  return http.createServer((request, response) => {
    const cleanPath = decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(artifactRoot, cleanPath);
    if (!file.startsWith(`${artifactRoot}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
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
  console.log(`H03 E2E evidence: ${filePath} sha256=${sha256}`);
  return { filePath, sha256 };
}

function parseEditorialAudioInfo(url) {
  const match = String(url || '').match(/assets\/audio\/editorial\/(es-419|pt-BR|en-US)\/([^/?#]+)\.mp3(?:[?#]|$)/);
  if (!match) return null;
  const [, locale, audioId] = match;
  return {
    locale,
    audio_id: audioId,
    relativePath: `${locale}/${audioId}.mp3`
  };
}

function classifyAudioCategory(audioId) {
  if (audioId === 'adv_warmup_01') return 'entry';
  if (audioId.startsWith('adv_retry_') || audioId.startsWith('adv_success_')) return 'feedback';
  if (audioId.endsWith('_instruction')) return 'instruction';
  return 'other';
}

async function installPassiveAudioTelemetry(page) {
  await page.evaluateOnNewDocument(() => {
    window.__req163AudioTelemetry = [];
    const originalPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function patchedPlay(...args) {
      const src = this.currentSrc || this.src || '';
      const record = {
        src,
        readyState: Number(this.readyState || 0),
        duration: Number.isFinite(this.duration) ? this.duration : 0,
        currentTime: Number(this.currentTime || 0),
        playedRanges: this.played ? this.played.length : 0,
        playingEvent: false,
        endedEvent: false,
        playResolved: false,
        playRejected: false,
        error: null
      };
      window.__req163AudioTelemetry.push(record);

      const syncMetrics = () => {
        record.readyState = Math.max(record.readyState, Number(this.readyState || 0));
        if (Number.isFinite(this.duration) && this.duration > 0) {
          record.duration = this.duration;
        }
        record.currentTime = Math.max(record.currentTime, Number(this.currentTime || 0));
        if (this.played) {
          record.playedRanges = Math.max(record.playedRanges, this.played.length);
        }
      };

      const onPlaying = () => {
        record.playingEvent = true;
        syncMetrics();
      };
      const onEnded = () => {
        record.endedEvent = true;
        syncMetrics();
      };
      const onError = () => {
        record.error = this.error ? `media-error-${this.error.code}` : 'media-error';
      };

      this.addEventListener('loadeddata', syncMetrics);
      this.addEventListener('canplay', syncMetrics);
      this.addEventListener('timeupdate', syncMetrics);
      this.addEventListener('playing', onPlaying);
      this.addEventListener('ended', onEnded);
      this.addEventListener('error', onError);

      const playPromise = originalPlay.apply(this, args);
      if (playPromise && typeof playPromise.then === 'function') {
        return playPromise.then(
          (value) => {
            record.playResolved = true;
            syncMetrics();
            return value;
          },
          (err) => {
            record.playRejected = true;
            record.error = err?.message || 'play-rejected';
            syncMetrics();
            throw err;
          }
        );
      }
      record.playResolved = true;
      syncMetrics();
      return playPromise;
    };
  });
}

async function decodeMp3InBrowser(page, url) {
  return page.evaluate(async (targetUrl) => {
    try {
      const response = await fetch(targetUrl);
      if (!response.ok) {
        return { ok: false, status: response.status, error: `http-${response.status}` };
      }
      const buffer = await response.arrayBuffer();
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        return { ok: false, status: response.status, error: 'audio-context-unavailable' };
      }
      const ctx = new AudioCtx();
      try {
        const audioBuffer = await ctx.decodeAudioData(buffer);
        return {
          ok: audioBuffer.duration > 0 && audioBuffer.numberOfChannels > 0,
          status: response.status,
          decodedDuration: audioBuffer.duration,
          sampleRate: audioBuffer.sampleRate
        };
      } finally {
        await ctx.close().catch(() => {});
      }
    } catch (err) {
      return { ok: false, status: 0, error: err?.message || 'decode-failed' };
    }
  }, url);
}

async function enterAdventureViaUi(page, baseUrl, locale) {
  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#language-selector-header select.language-selector');
  await page.select('#language-selector-header select.language-selector', locale);
  await page.waitForSelector('#btn-start-game:not([hidden]):not([disabled])');
  await page.click('#btn-start-game');
  await page.waitForFunction(() => {
    const welcomeBtn = document.querySelector('#btn-welcome-continue');
    const adventureBtn = document.querySelector('#btn-adventure-start');
    return (welcomeBtn && !welcomeBtn.hidden) || (adventureBtn && !adventureBtn.hidden);
  });
  await page.waitForSelector('#btn-welcome-continue:not([hidden])');
  await page.click('#btn-welcome-continue');
  await page.waitForSelector('#view-aventura.view-active');
}

async function waitForTelemetryRecord(page, { locale, category, timeoutMs = 10000 }) {
  try {
    await page.waitForFunction(
      (targetLocale, targetCategory) => {
        const list = window.__req163AudioTelemetry || [];
        return list.some((item) => {
          const match = String(item.src || '').match(/assets\/audio\/editorial\/(es-419|pt-BR|en-US)\/([^/?#]+)\.mp3/);
          if (!match || match[1] !== targetLocale) return false;
          const audioId = match[2];
          const isEntry = audioId === 'adv_warmup_01';
          const isInstruction = audioId.endsWith('_instruction');
          const isFeedback = audioId.startsWith('adv_retry_') || audioId.startsWith('adv_success_');
          const cat = isEntry ? 'entry' : isInstruction ? 'instruction' : isFeedback ? 'feedback' : 'other';
          if (cat !== targetCategory) return false;
          return item.error || (item.readyState >= 2 && item.duration > 0 && (item.playingEvent || item.endedEvent || item.currentTime > 0));
        });
      },
      { timeout: timeoutMs },
      locale,
      category
    );
  } catch (err) {
    const debug = await page.evaluate(() => ({
      telemetry: window.__req163AudioTelemetry,
      soundEnabled: window.__multiploApp?.guide?.soundEnabled,
      hasGesture: window.__multiploApp?.guide?._hasUserGesture,
      activeNarrationId: window.__multiploApp?.guide?.activeNarrationId,
      lastInstruction: window.__multiploApp?.guide?.lastInstruction,
      lastNarration: window.__multiploApp?.guide?.lastNarration?.clip,
      audioStatus: document.getElementById('audio-status')?.textContent,
      activityHtml: document.getElementById('adventure-activity')?.innerHTML?.slice(0, 400),
      guidance: document.getElementById('adventure-guidance')?.textContent
    })).catch(() => ({}));
    throw new Error(`Timeout esperando telemetría ${locale}/${category}: ${err.message}\nDebug: ${JSON.stringify(debug)}`);
  }
}

async function waitForEntryAudioEnded(page, locale, timeoutMs = 10000) {
  await page.waitForFunction(
    (targetLocale) => {
      const list = window.__req163AudioTelemetry || [];
      return list.some((item) => (
        String(item.src || '').includes(`assets/audio/editorial/${targetLocale}/adv_warmup_01.mp3`)
        && (item.endedEvent || item.error)
      ));
    },
    { timeout: timeoutMs },
    locale
  );
}

async function interactWithAdventureOptions(page) {
  await page.waitForSelector('#adventure-activity [data-answer]');
  const optionValues = await page.$$eval('#adventure-activity [data-answer]', (buttons) =>
    buttons.map((btn) => btn.getAttribute('data-answer'))
  );
  assert.ok(optionValues.length >= 2, 'La actividad debe presentar al menos 2 opciones visibles [data-answer].');

  for (const value of optionValues) {
    const selector = `#adventure-activity [data-answer="${value}"]`;
    const btn = await page.$(selector);
    if (!btn) continue;
    await btn.click();
    await new Promise((resolve) => setTimeout(resolve, 250));
    const solved = await page.evaluate(() => Boolean(
      (document.getElementById('btn-adventure-next') && !document.getElementById('btn-adventure-next').disabled)
      || document.querySelector('#adventure-activity .feedback-success')
    ));
    if (solved) break;
  }
}

function buildSampleFromTelemetry({ telemetryRecords, responseStatusByUrl, decodedByUrl, locale, category }) {
  const candidates = telemetryRecords.filter((rec) => {
    const info = parseEditorialAudioInfo(rec.src);
    return info && info.locale === locale && classifyAudioCategory(info.audio_id) === category;
  });
  const chosen = candidates.find((rec) => rec.playingEvent || rec.endedEvent || rec.currentTime > 0) || candidates[0];
  if (!chosen) return null;

  const info = parseEditorialAudioInfo(chosen.src);
  const status = responseStatusByUrl.get(chosen.src) ?? 0;
  const decodeResult = decodedByUrl.get(chosen.src) || { ok: false };
  const hasProgress = Boolean(chosen.playingEvent || chosen.endedEvent || chosen.currentTime > 0 || chosen.playedRanges > 0);
  const audible = Boolean(
    status === 200
    && decodeResult.ok
    && chosen.playResolved
    && !chosen.playRejected
    && !chosen.error
    && chosen.readyState >= 2
    && chosen.duration > 0
    && hasProgress
  );

  return {
    locale,
    category,
    audio_id: info.audio_id,
    relativePath: info.relativePath,
    url: chosen.src,
    status,
    decoded: Boolean(decodeResult.ok),
    decodedDuration: decodeResult.decodedDuration ?? 0,
    readyState: chosen.readyState,
    duration: chosen.duration,
    currentTime: chosen.currentTime,
    playedRanges: chosen.playedRanges,
    playingEvent: chosen.playingEvent,
    endedEvent: chosen.endedEvent,
    playResolved: chosen.playResolved,
    playRejected: chosen.playRejected,
    error: chosen.error,
    audible,
    isFixtureSubstitution: false
  };
}

test('Request #163 H03 E2E positiva: paquete único y reproducción audible real en es-419, pt-BR y en-US sin narración en opciones', async (t) => {
  const pkgSummary = sharedPkgSummary;
  const baseUrl = sharedBaseUrl;
  const browser = sharedBrowser;
  const rootContext = await browser.createBrowserContext();

  t.after(async () => {
    await rootContext.close();
  });

  const page = await rootContext.newPage();
  page.on('pageerror', (err) => console.error('H03 PAGEERROR:', err));
  await installPassiveAudioTelemetry(page);

  const forbiddenRequests = [];
  const folaWavRequests = [];
  const optionNarrationEvents = [];
  const responseStatusByUrl = new Map();
  let inAdventure = false;

  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = request.url();
    if (inAdventure && FOLA_WAV_PATTERN.test(url)) {
      folaWavRequests.push(url);
    }
    if (inAdventure && NUMBER_NARRATION_PATTERN.test(url)) {
      optionNarrationEvents.push(url);
    }
    const decision = classifyNetworkRequest(url, {
      mode: MODE,
      baseUrl,
      stagingApiUrl: process.env.MULTIPLO_STAGING_API_URL || STAGING_API_ORIGIN
    });
    if (decision.allowed) {
      request.continue();
      return;
    }
    if (decision.forbidden) {
      forbiddenRequests.push(`${decision.reason}:${url}`);
    }
    request.abort();
  });

  page.on('response', (response) => {
    const url = response.url();
    if (url.includes(EDITORIAL_AUDIO_ROOT) || url.includes('assets/audio/')) {
      responseStatusByUrl.set(url, response.status());
    }
  });

  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });

  const manifests = await page.evaluate(async (locales, rootManifestPath, localePaths) => {
    const rootRes = await fetch(`/${rootManifestPath}`);
    const rootManifest = rootRes.ok ? await rootRes.json() : null;
    const localeManifests = {};
    for (const locale of locales) {
      const res = await fetch(`/${localePaths[locale]}`);
      localeManifests[locale] = res.ok ? await res.json() : null;
    }
    const effectStatuses = {};
    for (const effectPath of ['assets/audio/acierto.wav', 'assets/audio/celebracion.wav', 'assets/audio/clic.wav', 'assets/audio/intento.wav']) {
      const res = await fetch(`/${effectPath}`);
      effectStatuses[effectPath] = res.status;
    }
    return { rootManifest, localeManifests, effectStatuses };
  }, [...EDITORIAL_LOCALES], EDITORIAL_MANIFEST, EDITORIAL_LOCALE_MANIFESTS);

  for (const effectPath of EFFECT_AUDIO_FILES) {
    assert.equal(manifests.effectStatuses[effectPath], 200, `Efecto WAV debe servir HTTP 200: ${effectPath}`);
  }

  const servedValidation = validateServedEditorialManifests({
    rootManifest: manifests.rootManifest,
    localeManifests: manifests.localeManifests,
    adventureRequests: folaWavRequests
  });
  assert.equal(servedValidation.ok, true, servedValidation.diagnostics.join('; '));

  const localeReports = {};
  const decodedByUrl = new Map();

  await Promise.all(EDITORIAL_LOCALES.map(async (locale) => {
    const context = await browser.createBrowserContext();
    const localePage = await context.newPage();
    localePage.on('pageerror', (err) => console.error(`H03 PAGEERROR (${locale}):`, err));
    await installPassiveAudioTelemetry(localePage);

    let localeInAdventure = false;
    await localePage.setRequestInterception(true);
    localePage.on('request', (request) => {
      const url = request.url();
      if (localeInAdventure && FOLA_WAV_PATTERN.test(url)) {
        folaWavRequests.push(url);
      }
      if (localeInAdventure && NUMBER_NARRATION_PATTERN.test(url)) {
        optionNarrationEvents.push(url);
      }
      const decision = classifyNetworkRequest(url, {
        mode: MODE,
        baseUrl,
        stagingApiUrl: process.env.MULTIPLO_STAGING_API_URL || STAGING_API_ORIGIN
      });
      if (decision.allowed) {
        request.continue();
        return;
      }
      if (decision.forbidden) {
        forbiddenRequests.push(`${decision.reason}:${url}`);
      }
      request.abort();
    });
    localePage.on('response', (response) => {
      const url = response.url();
      if (url.includes(EDITORIAL_AUDIO_ROOT) || url.includes('assets/audio/')) {
        responseStatusByUrl.set(url, response.status());
      }
    });

    try {
      localeInAdventure = false;
      await enterAdventureViaUi(localePage, baseUrl, locale);
      localeInAdventure = true;

      await waitForTelemetryRecord(localePage, { locale, category: 'entry' });
      await waitForEntryAudioEnded(localePage, locale);
      await waitForTelemetryRecord(localePage, { locale, category: 'instruction' });
      await completeTabla1Entry(localePage);
      await advanceUntilProductActivity(localePage);
      await interactWithAdventureOptions(localePage);
      await waitForTelemetryRecord(localePage, { locale, category: 'feedback' });

      const telemetryRecords = await localePage.evaluate(() => window.__req163AudioTelemetry || []);
      for (const rec of telemetryRecords) {
        const info = parseEditorialAudioInfo(rec.src);
        if (info && info.locale === locale && !decodedByUrl.has(rec.src)) {
          const decodeResult = await decodeMp3InBrowser(localePage, rec.src);
          decodedByUrl.set(rec.src, decodeResult);
        }
      }

      const entrySample = buildSampleFromTelemetry({ telemetryRecords, responseStatusByUrl, decodedByUrl, locale, category: 'entry' });
      const instructionSample = buildSampleFromTelemetry({ telemetryRecords, responseStatusByUrl, decodedByUrl, locale, category: 'instruction' });
      const feedbackSample = buildSampleFromTelemetry({ telemetryRecords, responseStatusByUrl, decodedByUrl, locale, category: 'feedback' });

      const screenshot = await saveEvidenceScreenshot(localePage, `h03-${locale}`);
      assert.ok(fs.statSync(screenshot.filePath).size > 0);

      localeReports[locale] = {
        locale,
        samples: {
          entry: entrySample,
          instruction: instructionSample,
          feedback: feedbackSample
        },
        optionNarrationEvents: optionNarrationEvents.filter((url) => url.includes(`/${locale}/`)),
        folaWavRequests: folaWavRequests.filter((url) => url.includes(`/${locale}/`) || url.includes('assets/audio/fola/')),
        fixtureSubstitutions: []
      };

      console.log(`H03 ${locale} samples:`, JSON.stringify({
        entry: entrySample && { audio_id: entrySample.audio_id, path: entrySample.relativePath, status: entrySample.status, decoded: entrySample.decoded, audible: entrySample.audible },
        instruction: instructionSample && { audio_id: instructionSample.audio_id, path: instructionSample.relativePath, status: instructionSample.status, decoded: instructionSample.decoded, audible: instructionSample.audible },
        feedback: feedbackSample && { audio_id: feedbackSample.audio_id, path: feedbackSample.relativePath, status: feedbackSample.status, decoded: feedbackSample.decoded, audible: feedbackSample.audible }
      }));
    } finally {
      await context.close();
    }
  }));

  const finalReport = evaluateFullAudioQaReport({
    packageSummary: {
      ok: servedValidation.ok && (MODE === 'staging' || pkgSummary?.editorialMp3 === 1923),
      diagnostics: servedValidation.diagnostics
    },
    externalRequests: forbiddenRequests,
    locales: localeReports,
    audioIdsByLocale: servedValidation.audioIdsByLocale
  });

  assert.equal(finalReport.ok, true, `Veredicto ${finalReport.verdict}: ${finalReport.diagnostics.join(' | ')}`);
  assert.equal(finalReport.verdict, 'APTO');
  assert.deepEqual(forbiddenRequests, []);
  assert.deepEqual(folaWavRequests, []);
  assert.deepEqual(optionNarrationEvents, []);
});

test('Request #163 H03 E2E negativa: clip MP3 ausente (404) en navegador marca locale NO APTO sin sustituir por fixture', async (t) => {
  const baseUrl = sharedBaseUrl;
  const context = await sharedBrowser.createBrowserContext();

  t.after(async () => {
    await context.close();
  });

  const page = await context.newPage();
  page.on('pageerror', (err) => console.error('H03 PAGEERROR:', err));
  await installPassiveAudioTelemetry(page);

  const responseStatusByUrl = new Map();
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = request.url();
    if (url.includes('assets/audio/editorial/pt-BR/adv_warmup_01.mp3')) {
      request.respond({ status: 404, contentType: 'text/plain', body: 'missing-mp3' });
      return;
    }
    const decision = classifyNetworkRequest(url, {
      mode: MODE,
      baseUrl,
      stagingApiUrl: process.env.MULTIPLO_STAGING_API_URL || STAGING_API_ORIGIN
    });
    if (decision.allowed) request.continue();
    else request.abort();
  });

  page.on('response', (response) => {
    const url = response.url();
    if (url.includes(EDITORIAL_AUDIO_ROOT)) {
      responseStatusByUrl.set(url, response.status());
    }
  });

  await enterAdventureViaUi(page, baseUrl, 'pt-BR');
  await waitForTelemetryRecord(page, { locale: 'pt-BR', category: 'entry' });

  const telemetryRecords = await page.evaluate(() => window.__req163AudioTelemetry || []);
  const entrySample = buildSampleFromTelemetry({
    telemetryRecords,
    responseStatusByUrl,
    decodedByUrl: new Map(),
    locale: 'pt-BR',
    category: 'entry'
  });

  const verdict = evaluateLocaleAudioQaReport({
    locale: 'pt-BR',
    samples: {
      entry: entrySample,
      instruction: null,
      feedback: null
    },
    optionNarrationEvents: [],
    folaWavRequests: [],
    fixtureSubstitutions: []
  });

  assert.equal(verdict.ok, false);
  assert.equal(verdict.verdict, 'NO APTO');
  assert.match(verdict.diagnostics.join(' | '), /HTTP 404|NO APTO/i);
});
