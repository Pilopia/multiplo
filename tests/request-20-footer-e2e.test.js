import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();

function createServer() {
  return http.createServer((request, response) => {
    const requested = request.url === '/' ? '/index.html' : request.url.split('?')[0];
    const filePath = path.join(root, requested.replace(/^\//, ''));
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      response.writeHead(404); response.end(); return;
    }
    const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
    response.writeHead(200, { 'content-type': types[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(response);
  });
}

test('Request #20 E2E: footer por superficie, enlaces, foco y responsive sin red pública', async (t) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await puppeteer.launch({ executablePath: chromeExecutablePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] });
  const baseUrl = `http://127.0.0.1:${server.address().port}/`;
  const requests = [];
  const page = await browser.newPage();
  page.on('request', (request) => requests.push(request.url()));
  t.after(async () => {
    await page.close();
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  });

  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewport(viewport);
    await page.goto(baseUrl, { waitUntil: 'networkidle0' });
    const home = await page.$eval('.app-footer', (footer) => ({
      visible: getComputedStyle(footer).display !== 'none',
      year: footer.querySelector('#copyright-year')?.textContent,
      links: [...footer.querySelectorAll('.footer-nav a')].map((link) => ({ text: link.textContent.trim(), href: link.href })),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }));
    assert.equal(home.visible, true);
    assert.match(home.year, /^20\d{2}$/);
    assert.deepEqual(home.links.map((link) => link.href), [
      'https://pilopia.com/', 'https://pilopia.com/apoyanos/', 'https://pilopia.com/privacidad/', 'https://pilopia.com/terminos/',
    ]);
    assert.equal(home.overflow, false, `${viewport.width}x${viewport.height} no debe tener overflow`);

    await page.evaluate(() => window.__multiploApp.navigateTo('aprende'));
    assert.equal(await page.$eval('.app-footer', (footer) => getComputedStyle(footer).display), 'none');
    await page.evaluate(() => window.__multiploApp.navigateTo('juego'));
    assert.equal(await page.$eval('.app-footer', (footer) => getComputedStyle(footer).display), 'none');
    await page.evaluate(() => window.__multiploApp.navigateTo('fin'));
    assert.equal(await page.$eval('.app-footer', (footer) => getComputedStyle(footer).display !== 'none'), true);

    await page.focus('.footer-nav a');
    assert.equal(await page.$eval(':focus', (element) => element.matches('.footer-nav a')), true);
    await page.keyboard.press('Tab');
    await page.evaluate(() => document.activeElement?.addEventListener('click', (event) => event.preventDefault(), { once: true }));
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    assert.equal(page.url().startsWith(baseUrl), true, 'la prueba no debe navegar a destinos públicos');
  }

  assert.equal(requests.some((url) => /^https:\/\/(?:pilopia\.com|www\.silverman\.pro)/.test(url)), false);
});
