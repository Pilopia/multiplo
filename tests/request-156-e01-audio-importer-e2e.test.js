import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';
import { importEditorialManifest, serializeManifest } from '../js/editorial-manifest-importer.js';
import { createRequest156Fixture, request156Tsv } from './fixtures/request-156-e01-audio-catalog.js';

test('Request #156 E01 E2E local: manifiesto completo se expone localmente sin red externa', async (t) => {
  const fixture = createRequest156Fixture();
  const imported = importEditorialManifest({ tsv: request156Tsv(fixture.rows), audioDir: fixture.root, catalogVersion: 'req-156-e01-v1', enforceApprovedCounts: true });
  assert.equal(imported.certified, true);
  const manifest = serializeManifest(imported.manifest);
  const external = [];
  const server = http.createServer((request, response) => {
    if (request.url === '/catalog.json') { response.writeHead(200, { 'content-type': 'application/json' }); response.end(manifest); return; }
    response.writeHead(200, { 'content-type': 'text/html' }); response.end('<!doctype html><title>catálogo local</title><main id="status">cargando</main>');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  t.after(async () => { await browser.close(); await new Promise((resolve) => server.close(resolve)); });
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => { if (request.url().startsWith(base) || request.url().startsWith('data:')) request.continue(); else { external.push(request.url()); request.abort(); } });
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const response = await fetch('/catalog.json');
    const manifest = await response.json();
    const counts = Object.groupBy(manifest.entries, (entry) => entry.locale);
    return { certified: manifest.certified, total: manifest.entries.length, counts: Object.fromEntries(Object.entries(counts).map(([locale, entries]) => [locale, entries.length])), unique: new Set(manifest.entries.map((entry) => `${entry.locale}:${entry.audio_id}`)).size };
  });
  const screenshot = path.join(os.tmpdir(), `multiplo-request-156-e01-${process.pid}-${Date.now()}.png`);
  await page.screenshot({ path: screenshot });
  assert.deepEqual(result, { certified: true, total: 1923, counts: { 'en-US': 641, 'es-419': 641, 'pt-BR': 641 }, unique: 1923 });
  assert.deepEqual(external, []);
  assert.ok(fs.statSync(screenshot).size > 0);
});
