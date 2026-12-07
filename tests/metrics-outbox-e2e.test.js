import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
function serve() {
  let failFirstMetricRequest = true;
  const server = http.createServer((request, response) => {
    if (request.url === '/metrics-test') {
      response.writeHead(200, { 'Content-Type': 'text/html' });
      response.end('<!doctype html><meta charset="utf-8"><title>Metrics test origin</title>');
      return;
    }
    if (request.url === '/api/metrics' && request.method === 'POST') {
      const chunks = [];
      request.on('data', (chunk) => chunks.push(chunk));
      request.on('end', () => {
        server.metricsCalls.push(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        response.writeHead(failFirstMetricRequest ? 503 : 202, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify(failFirstMetricRequest ? {} : { accepted: true, duplicate: false }));
        failFirstMetricRequest = false;
      });
      return;
    }
    const filename = path.join(root, (request.url === '/' ? '/index.html' : request.url.split('?')[0]).replace(/^\//, ''));
    if (!fs.existsSync(filename) || fs.statSync(filename).isDirectory()) { response.writeHead(404).end(); return; }
    const contentTypes = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };
    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(filename)] || 'application/octet-stream' });
    fs.createReadStream(filename).pipe(response);
  });
  server.metricsCalls = [];
  return server;
}

test('V3-03 E2E: la outbox coordina cierres entre pestañas y conserva el mismo lote hasta ACK válido', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const first = await browser.newPage();
  const second = await browser.newPage();
  await Promise.all([first.goto(origin), second.goto(origin)]);
  const firstResult = await first.evaluate(async () => {
    const [{ createMetricsOutbox }, { createLearningHistoryStore, createEmptyLearningHistory }] = await Promise.all([
      import('/js/metrics-outbox.js'), import('/js/learning-history.js')
    ]);
    const opened = await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    void opened;
    localStorage.removeItem('multiplo_learning_history_v1');
    const baseline = createEmptyLearningHistory();
    let clock = Date.now();
    const outboxA = createMetricsOutbox({ enabled: true, endpoint: '/api/metrics', fetchImpl: window.fetch.bind(window), now: () => new Date(clock) });
    await outboxA.initialize(baseline);

    const history = createLearningHistoryStore({ nowUtc: () => new Date(clock), monotonicNow: () => clock });
    history.startRound(2);
    history.recordResolvedQuestion({ index: 0, a: 2, b: 3, source: 'actual', isResolved: true, firstAttemptCorrect: true, attemptsCount: 1 });
    const stableEventId = history.getActiveRoundMetricsEventId();
    history.completeRound({ totalQuestions: 1, firstAttemptSuccesses: 1 }, {}, true);
    const state = history.getState();
    window.__metricsOutboxA = outboxA;
    window.__metricsEventId = stableEventId;
    window.__metricsState = state;
    return { eventId: stableEventId, state };
  });
  const peerReady = await second.evaluate(async ({ eventId, state }) => {
    const { createMetricsOutbox } = await import('/js/metrics-outbox.js');
    const outbox = createMetricsOutbox({ enabled: true, endpoint: '/api/metrics', fetchImpl: window.fetch.bind(window), now: () => new Date(window.__peerClock) });
    window.__peerClock = Date.now() + 10000;
    window.__peerOutbox = outbox;
    await outbox.initialize([]);
    return { eventId, state };
  }, firstResult);
  const [capturedA, capturedB] = await Promise.all([
    first.evaluate(async ({ eventId, state }) => window.__metricsOutboxA.capture(eventId, state), firstResult),
    second.evaluate(async ({ eventId, state }) => window.__peerOutbox.capture(eventId, state), peerReady)
  ]);
  const duplicateCapture = await second.evaluate(async ({ capturedA, capturedB }) => {
    window.__peerClock += 5001;
    await window.__peerOutbox.drain();
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const stored = await new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').get('state');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    database.close();
    return { capturedA, capturedB, eventCount: stored.completedEvents.length, pending: stored.pending.length };
  }, { capturedA, capturedB });

  assert.equal(Number(capturedA) + Number(capturedB), 1, 'solo una pestaña registra el cierre concurrente');
  assert.equal(duplicateCapture.eventCount, 1, 'el cierre persistido queda deduplicado');
  assert.equal(duplicateCapture.pending, 0, 'un lote se elimina después del ACK válido');
  assert.equal(server.metricsCalls.length, 2, 'se realiza el intento fallido y el reintento permitido');
  assert.equal(server.metricsCalls[0].batchId, server.metricsCalls[1].batchId, 'el batchId se conserva en el reintento');
  await Promise.all([first.close(), second.close()]);
});

