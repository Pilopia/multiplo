import { openWorldMap } from './world-map-entry-helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromeExecutablePath } from './chrome-executable.js';

const root = process.cwd();
const LOGO_RELATIVE_PATH = 'assets/icons/pilopia-logo-dark.svg';
const OFFICIAL_BLOB = 'aadcb04d72b69449660b60fab32ce7e45e5ed8ee';
const OFFICIAL_SHA256 = '7d6ac51764a3ecdfb4f9da5e9ba8358fc4afac3188f0a770f4bafc91bf8edefc';
const OFFICIAL_RATIO = 204 / 56;
const RATIO_TOLERANCE = 0.01;

const evidenceDir = fs.mkdtempSync(path.join(os.tmpdir(), `req254-footer-${process.pid}-`));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

const EXPECTED_FOOTER = Object.freeze({
  ariaLabel: 'Información institucional de Pilopia',
  children: ['div.footer-brand', 'p.footer-note', 'p.footer-attribution', 'p.footer-ownership', 'p.footer-credit', 'nav.footer-nav'],
  brandChildren: ['img', 'p.footer-signature'],
  signature: 'Juegos hechos con cariño.',
  note: 'Múltiplo — Juego educativo sin publicidad ni cuentas; conserva el progreso en este dispositivo.',
  attribution: ['Desarrollado por Pilopia', 'Juegos hechos con cariño'],
  ownership: /^© 20\d{2} Pilopia\. Todos los derechos reservados\.$/,
  creditText: 'Desarrollado por Silverio Bernal',
  creditHref: 'https://www.silverman.pro/',
  navHrefs: ['https://pilopia.com/', 'https://pilopia.com/apoyanos/', 'https://pilopia.com/privacidad/', 'https://pilopia.com/terminos/'],
  navTexts: ['Pilopia', 'Colabora con Pilopia', 'Privacidad', 'Términos']
});

function gitBlobSha1(buffer) {
  const header = Buffer.from(`blob ${buffer.length}\0`, 'utf8');
  return crypto.createHash('sha1').update(Buffer.concat([header, buffer])).digest('hex');
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function createStaticServer() {
  return http.createServer((request, response) => {
    const cleanPath = decodeURIComponent((request.url || '/').split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(root, cleanPath);
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404);
      response.end();
      return;
    }
    const extension = path.extname(file).toLowerCase();
    response.writeHead(200, { 'content-type': MIME_TYPES[extension] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
}

function fetchFromServer(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (response) => {
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () => resolve({ status: response.statusCode, body: Buffer.concat(chunks) }));
    }).on('error', reject);
  });
}

