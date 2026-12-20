import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const LOGO_RELATIVE_PATH = 'assets/icons/pilopia-logo-dark.svg';
const logoPath = path.join(root, LOGO_RELATIVE_PATH);

// Identidad por hash, no por parecido visual: blob Git del SVG oficial del footer
// de Pilopia en `public/assets/brand/pilopia-logo-dark.svg` de la revisión fijada
// ddaa7e73e893e65a28759b380166adc68dd5b796 del portal.
const OFFICIAL_BLOB = 'aadcb04d72b69449660b60fab32ce7e45e5ed8ee';
const OFFICIAL_SHA256 = '7d6ac51764a3ecdfb4f9da5e9ba8358fc4afac3188f0a770f4bafc91bf8edefc';
const OFFICIAL_VIEW_BOX = 'viewBox="0 0 204 56"';
const OFFICIAL_RATIO = 204 / 56;
const PREVIOUS_RECREATION_BLOB = '88332b51f041cf69e19216cac804be3083f7da20';

function gitBlobSha1(buffer) {
  const header = Buffer.from(`blob ${buffer.length}\0`, 'utf8');
  return crypto.createHash('sha1').update(Buffer.concat([header, buffer])).digest('hex');
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function html() {
  return fs.readFileSync(path.join(root, 'index.html'), 'utf8');
}

function footerMarkup() {
  return html().match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] ?? '';
}

function footerBrandImageTag() {
  return footerMarkup().match(/<img\b[^>]*>/i)?.[0] ?? '';
}

test('Request #254: la copia local es byte a byte el SVG oficial del footer de Pilopia', () => {
  assert.ok(fs.existsSync(logoPath), 'debe existir el recurso de marca local');
  const bytes = fs.readFileSync(logoPath);

  assert.equal(
    gitBlobSha1(bytes),
    OFFICIAL_BLOB,
    'el recurso local debe coincidir con el blob Git del SVG oficial fijado por revisión',
  );
  assert.equal(sha256(bytes), OFFICIAL_SHA256, 'el digest SHA-256 debe corresponder a los bytes oficiales instalados');
  assert.notEqual(gitBlobSha1(bytes), PREVIOUS_RECREATION_BLOB, 'no debe reintroducirse la recreación anterior');

  const logo = bytes.toString('utf8');
  assert.match(logo, new RegExp(escapeRegExp(OFFICIAL_VIEW_BOX)), 'el archivo debe declarar el viewBox oficial 204x56');
  assert.equal((logo.match(/viewBox=/g) || []).length, 1, 'no debe añadirse ni alterarse otro viewBox');
  assert.match(logo, /<svg\b/);
  assert.match(logo, /Pilopia/, 'el nombre accesible del recurso debe seguir siendo Pilopia');
});

test('Request #254: el SVG oficial no introduce referencias remotas ni recursos embebidos', () => {
  const logo = fs.readFileSync(logoPath, 'utf8');

  assert.doesNotMatch(logo, /(?:href|src|xlink:href)\s*=\s*["']\s*(?:https?:)?\/\//i, 'el SVG no debe enlazar recursos remotos');
  assert.doesNotMatch(logo, /https?:\/\/(?!www\.w3\.org\/2000\/svg)/i, 'solo se admite el espacio de nombres XML del SVG');
  assert.doesNotMatch(logo, /<image\b|<script\b|<foreignObject\b|@import|url\(/i, 'el SVG no debe cargar recursos externos ni embebidos');
});

test('Request #254: el footer sirve el logo oficial desde el propio juego', () => {
  const imageTag = footerBrandImageTag();
  assert.match(imageTag, new RegExp(`src="${escapeRegExp(LOGO_RELATIVE_PATH)}"`));
  assert.match(imageTag, /alt="Pilopia"/);
  assert.doesNotMatch(imageTag, /https?:\/\//i, 'la imagen de marca no puede servirse desde un host remoto');

  const source = html();
  const images = source.match(/<img\b[^>]*>/gi) ?? [];
  assert.ok(images.length > 0);
  for (const tag of images) {
    assert.doesNotMatch(tag, /src\s*=\s*["']\s*(?:https?:)?\/\//i, 'ninguna imagen del juego debe servirse desde un host remoto');
  }

  const css = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
  const rule = css.match(/\.footer-brand img\s*\{([\s\S]*?)\}/);
  assert.ok(rule, 'debe conservarse la regla local de la imagen del footer');
  assert.match(rule[1], /height:\s*auto/, 'height: auto debe permanecer vigente');
  assert.match(rule[1], /width:\s*min\(144px,\s*45vw\)/, 'el ancho responsive existente debe conservarse');
});

test('Request #254: las dimensiones intrínsecas declaradas respetan la proporción oficial 204:56', () => {
  const imageTag = footerBrandImageTag();
  const width = Number(imageTag.match(/\bwidth="([^"]+)"/)?.[1]);
  const height = Number(imageTag.match(/\bheight="([^"]+)"/)?.[1]);

  assert.ok(Number.isFinite(width) && width > 0, 'la imagen del footer debe declarar width intrínseco');
  assert.ok(Number.isFinite(height) && height > 0, 'la imagen del footer debe declarar height intrínseco');
  assert.ok(
    Math.abs(width / height - OFFICIAL_RATIO) < 0.001,
    `la razón declarada ${width}/${height} debe coincidir con la proporción oficial 204:56`,
  );
  assert.equal((footerMarkup().match(/<img\b/gi) || []).length, 1, 'el footer conserva una sola imagen de marca');
});
