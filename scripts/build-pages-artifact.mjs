import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPagesArtifact } from './static-audio-artifact-packaging.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist', 'pages');
buildPagesArtifact({ root, output, allowMissingEditorialAudio: true });