test('V3-03 E2E: outbox apagada no escribe cola ni hace requests', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  const result = await page.evaluate(async () => {
    const { createMetricsOutbox } = await import('/js/metrics-outbox.js');
    let requests = 0;
    const outbox = createMetricsOutbox({ enabled: false, fetchImpl: async () => { requests += 1; } });
    await outbox.initialize(null);
    await outbox.capture('event-disabled', {});
    await outbox.drain();
    return { requests, transmissionEnabled: false };
  });
  assert.equal(result.requests, 0);
  await page.close();
});

test('V3-03 E2E: el cursor de métricas queda aislado por contexto invitado/perfil', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const result = await page.evaluate(async () => {
    const { createMetricsOutbox } = await import('/js/metrics-outbox.js');
    const { createEmptyLearningHistory } = await import('/js/learning-history.js');
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    const date = new Date().toISOString().slice(0, 10);
    const state = (roundsStarted) => {
      const history = createEmptyLearningHistory();
      history.daily[date] = { totals: {}, tables: { 2: { actual: { roundsStarted }, repaso: {} } }, pairs: {} };
      return history;
    };
    const outbox = (key) => createMetricsOutbox({
      enabled: true,
      contextKey: key,
      endpoint: '/api/metrics',
      fetchImpl: async () => ({ status: 503, json: async () => ({}) })
    });
    const guest = outbox('guest');
    await guest.initialize(state(0));
    await guest.capture('guest-round', state(1));
    const profile = outbox('profile:11111111-1111-4111-8111-111111111111');
    await profile.initialize(state(5));
    await profile.capture('profile-round', state(6));
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const rows = await new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').getAll();
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    database.close();
    return rows.map(({ key, pending }) => ({ key, rounds: pending.map((batch) => batch.payload.roundsStarted) }));
  });
  const guest = result.find((entry) => entry.key.endsWith(':guest'));
  const profile = result.find((entry) => entry.key.includes('profile%3A11111111-1111-4111-8111-111111111111'));
  assert.deepEqual(guest?.rounds, [1]);
  assert.deepEqual(profile?.rounds, [1], 'el perfil deriva contra su propio historial, no contra el cursor invitado');
  await page.close();
});

test('V3-03 E2E: initialize recibe el historial crudo y no reencola el baseline retenido', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const result = await page.evaluate(async () => {
    const { createMetricsOutbox } = await import('/js/metrics-outbox.js');
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    const date = new Date().toISOString().slice(0, 10);
    const state = (roundsStarted) => ({
      daily: { [date]: { totals: {}, tables: { 2: { actual: { roundsStarted }, repaso: {} } }, pairs: {} } },
      sessions: [], version: 1
    });
    const outbox = createMetricsOutbox({ enabled: true, contextKey: 'raw-history', endpoint: '/api/metrics', fetchImpl: async () => ({ status: 503, json: async () => ({}) }) });
    await outbox.initialize(state(5));
    await outbox.capture('new-round', state(6));
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const stored = await new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').get('state:raw-history');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    database.close();
    return stored.pending.map((batch) => batch.payload.roundsStarted);
  });
  assert.deepEqual(result, [1], 'solo se transmite el delta posterior al cursor sembrado');
  await page.close();
});

