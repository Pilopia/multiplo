import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildPagesArtifact } from '../../scripts/static-audio-artifact-packaging.mjs';
import { EFFECT_AUDIO_FILES, EDITORIAL_AUDIO_ROOT, EDITORIAL_LOCALES } from '../../scripts/static-audio-artifact-packaging.mjs';
import { createRequest156Fixture, request156Tsv } from './request-156-e01-audio-catalog.js';
import { importEditorialManifest, serializeManifest } from '../../js/editorial-manifest-importer.js';

const projectRoot = path.resolve(new URL('../..', import.meta.url).pathname);

export function createRequest157SourceFixture({ mutateManifest, removeFile = null, includeFolaOnly = false } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `multiplo-request-157-${process.pid}-`));
  for (const file of ['index.html', 'manifest.webmanifest']) fs.copyFileSync(path.join(projectRoot, file), path.join(root, file));
  for (const directory of ['css', 'js', 'assets']) fs.cpSync(path.join(projectRoot, directory), path.join(root, directory), { recursive: true });
  const fola = path.join(root, 'assets/audio/fola/audios');
  fs.mkdirSync(fola, { recursive: true });
  const clips = Array.from({ length: 490 }, (_, index) => ({ id: `fola-${index}`, file: `audios/historical-${String(index).padStart(3, '0')}.wav` }));
  for (const [index, clip] of clips.entries()) fs.writeFileSync(path.join(root, 'assets/audio/fola', clip.file), Buffer.from(`fola-${index}`));
  fs.writeFileSync(path.join(root, 'assets/audio/fola/manifest.json'), JSON.stringify({ clip_count: 490, clips }));
  if (includeFolaOnly) {
    fs.rmSync(path.join(root, EDITORIAL_AUDIO_ROOT), { recursive: true, force: true });
  } else {
    const importedRoot = createRequest156Fixture();
    const imported = importEditorialManifest({ tsv: request156Tsv(importedRoot.rows), audioDir: importedRoot.root, catalogVersion: 'req-156-e01-v1', enforceApprovedCounts: true });
    const editorial = path.join(root, EDITORIAL_AUDIO_ROOT);
    fs.mkdirSync(editorial, { recursive: true });
    for (const entry of imported.manifest.entries) {
      const target = path.join(editorial, entry.filename);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(path.join(importedRoot.root, entry.filename), target);
    }
    const manifest = mutateManifest ? mutateManifest(structuredClone(imported.manifest)) : imported.manifest;
    fs.writeFileSync(path.join(editorial, 'manifest.json'), serializeManifest(manifest));
    if (removeFile) fs.rmSync(path.join(editorial, removeFile), { force: true });
  }
  return { root, output: path.join(root, 'dist/pages') };
}

export function createRequest157Artifact(options = {}) {
  const fixture = createRequest157SourceFixture(options);
  return { ...fixture, summary: buildPagesArtifact(fixture) };
}

export function expectedRequest157Shape() {
  return { locales: [...EDITORIAL_LOCALES], perLocale: 641, total: 1923, effects: [...EFFECT_AUDIO_FILES] };
}

export function sha256(value) { return crypto.createHash('sha256').update(value).digest('hex'); }
