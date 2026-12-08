import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const html = () => fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = () => fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');

test('Request #20: el footer conserva la superficie única y el contrato institucional', () => {
  const source = html();
  const footer = source.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0];
  assert.ok(footer);
  assert.equal((source.match(/<footer\b/gi) || []).length, 1);
  assert.match(footer, /src="assets\/icons\/pilopia-logo-dark\.svg" alt="Pilopia"/);
  assert.match(footer, /Juegos hechos con cariño\./);
  assert.match(footer, /© <span id="copyright-year"><\/span> Pilopia\. Todos los derechos reservados\./);
  assert.match(footer, /Desarrollado por <a href="https:\/\/www\.silverman\.pro\/">Silverio Bernal<\/a>/);
  for (const href of ['https://pilopia.com/', 'https://pilopia.com/apoyanos/', 'https://pilopia.com/privacidad/', 'https://pilopia.com/terminos/']) {
    assert.match(footer, new RegExp(`href="${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  }
  assert.match(footer, />Colabora con Pilopia<\/a>/);
  assert.doesNotMatch(footer, /fetch\(|XMLHttpRequest|iframe|<script[^>]+src=/i);
  assert.match(source, /manifest\.webmanifest/);
  assert.match(source, /<meta name="description"/);
});

test('Request #20: el footer oscuro es responsive, enfocable y se oculta en aprendizaje/partida', () => {
  const styles = css();
  assert.match(styles, /background:\s*#1E1B18/);
  assert.match(styles, /footer-nav[\s\S]*?flex-wrap:\s*wrap/);
  assert.match(styles, /body:has\(#view-aprende:not\(\[hidden\]\)\) \.app-footer/);
  assert.match(styles, /body:has\(#view-juego:not\(\[hidden\]\)\) \.app-footer/);
  assert.match(styles, /:focus-visible\s*\{[\s\S]*?outline:\s*3px/);
  assert.doesNotMatch(styles, /\.app-footer[\s\S]*?background-image\s*:/);
});

test('Request #20: el recurso de marca es local y no contiene solicitudes remotas', () => {
  const logoPath = path.join(root, 'assets/icons/pilopia-logo-dark.svg');
  assert.ok(fs.existsSync(logoPath));
  const logo = fs.readFileSync(logoPath, 'utf8');
  assert.equal(
    crypto.createHash('sha256').update(logo).digest('hex'),
    '21338f00a8354cec5bc9cdde0d171b61ca3ae6e15f522c74dc3d84584a3abe1a',
    'el SVG local debe coincidir exactamente con el artefacto canónico incorporado',
  );
  assert.match(logo, /<svg\b/);
  assert.match(logo, /Pilopia/);
  assert.doesNotMatch(logo, /(?:href|src)=['"]https?:\/\//i);
});