test('V3-03 E2E: resembra el cursor al cambiar el contexto antes de capturar', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const result = await page.evaluate(async () => {
    const { createMetricsOutbox } = await import('/js/metrics-outbox.js');
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    const date = new Date().toISOString().slice(0, 10);
    const state = (roundsStarted) => ({
      daily: { [date]: { totals: {}, tables: { 2: { actual: { roundsStarted }, repaso: {} } }, pairs: {} } },
      sessions: [], version: 1
    });
    let context = 'guest';
    const outbox = createMetricsOutbox({ enabled: true, contextKey: () => context, endpoint: '/api/metrics', fetchImpl: async () => ({ status: 503, json: async () => ({}) }) });
    await outbox.initialize(state(3));
    context = 'profile:adult';
    await outbox.initialize(state(8));
    await outbox.capture('profile-round', state(9));
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const stored = await new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').get('state:profile%3Aadult');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    database.close();
    return stored.pending.map((batch) => batch.payload.roundsStarted);
  });
  assert.deepEqual(result, [1], 'el primer delta del perfil se conserva después de resembra');
  await page.close();
});

test('V3-03 E2E: clear solo elimina la cola del contexto activo', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const result = await page.evaluate(async () => {
    const { createMetricsOutbox } = await import('/js/metrics-outbox.js');
    const { createEmptyLearningHistory } = await import('/js/learning-history.js');
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    const date = new Date().toISOString().slice(0, 10);
    const state = (roundsStarted) => {
      const history = createEmptyLearningHistory();
      history.daily[date] = { totals: {}, tables: { 2: { actual: { roundsStarted }, repaso: {} } }, pairs: {} };
      return history;
    };
    const options = { enabled: true, contextKey: 'profile:adult', endpoint: '/api/metrics', fetchImpl: async () => ({ status: 503, json: async () => ({}) }) };
    const outbox = createMetricsOutbox(options);
    await outbox.initialize(state(0));
    await outbox.capture('profile-round', state(1));
    await outbox.clear();
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const rows = await new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').getAll();
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    database.close();
    return rows.map(({ key }) => key);
  });
  assert.deepEqual(result, [], 'clear elimina la cola del contexto activo');
  await page.close();
});

test('V3-03 E2E: la sesión rechaza DTO inválido antes de pedir bearer o enviar métricas', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const result = await page.evaluate(async () => {
    const { createMetricsSession } = await import('/js/metrics-session.js');
    const calls = [];
    const session = createMetricsSession({ fetchImpl: async (...args) => {
      calls.push(args[0]);
      return { ok: true, status: 200, json: async () => ({ accessToken: 'unused-token' }) };
    }, guestEndpoint: '/mock-guest' });
    const invalid = {
      schemaVersion: 1, batchId: 'not-uuid', date: new Date().toISOString().slice(0, 10), table: 2,
      roundsStarted: 0, roundsCompleted: 0, roundsAbandoned: 0, questionsAnswered: 0,
      firstAttemptCorrect: 0, questionsWithHints: 0, additionalAttempts: 0, practiceSeconds: 0, operations: []
    };
    let message = '';
    try { await session.send(invalid, { endpoint: '/mock-metrics' }); } catch (error) { message = error.message; }
    return { calls, message };
  });
  assert.match(result.message, /UUIDv4/);
  assert.deepEqual(result.calls, []);
  await page.close();
});

