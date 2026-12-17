import { execFileSync } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildPagesArtifact, validateStaticAudioArtifact } from '../scripts/static-audio-artifact-packaging.mjs';
import { expectedRequest157Shape, createRequest157Artifact, createRequest157SourceFixture } from './fixtures/request-157-e02-audio-packaging.js';

test('Request #157 E02: build local incluye 641 MP3 por locale, manifiesto y cuatro efectos', () => {
  const fixture = createRequest157Artifact();
  const shape = expectedRequest157Shape();
  assert.deepEqual(fixture.summary.counts, Object.fromEntries(shape.locales.map((locale) => [locale, shape.perLocale])));
  assert.equal(fixture.summary.editorialMp3, shape.total);
  assert.deepEqual(fixture.summary.effects, shape.effects);
  const manifest = JSON.parse(fs.readFileSync(path.join(fixture.output, 'assets/audio/editorial/manifest.json'), 'utf8'));
  assert.equal(manifest.entries.length, shape.total);
  assert.ok(manifest.entries.every((entry) => entry.filename === `${entry.locale}/${entry.audio_id}.mp3` && entry.sha256));
  for (const locale of shape.locales) {
    const localeManifest = JSON.parse(fs.readFileSync(path.join(fixture.output, 'assets/audio/editorial', locale, 'manifest.json'), 'utf8'));
    assert.equal(localeManifest.entries.length, shape.perLocale);
    assert.ok(localeManifest.entries.every((entry) => entry.locale === locale));
    assert.deepEqual(localeManifest.entries, manifest.entries.filter((entry) => entry.locale === locale));
  }
  assert.ok(shape.effects.every((file) => fs.statSync(path.join(fixture.output, file)).isFile()));
});

test('Request #157 E02: validación post-build detecta ausencias y conserva salida anterior', () => {
  const fixture = createRequest157Artifact();
  const previous = fs.readFileSync(path.join(fixture.output, 'index.html'));
  const broken = createRequest157SourceFixture({ removeFile: 'es-419/evento_bienvenida.mp3' });
  assert.throws(() => buildPagesArtifact(broken), /es-419.*evento_bienvenida|MP3 ausente/);
  assert.equal(fs.existsSync(broken.output), false);
  assert.equal(Buffer.compare(fs.readFileSync(path.join(fixture.output, 'index.html')), previous), 0);
});

test('Request #157 E02: manifiesto ausente, asociación extra, ruta insegura y ZIP Fola-only no certifican', () => {
  const missingManifest = createRequest157SourceFixture();
  fs.rmSync(path.join(missingManifest.root, 'assets/audio/editorial/manifest.json'));
  assert.throws(() => buildPagesArtifact(missingManifest), /manifiesto editorial certificado/);
  const extra = createRequest157SourceFixture({ mutateManifest: (manifest) => ({ ...manifest, entries: [...manifest.entries, { ...manifest.entries[0], audio_id: 'extra', filename: 'es-419/extra.mp3' }] }) });
  assert.throws(() => buildPagesArtifact(extra), /1923|asociación|extra/);
  const unsafe = createRequest157SourceFixture({ mutateManifest: (manifest) => ({ ...manifest, entries: [{ ...manifest.entries[0], filename: '../escape.mp3' }, ...manifest.entries.slice(1)] }) });
  assert.throws(() => buildPagesArtifact(unsafe), /ruta|escape/);
  const folaOnly = createRequest157SourceFixture({ includeFolaOnly: true });
  assert.throws(() => buildPagesArtifact(folaOnly), /manifiesto editorial/);
});

test('Request #157 E02: validación reproducible inspecciona el artefacto real y no el árbol fuente', () => {
  const fixture = createRequest157Artifact();
  fs.rmSync(path.join(fixture.root, 'assets/audio/editorial/es-419/evento_bienvenida.mp3'));
  assert.doesNotThrow(() => validateStaticAudioArtifact({ artifactRoot: fixture.output }));
  assert.equal(JSON.parse(fs.readFileSync(path.join(fixture.output, 'assets/audio/editorial/manifest.json'))).entries.length, 1923);
});

test('Request #157 E02: falta un manifiesto por locale no certifica el artefacto', () => {
  const fixture = createRequest157Artifact();
  fs.rmSync(path.join(fixture.output, 'assets/audio/editorial/pt-BR/manifest.json'));
  assert.throws(() => validateStaticAudioArtifact({ artifactRoot: fixture.output }), /pt-BR/);
});

test('Request #157 E02: build Pages rechaza MP3 sin manifiesto certificado', () => {
  const fixture = createRequest157SourceFixture();
  fs.rmSync(path.join(fixture.root, 'assets/audio/editorial'), { recursive: true, force: true });
  assert.throws(() => buildPagesArtifact(fixture), /manifiesto editorial certificado/);
  assert.equal(fs.existsSync(fixture.output), false);
});

test('Request #157 E02: el build de producción Pages falla si falta el lote editorial certificado', () => {
  const fixture = createRequest157SourceFixture({ includeFolaOnly: true });
  const scriptDir = path.join(fixture.root, 'scripts');
  fs.mkdirSync(scriptDir, { recursive: true });
  fs.copyFileSync(path.resolve('scripts/build-pages-artifact.mjs'), path.join(scriptDir, 'build-pages-artifact.mjs'));
  fs.copyFileSync(path.resolve('scripts/static-audio-artifact-packaging.mjs'), path.join(scriptDir, 'static-audio-artifact-packaging.mjs'));
  assert.throws(
    () => execFileSync(process.execPath, [path.join(scriptDir, 'build-pages-artifact.mjs')], { cwd: fixture.root, stdio: 'pipe' }),
    (error) => error.status !== 0 && /manifiesto editorial certificado/.test(error.stderr.toString())
  );
  assert.equal(fs.existsSync(fixture.output), false);
});

test('Request #157 E02: la excepción sin lote editorial es solo para fixture no aprobatorio y no certifica', () => {
  const fixture = createRequest157SourceFixture({ includeFolaOnly: true });
  const summary = buildPagesArtifact({ ...fixture, allowMissingEditorialAudio: true });
  assert.equal(summary.editorialMp3, 0);
  assert.equal(summary.certified, false);
  assert.ok(fs.existsSync(path.join(fixture.output, 'index.html')));
  assert.equal(fs.existsSync(path.join(fixture.output, 'assets/audio/editorial/manifest.json')), false);
  assert.throws(() => validateStaticAudioArtifact({ artifactRoot: fixture.output }));
});