test('Request #254 E2E: el footer sirve el SVG oficial desde el propio juego a 360 px y 1280 px', async (t) => {
  const server = createStaticServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({
    executablePath: chromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });
  const page = await browser.newPage();
  const requests = [];
  const externalRequests = [];
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = request.url();
    const local = url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('about:');
    requests.push({ url, resourceType: request.resourceType(), allowed: local });
    if (local) {
      request.continue();
      return;
    }
    externalRequests.push(url);
    request.abort();
  });
  t.after(async () => {
    await page.close();
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  });

  t.diagnostic(`evidencia local del footer: ${evidenceDir}`);

  const viewports = [
    { width: 360, height: 800, isMobile: true, hasTouch: true },
    { width: 1280, height: 800 }
  ];
  const summary = { base, evidenceDir, viewports: [] };

  for (const viewport of viewports) {
    await page.setViewport(viewport);
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('multiplo_language_preference_v1_guest', 'es-419');
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await openWorldMap(page);
    await page.waitForSelector('.app-footer .footer-brand img');
    await page.waitForFunction(() => {
      const image = document.querySelector('.app-footer .footer-brand img');
      return Boolean(image && image.complete && image.naturalWidth > 0);
    });

    const metrics = await page.evaluate(() => {
      const footer = document.querySelector('.app-footer');
      const image = footer.querySelector('.footer-brand img');
      const rect = image.getBoundingClientRect();
      const footerRect = footer.getBoundingClientRect();
      const label = (node) => `${node.tagName.toLowerCase()}${node.className ? `.${String(node.className).trim().split(/\s+/).join('.')}` : ''}`;
      return {
        lang: document.documentElement.lang,
        footerVisible: getComputedStyle(footer).display !== 'none',
        footerAriaLabel: footer.getAttribute('aria-label'),
        children: [...footer.children].map(label),
        brandChildren: [...footer.querySelector('.footer-brand').children].map(label),
        image: {
          src: image.getAttribute('src'),
          resolvedSrc: image.currentSrc || image.src,
          alt: image.alt,
          widthAttribute: image.getAttribute('width'),
          heightAttribute: image.getAttribute('height'),
          complete: image.complete,
          naturalWidth: image.naturalWidth,
          naturalHeight: image.naturalHeight,
          rect: { width: rect.width, height: rect.height, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }
        },
        footerRect: { left: footerRect.left, right: footerRect.right, width: footerRect.width },
        signatureText: footer.querySelector('.footer-signature').textContent.trim(),
        noteText: footer.querySelector('.footer-note').textContent.trim(),
        attributionTexts: [...footer.querySelectorAll('.footer-attribution span')].map((node) => node.textContent.trim()),
        ownershipText: footer.querySelector('.footer-ownership').textContent.replace(/\s+/g, ' ').trim(),
        creditText: footer.querySelector('.footer-credit').textContent.replace(/\s+/g, ' ').trim(),
        creditHref: footer.querySelector('.footer-credit a').getAttribute('href'),
        navHrefs: [...footer.querySelectorAll('.footer-nav a')].map((link) => link.getAttribute('href')),
        navTexts: [...footer.querySelectorAll('.footer-nav a')].map((link) => link.textContent.trim()),
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      };
    });

    const { image } = metrics;
    const renderedRatio = image.rect.width / image.rect.height;

    assert.equal(metrics.lang, 'es', 'la superficie debe observarse en el locale por defecto');
    assert.equal(metrics.footerVisible, true, 'el footer debe renderizarse con la red externa bloqueada');
    assert.equal(metrics.footerAriaLabel, EXPECTED_FOOTER.ariaLabel);
    assert.deepEqual(metrics.children, EXPECTED_FOOTER.children, 'el orden del footer no debe cambiar');
    assert.deepEqual(metrics.brandChildren, EXPECTED_FOOTER.brandChildren, 'la marca conserva su composición');

    assert.equal(image.src, LOGO_RELATIVE_PATH);
    assert.equal(image.alt, 'Pilopia');
    assert.ok(image.resolvedSrc.startsWith(`${base}/${LOGO_RELATIVE_PATH}`), 'el logo debe servirse desde el propio juego');
    assert.equal(image.complete, true);
    assert.ok(image.naturalWidth > 0 && image.naturalHeight > 0, 'señal complementaria: la imagen debe estar cargada');

    assert.ok(image.rect.width > 0 && image.rect.height > 0, 'la caja renderizada debe tener dimensiones');
    assert.ok(
      Math.abs(renderedRatio - OFFICIAL_RATIO) / OFFICIAL_RATIO <= RATIO_TOLERANCE,
      `la caja renderizada ${image.rect.width}x${image.rect.height} debe respetar la proporción oficial 204:56`,
    );
    assert.ok(image.rect.left >= metrics.footerRect.left - 0.5, 'el logo no debe recortarse por la izquierda');
    assert.ok(image.rect.right <= metrics.footerRect.right + 0.5, 'el logo no debe recortarse por la derecha');
    assert.ok(image.rect.left >= -0.5 && image.rect.right <= metrics.clientWidth + 0.5, 'el logo no debe salirse del viewport');
    assert.equal(metrics.overflowX, false, `${viewport.width}px no debe tener desplazamiento horizontal`);
    assert.ok(metrics.scrollWidth <= metrics.clientWidth, 'el documento no debe desbordar horizontalmente');

    assert.equal(metrics.signatureText, EXPECTED_FOOTER.signature);
    assert.equal(metrics.noteText, EXPECTED_FOOTER.note);
    assert.deepEqual(metrics.attributionTexts, EXPECTED_FOOTER.attribution);
    assert.match(metrics.ownershipText, EXPECTED_FOOTER.ownership);
    assert.equal(metrics.creditText, EXPECTED_FOOTER.creditText);
    assert.equal(metrics.creditHref, EXPECTED_FOOTER.creditHref);
    assert.deepEqual(metrics.navHrefs, EXPECTED_FOOTER.navHrefs);
    assert.deepEqual(metrics.navTexts, EXPECTED_FOOTER.navTexts);

    const renderCheck = await page.evaluate(() => {
      const image = document.querySelector('.app-footer .footer-brand img');
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth || 300;
      canvas.height = image.naturalHeight || 82;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      const counters = { opaque: 0, brandRed: 0, brandBlue: 0, wordmarkLight: 0 };
      for (let index = 0; index < data.length; index += 4) {
        const [r, g, b, a] = [data[index], data[index + 1], data[index + 2], data[index + 3]];
        if (a < 128) continue;
        counters.opaque += 1;
        if (Math.abs(r - 211) <= 26 && Math.abs(g - 67) <= 26 && Math.abs(b - 43) <= 26) counters.brandRed += 1;
        if (Math.abs(r - 42) <= 26 && Math.abs(g - 92) <= 26 && Math.abs(b - 222) <= 26) counters.brandBlue += 1;
        if (r > 235 && g > 230 && b > 225) counters.wordmarkLight += 1;
      }
      return { width: canvas.width, height: canvas.height, ...counters };
    });
    assert.ok(renderCheck.opaque > 0, 'el SVG oficial debe pintar píxeles');
    assert.ok(renderCheck.brandRed > 0 && renderCheck.brandBlue > 0, 'el isotipo oficial debe renderizarse');
    assert.ok(renderCheck.wordmarkLight > 0, 'el wordmark claro debe renderizarse sobre el footer oscuro');

    const logoRequests = requests.filter((entry) => entry.url.includes(LOGO_RELATIVE_PATH));
    assert.ok(logoRequests.length > 0, 'el navegador debe solicitar el logo');
    for (const entry of logoRequests) {
      assert.ok(entry.url.startsWith(base), 'el logo debe solicitarse al origen local');
      assert.equal(entry.allowed, true, 'la solicitud del logo no puede ser bloqueada');
      assert.equal(entry.resourceType, 'image', 'el logo debe solicitarse como imagen');
    }

    const screenshotPath = path.join(evidenceDir, `footer-${viewport.width}x${viewport.height}.png`);
    const footerHandle = await page.$('.app-footer');
    await footerHandle.screenshot({ path: screenshotPath });
    const screenshotSha256 = sha256(fs.readFileSync(screenshotPath));
    assert.ok(fs.statSync(screenshotPath).size > 0, 'la captura del footer debe escribirse');

    summary.viewports.push({
      viewport: { width: viewport.width, height: viewport.height },
      renderedBox: image.rect,
      renderedRatio,
      officialRatio: OFFICIAL_RATIO,
      naturalWidth: image.naturalWidth,
      naturalHeight: image.naturalHeight,
      widthAttribute: image.widthAttribute,
      heightAttribute: image.heightAttribute,
      scrollWidth: metrics.scrollWidth,
      clientWidth: metrics.clientWidth,
      screenshot: screenshotPath,
      screenshotSha256
    });

    t.diagnostic(
      `${viewport.width}x${viewport.height}: caja ${image.rect.width}x${image.rect.height} (razón ${renderedRatio.toFixed(4)} frente a ${OFFICIAL_RATIO.toFixed(4)}), `
      + `natural ${image.naturalWidth}x${image.naturalHeight}, scrollWidth ${metrics.scrollWidth} <= clientWidth ${metrics.clientWidth}, `
      + `captura ${screenshotPath} (sha256 ${screenshotSha256})`,
    );
  }

  assert.deepEqual(externalRequests.filter((url) => /pilopia\.com/i.test(url)), [], 'no debe solicitarse pilopia.com en tiempo de juego');
  assert.deepEqual(
    requests.filter((entry) => !entry.allowed && !externalRequests.includes(entry.url)),
    [],
    'toda solicitud externa debe abortarse',
  );
  assert.deepEqual(
    requests.filter((entry) => entry.resourceType === 'image' && !entry.allowed),
    [],
    'ninguna imagen puede servirse desde un host remoto',
  );

  const served = await fetchFromServer(`${base}/${LOGO_RELATIVE_PATH}`);
  assert.equal(served.status, 200);
  assert.equal(gitBlobSha1(served.body), OFFICIAL_BLOB, 'los bytes servidos deben ser el SVG oficial del footer');
  assert.equal(sha256(served.body), OFFICIAL_SHA256);
  assert.ok(served.body.equals(fs.readFileSync(path.join(root, LOGO_RELATIVE_PATH))), 'el recurso servido es el del paquete local');

  summary.servedBlob = gitBlobSha1(served.body);
  summary.servedSha256 = sha256(served.body);
  summary.externalRequestsBlocked = externalRequests;
  fs.writeFileSync(path.join(evidenceDir, 'footer-evidence.json'), `${JSON.stringify(summary, null, 2)}\n`);
  t.diagnostic(`bytes servidos: blob ${summary.servedBlob}, sha256 ${summary.servedSha256}`);
  t.diagnostic(`solicitudes externas abortadas: ${JSON.stringify(externalRequests)}`);
  t.diagnostic(`resumen de evidencia: ${path.join(evidenceDir, 'footer-evidence.json')}`);
});