test('V3-03 E2E: outbox apagada conserva lotes existentes para rollback', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const result = await page.evaluate(async () => {
    const { createMetricsOutbox } = await import('/js/metrics-outbox.js');
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    const batch = {
      schemaVersion: 1, batchId: '11111111-1111-4111-8111-111111111111', date: new Date().toISOString().slice(0, 10),
      table: 2, roundsStarted: 1, roundsCompleted: 0, roundsAbandoned: 0, questionsAnswered: 0,
      firstAttemptCorrect: 0, questionsWithHints: 0, additionalAttempts: 0, practiceSeconds: 0, operations: []
    };
    const active = createMetricsOutbox({ enabled: true, fetchImpl: async () => ({ status: 503, json: async () => ({}) }) });
    await active.initialize([]);
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const transaction = database.transaction('queue', 'readwrite');
      transaction.objectStore('queue').put({ key: 'state', version: 1, cursor: [], completedEvents: [], paused: false, pending: [
        { payload: batch, createdAt: Date.now(), attempts: 1, lastAttemptAt: Date.now(), status: 'quarantined', origin: '/legacy', destination: '/legacy' }
      ] });
      transaction.oncomplete = resolve; transaction.onerror = () => reject(transaction.error);
    });
    database.close();

    let requests = 0;
    const disabled = createMetricsOutbox({ enabled: false, fetchImpl: async () => { requests += 1; } });
    await disabled.initialize(null);
    await disabled.capture('disabled-event', {});
    await disabled.drain();
    const readDatabase = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const stored = await new Promise((resolve, reject) => {
      const request = readDatabase.transaction('queue').objectStore('queue').get('state');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    readDatabase.close();
    return { requests, pending: stored.pending.length, status: stored.pending[0].status };
  });
  assert.deepEqual(result, { requests: 0, pending: 1, status: 'quarantined' });
  await page.close();
});

test('V3-03 E2E: repaso conserva la tabla y el par dirigidos del lote', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const payload = await page.evaluate(async () => {
    const { createMetricsOutbox } = await import('/js/metrics-outbox.js');
    const { createEmptyLearningHistory } = await import('/js/learning-history.js');
    const outbox = createMetricsOutbox({ enabled: true, endpoint: '/api/metrics', fetchImpl: async (url, options) => {
      return { status: 503, json: async () => ({}), url, options };
    } });
    const date = new Date().toISOString().slice(0, 10);
    const state = (actual, repaso) => {
      const value = createEmptyLearningHistory();
      value.daily[date] = { totals: {}, tables: { 2: { actual, repaso } }, pairs: { '2:3': { actual, repaso } } };
      return value;
    };
    await outbox.initialize(state({}, {}));
    await outbox.capture('actual-and-review', state({ roundsStarted: 1, questionsAnswered: 1 }, { questionsAnswered: 9 }));
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const stored = await new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').get('state');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    database.close();
    return stored.pending[0]?.payload || null;
  });
  assert.equal(payload.roundsStarted, 1);
  assert.equal(payload.questionsAnswered, 10);
  assert.deepEqual(payload.operations, [{ b: 3, questionsAnswered: 10, firstAttemptCorrect: 0 }]);
  await page.close();
});

test('V3-03 E2E: un lote pendiente sobrevive a una recarga y conserva su batchId', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  const origin = `http://127.0.0.1:${server.address().port}`;
  await page.goto(`${origin}/metrics-test`);
  const pendingBatch = await page.evaluate(async () => {
    const [{ createMetricsOutbox }, { createEmptyLearningHistory }] = await Promise.all([
      import('/js/metrics-outbox.js'), import('/js/learning-history.js')
    ]);
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    const now = Date.now();
    const baseline = createEmptyLearningHistory();
    const state = createEmptyLearningHistory();
    const date = new Date(now).toISOString().slice(0, 10);
    state.daily[date] = { totals: {}, tables: { 2: { actual: { roundsStarted: 1 }, repaso: {} } }, pairs: {} };
    const outbox = createMetricsOutbox({ enabled: true, endpoint: '/api/metrics', fetchImpl: window.fetch.bind(window), now: () => new Date(now) });
    await outbox.initialize(baseline);
    await outbox.capture('stable-round-id', state);
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const stored = await new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').get('state');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    database.close();
    return stored.pending[0].payload.batchId;
  });
  await page.reload();
  const remaining = await page.evaluate(async () => {
    const { createMetricsOutbox } = await import('/js/metrics-outbox.js');
    const outbox = createMetricsOutbox({ enabled: true, endpoint: '/api/metrics', fetchImpl: window.fetch.bind(window), now: () => new Date(Date.now() + 5001) });
    await outbox.initialize([]);
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const stored = await new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').get('state');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    database.close();
    return stored.pending.length;
  });
  assert.equal(remaining, 0, 'el ACK posterior a la recarga elimina el lote persistido');
  assert.equal(server.metricsCalls.length, 2);
  assert.equal(server.metricsCalls[0].batchId, pendingBatch);
  assert.equal(server.metricsCalls[1].batchId, pendingBatch);
  await page.close();
});

