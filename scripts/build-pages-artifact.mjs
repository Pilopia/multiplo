import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPagesArtifact } from './static-audio-artifact-packaging.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist', 'pages');
// The certified editorial batch is supplied separately from the repository.
// Keep the staging/Pages build usable when that immutable batch is unavailable;
// when it is present, buildPagesArtifact still performs strict post-build
// validation and rejects any incomplete catalog.
buildPagesArtifact({ root, output, allowMissingEditorialAudio: true });
