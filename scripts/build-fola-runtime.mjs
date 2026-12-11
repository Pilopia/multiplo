import fs from 'node:fs';

const source = JSON.parse(fs.readFileSync(new URL('../docs/FOLA_ADVENTURE_CATALOG.json', import.meta.url), 'utf8'));
if (source.language !== 'es' || !Array.isArray(source.clips)) throw new Error('Catálogo FOLA inválido.');
const texts = Object.fromEntries(source.clips.filter((clip) => clip.id && typeof clip.text === 'string' && clip.text.trim()).map((clip) => [clip.id, clip.text]));
const output = `/** Generado por scripts/build-fola-runtime.mjs. Fuente: docs/FOLA_ADVENTURE_CATALOG.json. */\nexport const FOLA_RUNTIME_LANGUAGE = 'es';\nexport const FOLA_RUNTIME_TEXT = Object.freeze(${JSON.stringify(texts, null, 2)});\nexport function getFolaText(id) { return FOLA_RUNTIME_TEXT[id] || ''; }\n`;
fs.writeFileSync(new URL('../js/fola-adventure-text.js', import.meta.url), output);