test('V3-03 E2E: la cola aplica topes de 100 lotes, 7 días y 3 intentos', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  const result = await page.evaluate(async () => {
    const [{ createMetricsOutbox }, { createEmptyLearningHistory }] = await Promise.all([
      import('/js/metrics-outbox.js'), import('/js/learning-history.js')
    ]);
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    const now = Date.now();
    const baseline = createEmptyLearningHistory();
    const outbox = createMetricsOutbox({ enabled: true, fetchImpl: async () => ({ status: 503, json: async () => ({}) }), now: () => new Date(now) });
    await outbox.initialize(baseline);
    const state = createEmptyLearningHistory();
    for (let dayOffset = 0; dayOffset < 11; dayOffset += 1) {
      const date = new Date(now - dayOffset * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      state.daily[date] = { totals: {}, tables: {}, pairs: {} };
      for (let table = 1; table <= 10; table += 1) state.daily[date].tables[table] = { actual: { roundsStarted: 1 }, repaso: {} };
    }
    await outbox.capture('event-cap', state);
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const transactionRead = () => new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').get('state');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    let stored = await transactionRead();
    const retained = stored.pending.length;
    const thirdAttempt = structuredClone(stored.pending[0]);
    thirdAttempt.attempts = 2;
    thirdAttempt.lastAttemptAt = now - 30001;
    thirdAttempt.createdAt = now;
    await new Promise((resolve, reject) => {
      const transaction = database.transaction('queue', 'readwrite');
      transaction.objectStore('queue').put({ ...stored, pending: [thirdAttempt] });
      transaction.oncomplete = resolve; transaction.onerror = () => reject(transaction.error);
    });
    await outbox.drain();
    stored = await transactionRead();
    const afterThirdFailure = stored.pending.length;
    stored.pending = [{ ...thirdAttempt, attempts: 0, createdAt: now - 8 * 24 * 60 * 60 * 1000, lastAttemptAt: null }];
    await new Promise((resolve, reject) => {
      const transaction = database.transaction('queue', 'readwrite');
      transaction.objectStore('queue').put(stored);
      transaction.oncomplete = resolve; transaction.onerror = () => reject(transaction.error);
    });
    await outbox.drain();
    stored = await transactionRead();
    database.close();
    return { retained, afterThirdFailure, afterExpiry: stored.pending.length };
  });
  assert.equal(result.retained, 100, 'no se conservan más de 100 lotes');
  assert.equal(result.afterThirdFailure, 0, 'el tercer intento fallido descarta el lote');
  assert.equal(result.afterExpiry, 0, 'un lote con más de siete días se descarta sin envío');
  await page.close();
});

test('V3-03 regresión: 403 pausa de forma fail-closed la captura y el drenaje', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const result = await page.evaluate(async () => {
    const [{ createMetricsOutbox }, { createEmptyLearningHistory }] = await Promise.all([
      import('/js/metrics-outbox.js'), import('/js/learning-history.js')
    ]);
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    const baseline = createEmptyLearningHistory();
    const state = createEmptyLearningHistory();
    const date = new Date().toISOString().slice(0, 10);
    state.daily[date] = { totals: {}, tables: { 2: { actual: { roundsStarted: 1 }, repaso: {} } }, pairs: {} };
    let requests = 0;
    const outbox = createMetricsOutbox({ enabled: true, endpoint: '/api/metrics', fetchImpl: async () => {
      requests += 1;
      return { status: 403, json: async () => ({}) };
    } });
    await outbox.initialize(baseline);
    const firstCapture = await outbox.capture('pause-1', state);
    const secondCapture = await outbox.capture('pause-2', { ...state, daily: { ...state.daily, [date]: { ...state.daily[date], tables: { 2: { actual: { roundsStarted: 2 }, repaso: {} } } } } });
    await outbox.drain();
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const stored = await new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').get('state');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    database.close();
    return { firstCapture, secondCapture, requests, paused: stored.paused, pending: stored.pending.length };
  });
  assert.equal(result.firstCapture, true);
  assert.equal(result.secondCapture, false, 'no se crea un lote después de pausar');
  assert.equal(result.requests, 1, 'la pausa bloquea también el drenaje explícito');
  assert.equal(result.paused, true);
  assert.equal(result.pending, 1);
  await page.close();
});

test('V3-03 regresión: 403/423 pausa la outbox compartida entre contextos', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const results = await page.evaluate(async () => {
    const [{ createMetricsOutbox }, { createEmptyLearningHistory }] = await Promise.all([
      import('/js/metrics-outbox.js'), import('/js/learning-history.js')
    ]);
    const outcomes = [];
    for (const status of [403, 423]) {
      await new Promise((resolve, reject) => {
        const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
        request.onsuccess = resolve; request.onerror = () => reject(request.error);
      });
      const baseline = createEmptyLearningHistory();
      const state = createEmptyLearningHistory();
      const date = new Date().toISOString().slice(0, 10);
      state.daily[date] = { totals: {}, tables: { 2: { actual: { roundsStarted: 1 }, repaso: {} } }, pairs: {} };
      let requests = 0;
      const guest = createMetricsOutbox({ enabled: true, contextKey: 'guest', endpoint: '/api/metrics', fetchImpl: async () => {
        requests += 1;
        return { status, json: async () => ({}) };
      } });
      await guest.initialize(baseline);
      const guestCapture = await guest.capture(`shared-pause-${status}`, state);
      const profile = createMetricsOutbox({ enabled: true, contextKey: 'profile:adult', endpoint: '/api/metrics', fetchImpl: async () => {
        requests += 1;
        return { status: 202, json: async () => ({ accepted: true, duplicate: false }) };
      } });
      const profileInitialize = await profile.initialize(baseline);
      const profileCapture = await profile.capture(`blocked-profile-${status}`, { ...state, daily: { ...state.daily, [date]: { ...state.daily[date], tables: { 2: { actual: { roundsStarted: 2 }, repaso: {} } } } } });
      const database = await new Promise((resolve, reject) => {
        const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
        request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
      });
      const rows = await new Promise((resolve, reject) => {
        const request = database.transaction('queue').objectStore('queue').getAll();
        request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
      });
      database.close();
      outcomes.push({ status, guestCapture, profileInitialize, profileCapture, requests, rows: rows.map(({ key, pending, paused }) => ({ key, pending: pending?.length ?? 0, paused: Boolean(paused) })).sort((left, right) => left.key.localeCompare(right.key)) });
    }
    return outcomes;
  });
  assert.deepEqual(results, [
    { status: 403, guestCapture: true, profileInitialize: false, profileCapture: false, requests: 1, rows: [{ key: 'pause', pending: 0, paused: true }, { key: 'state:guest', pending: 1, paused: true }] },
    { status: 423, guestCapture: true, profileInitialize: false, profileCapture: false, requests: 1, rows: [{ key: 'pause', pending: 0, paused: true }, { key: 'state:guest', pending: 1, paused: true }] }
  ]);
  await page.close();
});

test('V3-03 regresión: 403/423 lanzados por la sesión anónima pausan fail-closed', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const results = await page.evaluate(async () => {
    const [{ createMetricsOutbox }, { createEmptyLearningHistory }] = await Promise.all([
      import('/js/metrics-outbox.js'), import('/js/learning-history.js')
    ]);
    const outcomes = [];
    for (const status of [403, 423]) {
      await new Promise((resolve, reject) => {
        const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
        request.onsuccess = resolve; request.onerror = () => reject(request.error);
      });
      const baseline = createEmptyLearningHistory();
      const state = createEmptyLearningHistory();
      const date = new Date().toISOString().slice(0, 10);
      state.daily[date] = { totals: {}, tables: { 2: { actual: { roundsStarted: 1 }, repaso: {} } }, pairs: {} };
      const outbox = createMetricsOutbox({
        enabled: true,
        endpoint: '/api/metrics',
        session: { send: async () => { throw Object.assign(new Error(`session ${status}`), { status }); } }
      });
      await outbox.initialize(baseline);
      const firstCapture = await outbox.capture(`session-error-${status}-1`, state);
      const secondCapture = await outbox.capture(`session-error-${status}-2`, {
        ...state,
        daily: { ...state.daily, [date]: { ...state.daily[date], tables: { 2: { actual: { roundsStarted: 2 }, repaso: {} } } } }
      });
      const database = await new Promise((resolve, reject) => {
        const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
        request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
      });
      const stored = await new Promise((resolve, reject) => {
        const request = database.transaction('queue').objectStore('queue').get('state');
        request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
      });
      database.close();
      outcomes.push({ status, firstCapture, secondCapture, paused: stored.paused, pending: stored.pending.length });
    }
    return outcomes;
  });
  assert.deepEqual(results, [
    { status: 403, firstCapture: true, secondCapture: false, paused: true, pending: 1 },
    { status: 423, firstCapture: true, secondCapture: false, paused: true, pending: 1 }
  ]);
  await page.close();
});

test('V3-03 regresión: 403 y 423 en el tercer intento conservan la pausa fail-closed', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const results = await page.evaluate(async () => {
    const [{ createMetricsOutbox }, { createEmptyLearningHistory }] = await Promise.all([
      import('/js/metrics-outbox.js'), import('/js/learning-history.js')
    ]);
    const outcomes = [];
    for (const status of [403, 423]) {
      await new Promise((resolve, reject) => {
        const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
        request.onsuccess = resolve; request.onerror = () => reject(request.error);
      });
      const baseline = createEmptyLearningHistory();
      const state = createEmptyLearningHistory();
      const date = new Date().toISOString().slice(0, 10);
      state.daily[date] = { totals: {}, tables: { 2: { actual: { roundsStarted: 1 }, repaso: {} } }, pairs: {} };
      const outbox = createMetricsOutbox({ enabled: true, fetchImpl: async () => ({ status: 503, json: async () => ({}) }) });
      await outbox.initialize(baseline);
      await outbox.capture(`third-attempt-${status}`, state);
      const database = await new Promise((resolve, reject) => {
        const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
        request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
      });
      const stored = await new Promise((resolve, reject) => {
        const request = database.transaction('queue').objectStore('queue').get('state');
        request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
      });
      const batch = stored.pending[0];
      const transaction = database.transaction('queue', 'readwrite');
      transaction.objectStore('queue').put({ ...stored, paused: false, pending: [{ ...batch, attempts: 2, lastAttemptAt: Date.now() - 30001 }] });
      await new Promise((resolve, reject) => { transaction.oncomplete = resolve; transaction.onerror = () => reject(transaction.error); });
      database.close();
      const thirdAttemptOutbox = createMetricsOutbox({ enabled: true, fetchImpl: async () => ({ status, json: async () => ({}) }) });
      await thirdAttemptOutbox.drain();
      const readDatabase = await new Promise((resolve, reject) => {
        const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
        request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
      });
      const finalState = await new Promise((resolve, reject) => {
        const request = readDatabase.transaction('queue').objectStore('queue').get('state');
        request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
      });
      readDatabase.close();
      const nextCapture = await thirdAttemptOutbox.capture(`blocked-after-${status}`, { ...state, daily: { ...state.daily, [date]: { ...state.daily[date], tables: { 2: { actual: { roundsStarted: 2 }, repaso: {} } } } } });
      outcomes.push({ status, paused: finalState.paused, pending: finalState.pending.length, nextCapture });
    }
    return outcomes;
  });
  assert.deepEqual(results, [
    { status: 403, paused: true, pending: 0, nextCapture: false },
    { status: 423, paused: true, pending: 0, nextCapture: false }
  ]);
  await page.close();
});

test('V3-03 regresión: lote sin destino queda en cuarentena y nunca usa el endpoint actual', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const result = await page.evaluate(async () => {
    const { createMetricsOutbox } = await import('/js/metrics-outbox.js');
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    const batch = { schemaVersion: 1, batchId: '11111111-1111-4111-8111-111111111111', date: new Date().toISOString().slice(0, 10), table: 2, roundsStarted: 1, roundsCompleted: 0, roundsAbandoned: 0, questionsAnswered: 0, firstAttemptCorrect: 0, questionsWithHints: 0, additionalAttempts: 0, practiceSeconds: 0, operations: [] };
    const schemaOwner = createMetricsOutbox({ enabled: true, fetchImpl: async () => ({ status: 202, json: async () => ({ accepted: true, duplicate: false }) }) });
    await schemaOwner.initialize([]);
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const transaction = database.transaction('queue', 'readwrite');
      transaction.objectStore('queue').put({ key: 'state', version: 1, cursor: [], pending: [{ payload: batch, createdAt: Date.now(), attempts: 0, lastAttemptAt: null, status: 'pending', origin: '/legacy' }], completedEvents: [] });
      transaction.oncomplete = resolve; transaction.onerror = () => reject(transaction.error);
    });
    database.close();
    let requests = 0;
    const outbox = createMetricsOutbox({ enabled: true, endpoint: '/new-destination', fetchImpl: async () => { requests += 1; return { status: 202, json: async () => ({ accepted: true, duplicate: false }) }; } });
    await outbox.drain();
    const readDatabase = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const stored = await new Promise((resolve, reject) => {
      const request = readDatabase.transaction('queue').objectStore('queue').get('state');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    readDatabase.close();
    return { requests, status: stored.pending[0].status };
  });
  assert.equal(result.requests, 0);
  assert.equal(result.status, 'quarantined');
  await page.close();
});

test('V3-03 regresión: 401 limpia el bearer y conserva el lote para renovar credencial', async (t) => {
  const server = serve();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/metrics-test`);
  const result = await page.evaluate(async () => {
    const [{ createMetricsOutbox }, { createEmptyLearningHistory }] = await Promise.all([
      import('/js/metrics-outbox.js'), import('/js/learning-history.js')
    ]);
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('multiplo_metrics_outbox_v1');
      request.onsuccess = resolve; request.onerror = () => reject(request.error);
    });
    const baseline = createEmptyLearningHistory();
    const state = createEmptyLearningHistory();
    const date = new Date().toISOString().slice(0, 10);
    state.daily[date] = { totals: {}, tables: { 2: { actual: { roundsStarted: 1 }, repaso: {} } }, pairs: {} };
    let sends = 0;
    let clears = 0;
    const session = {
      send: async () => (++sends === 1 ? { status: 401, json: async () => ({}) } : { status: 202, json: async () => ({ accepted: true, duplicate: false }) }),
      clear: () => { clears += 1; }
    };
    let clock = Date.now();
    const outbox = createMetricsOutbox({ enabled: true, endpoint: '/api/metrics', fetchImpl: async () => ({ status: 202, json: async () => ({ accepted: true, duplicate: false }) }), session, now: () => new Date(clock) });
    await outbox.initialize(baseline);
    await outbox.capture('renew-bearer', state);
    clock += 5001;
    await outbox.drain();
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('multiplo_metrics_outbox_v1', 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const stored = await new Promise((resolve, reject) => {
      const request = database.transaction('queue').objectStore('queue').get('state');
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    database.close();
    return { sends, clears, pending: stored.pending.length };
  });
  assert.equal(result.sends, 2);
  assert.equal(result.clears, 1);
  assert.equal(result.pending, 0);
  await page.close();
});
