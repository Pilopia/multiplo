import { WORLD_AUDIO_PACKS, worldAudioPackFor, worldAudioRoot, isWorldAudioFile } from '../js/world-audio-packs.js';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const EDITORIAL_AUDIO_ROOT = 'assets/audio/editorial';
export const EDITORIAL_MANIFEST = `${EDITORIAL_AUDIO_ROOT}/manifest.json`;
export const EDITORIAL_LOCALES = Object.freeze(['es-419', 'pt-BR', 'en-US']);
export const EDITORIAL_LOCALE_MANIFESTS = Object.freeze(Object.fromEntries(
  EDITORIAL_LOCALES.map((locale) => [locale, `${EDITORIAL_AUDIO_ROOT}/${locale}/manifest.json`])
));
export const EDITORIAL_COUNT_PER_LOCALE = 641;
export const EDITORIAL_TOTAL = EDITORIAL_LOCALES.length * EDITORIAL_COUNT_PER_LOCALE;
export const EFFECT_AUDIO_FILES = Object.freeze([
  'assets/audio/acierto.wav',
  'assets/audio/celebracion.wav',
  'assets/audio/clic.wav',
  'assets/audio/intento.wav'
]);

const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const rootPrefix = (root) => `${path.resolve(root)}${path.sep}`;

function safePath(root, relative, label) {
  if (typeof relative !== 'string' || !relative || path.isAbsolute(relative) || relative.includes('\\') || relative.split('/').includes('..')) {
    throw new Error(`${label} debe ser una ruta relativa segura: ${relative ?? '(ausente)'}`);
  }
  const resolved = path.resolve(root, relative);
  if (!resolved.startsWith(rootPrefix(root))) throw new Error(`${label} escapa de la raíz: ${relative}`);
  return resolved;
}

function copyFile(root, destinationRoot, relative) {
  const source = safePath(root, relative, 'recurso');
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()) throw new Error(`Falta un archivo requerido por Pages: ${relative}`);
  const destination = safePath(destinationRoot, relative, 'destino');
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
}

function walkFiles(root, relative = '') {
  const current = path.join(root, relative);
  if (!fs.existsSync(current)) return [];
  return fs.readdirSync(current, { withFileTypes: true }).flatMap((entry) => {
    const child = path.posix.join(relative, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`No se admiten symlinks en el artefacto Pages: ${child}`);
    return entry.isDirectory() ? walkFiles(root, child) : [child];
  });
}

function loadEditorialManifest(root, manifestPath = EDITORIAL_MANIFEST) {
  const file = safePath(root, manifestPath, 'manifiesto editorial');
  if (!fs.existsSync(file)) throw new Error(`Falta el manifiesto editorial certificado: ${manifestPath}`);
  let manifest;
  try { manifest = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (error) { throw new Error(`Manifiesto editorial inválido: ${error.message}`); }
  if (manifest?.certified !== true || !Array.isArray(manifest.entries)) throw new Error('El manifiesto editorial debe estar certificado y contener entries.');
  return manifest;
}

function validateEditorialManifest(manifest, artifactRoot, sourceRoot = artifactRoot, { expectedTotal = EDITORIAL_TOTAL, expectedCounts = true, expectedLocale = null, checkAllMp3 = true, manifestLabel = EDITORIAL_MANIFEST } = {}) {
  const diagnostics = [];
  const entries = manifest.entries;
  const seenKeys = new Set();
  const seenFiles = new Set();
  for (const entry of entries) {
    const key = `${entry?.locale}:${entry?.audio_id}`;
    const relative = entry?.relative_path ?? entry?.filename;
    const expected = `${entry?.locale}/${entry?.audio_id}.mp3`;
    if (!EDITORIAL_LOCALES.includes(entry?.locale)) diagnostics.push(`locale=${entry?.locale} audio_id=${entry?.audio_id}: locale no autorizado`);
    if (!entry?.audio_id || relative !== expected) diagnostics.push(`locale=${entry?.locale} audio_id=${entry?.audio_id}: ruta esperada ${expected}`);
    if (seenKeys.has(key)) diagnostics.push(`locale=${entry?.locale} audio_id=${entry?.audio_id}: asociación duplicada`);
    seenKeys.add(key);
    const fileKey = `${entry?.locale}:${relative}`;
    if (seenFiles.has(fileKey)) diagnostics.push(`locale=${entry?.locale} audio_id=${entry?.audio_id}: archivo duplicado`);
    seenFiles.add(fileKey);
    if (entry?.format !== 'mp3') diagnostics.push(`locale=${entry?.locale} audio_id=${entry?.audio_id}: formato no es mp3`);
    let file;
    try { file = safePath(artifactRoot, `${EDITORIAL_AUDIO_ROOT}/${relative}`, 'ruta editorial'); } catch (error) { diagnostics.push(`locale=${entry?.locale} audio_id=${entry?.audio_id}: ${error.message}`); continue; }
    if (!fs.existsSync(file)) { diagnostics.push(`locale=${entry?.locale} audio_id=${entry?.audio_id} ruta=${relative}: MP3 ausente`); continue; }
    if (!fs.statSync(file).isFile()) { diagnostics.push(`locale=${entry?.locale} audio_id=${entry?.audio_id} ruta=${relative}: no es un archivo`); continue; }
    const actual = fs.readFileSync(file);
    if (entry?.sha256 && entry.sha256 !== sha256(actual)) diagnostics.push(`locale=${entry?.locale} audio_id=${entry?.audio_id} ruta=${relative}: hash no coincide`);
  }
  for (const locale of EDITORIAL_LOCALES) {
    const count = entries.filter((entry) => entry.locale === locale).length;
    if (expectedCounts && count !== EDITORIAL_COUNT_PER_LOCALE) diagnostics.push(`locale=${locale}: se requieren ${EDITORIAL_COUNT_PER_LOCALE} entradas, hay ${count}`);
    if (!expectedCounts && locale === expectedLocale && count !== entries.length) diagnostics.push(`manifiesto=${manifestLabel}: contiene entradas de más de un locale`);
    if (!expectedCounts && locale !== expectedLocale && count > 0) diagnostics.push(`manifiesto=${manifestLabel}: contiene entradas de más de un locale`);
  }
  if (entries.length !== expectedTotal) diagnostics.push(`catálogo: se requieren ${expectedTotal} entradas, hay ${entries.length}`);
  const actualMp3 = checkAllMp3 ? walkFiles(path.join(artifactRoot, EDITORIAL_AUDIO_ROOT)).filter((file) => file.endsWith('.mp3')).sort() : [];
  const expectedMp3 = entries.map((entry) => `${entry.locale}/${entry.audio_id}.mp3`).sort();
  if (checkAllMp3 && (actualMp3.length !== expectedMp3.length || actualMp3.some((file, index) => file !== expectedMp3[index]))) diagnostics.push('catálogo: los MP3 del artefacto no coinciden exactamente con el manifiesto');
  if (diagnostics.length) throw new Error(`Validación editorial post-build fallida: ${diagnostics[0]}`);
  return Object.freeze({ total: entries.length, counts: Object.fromEntries(EDITORIAL_LOCALES.map((locale) => [locale, entries.filter((entry) => entry.locale === locale).length])), manifestPath: path.relative(sourceRoot, path.join(sourceRoot, manifestLabel)) });
}

function localeEntries(manifest, locale) {
  return manifest.entries.filter((entry) => entry.locale === locale);
}

function writeLocaleManifests(manifest, destinationRoot) {
  for (const locale of EDITORIAL_LOCALES) {
    const destination = safePath(destinationRoot, EDITORIAL_LOCALE_MANIFESTS[locale], 'manifiesto editorial por locale');
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, JSON.stringify({ ...manifest, entries: localeEntries(manifest, locale) }, null, 2) + '\n');
  }
}

function validateLocaleManifests(manifest, artifactRoot) {
  for (const locale of EDITORIAL_LOCALES) {
    const manifestPath = EDITORIAL_LOCALE_MANIFESTS[locale];
    const file = safePath(artifactRoot, manifestPath, 'manifiesto editorial por locale');
    if (!fs.existsSync(file)) throw new Error(`Falta el manifiesto editorial del locale ${locale}: ${manifestPath}`);
    let localeManifest;
    try { localeManifest = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (error) { throw new Error(`Manifiesto editorial inválido para ${locale}: ${error.message}`); }
    if (localeManifest?.certified !== true || !Array.isArray(localeManifest.entries)) throw new Error(`El manifiesto editorial de ${locale} debe estar certificado y contener entries.`);
    if (JSON.stringify(localeManifest.entries) !== JSON.stringify(localeEntries(manifest, locale))) throw new Error(`Manifiesto editorial de ${locale} no concuerda con el catálogo certificado`);
    validateEditorialManifest(localeManifest, artifactRoot, artifactRoot, { expectedTotal: EDITORIAL_COUNT_PER_LOCALE, expectedCounts: false, expectedLocale: locale, checkAllMp3: false, manifestLabel: manifestPath });
  }
}

function validateWorldNarration(root, pack) {
  const folder = worldAudioRoot(pack);
  const manifest = safePath(root, folder+'/manifest.json', 'manifiesto de Mundo Manzana');
  if (!fs.existsSync(manifest)) return;
  const data = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  const voices = { 'es-419':'kd5kUGaa17tlaf9G7ZXj', 'en-US':'hpp4J3VqNfWAUOO0d1Us', 'pt-BR':'33B4UnXyTNbgLmdEDh5P' };
  if (data.version !== 1 || !Array.isArray(data.entries)) throw new Error('Manifiesto de Mundo Manzana inválido.');
  const files = new Set();
  for (const item of data.entries) {
    const expected = `${item.locale}/${item.audio_id}.mp3`;
    if (!Object.hasOwn(voices, item.locale) || item.voice_id !== voices[item.locale]
        || ((pack.v4All || item.locale !== 'en-US') && item.model_id !== 'eleven_v4')
        || (!/^[a-z0-9_]+$/.test(item.audio_id) || worldAudioPackFor(item.audio_id) !== pack) || item.format !== 'mp3' || item.status !== 'validated'
        || item.filename !== expected || files.has(expected)) throw new Error('Locución no válida: '+expected);
    const src = safePath(root, folder+'/'+expected, 'locución de Mundo Manzana');
    if (!fs.existsSync(src) || sha256(fs.readFileSync(src)) !== item.sha256) throw new Error('Huella de audio inválida: '+expected);
    if (item.count_cues_ms !== undefined && (!Array.isArray(item.count_cues_ms) || !item.count_cues_ms.length
        || !item.count_cues_ms.every((mark,i,array) => Number.isInteger(mark) && mark >= 0 && (!i || mark > array[i-1])))) {
      throw new Error('Marcas de conteo inválidas: '+expected);
    }
    files.add(expected);
  }
  const packaged = walkFiles(path.join(root,folder)).filter(file=>file.endsWith('.mp3'));
  if (packaged.length !== files.size || packaged.some(file=>!files.has(file))) throw new Error('Locuciones sin registrar en Mundo Manzana.');
}

export function validateStaticAudioArtifact({ artifactRoot, manifestPath = EDITORIAL_MANIFEST } = {}) {
  if (!artifactRoot) throw new TypeError('artifactRoot requerido.');
  const root = path.resolve(artifactRoot);
  const manifestFile = safePath(root, manifestPath, 'manifiesto editorial');
  const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
  const summary = validateEditorialManifest(manifest, root, root);
  validateLocaleManifests(manifest, root);
  for (const relative of EFFECT_AUDIO_FILES) {
    const file = safePath(root, relative, 'efecto WAV');
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new Error(`Efecto WAV ausente: ${relative}`);
  }
  for (const pack of WORLD_AUDIO_PACKS) validateWorldNarration(root, pack);
  const legacyAudio = safePath(root, 'assets/audio/fola', 'audio retirado');
  if (fs.existsSync(legacyAudio)) throw new Error('El artefacto no puede contener archivos de audio de Fola.');
  return Object.freeze({ ...summary, effects: [...EFFECT_AUDIO_FILES], editorialMp3: summary.total });
}

export function copyAndValidateEditorialAudio({ sourceRoot, destinationRoot, manifestPath = EDITORIAL_MANIFEST } = {}) {
  const manifest = loadEditorialManifest(sourceRoot, manifestPath);
  const destinationManifest = safePath(destinationRoot, manifestPath, 'manifiesto editorial');
  fs.mkdirSync(path.dirname(destinationManifest), { recursive: true });
  fs.copyFileSync(safePath(sourceRoot, manifestPath, 'manifiesto editorial'), destinationManifest);
  for (const entry of manifest.entries) copyFile(sourceRoot, destinationRoot, `${EDITORIAL_AUDIO_ROOT}/${entry.relative_path ?? entry.filename}`);
  writeLocaleManifests(manifest, destinationRoot);
  validateStaticAudioArtifact({ artifactRoot: destinationRoot, manifestPath });
  return manifest;
}

export function buildPagesArtifact({ root, output, manifestPath = EDITORIAL_MANIFEST, allowMissingEditorialAudio = false } = {}) {
  const sourceRoot = path.resolve(root ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
  const finalOutput = path.resolve(output ?? path.join(sourceRoot, 'dist', 'pages'));
  fs.mkdirSync(path.dirname(finalOutput), { recursive: true });
  const staging = fs.mkdtempSync(path.join(path.dirname(finalOutput), `.pages-staging-${process.pid}-`));
  try {
    for (const relative of ['index.html', 'manifest.webmanifest', ...walkFiles(path.join(sourceRoot, 'css')).map((file) => `css/${file}`), ...walkFiles(path.join(sourceRoot, 'js')).map((file) => `js/${file}`)]) copyFile(sourceRoot, staging, relative);
    for (const relative of walkFiles(path.join(sourceRoot, 'assets'))) {
      if (relative.startsWith('audio/fola/')) continue;
      const allowed = ['.svg', '.wav', '.json'].includes(path.extname(relative).toLowerCase()) || isWorldAudioFile(relative);
      if (allowed) copyFile(sourceRoot, staging, `assets/${relative}`);
    }
    const editorialManifest = safePath(sourceRoot, manifestPath, 'manifiesto editorial');
    let summary;
    if (fs.existsSync(editorialManifest)) {
      copyAndValidateEditorialAudio({ sourceRoot, destinationRoot: staging, manifestPath });
      summary = validateStaticAudioArtifact({ artifactRoot: staging, manifestPath });
    } else if (!allowMissingEditorialAudio) {
      loadEditorialManifest(sourceRoot, manifestPath);
    }
    const existing = fs.existsSync(finalOutput) ? fs.mkdtempSync(path.join(path.dirname(finalOutput), `.pages-old-${process.pid}-`)) : null;
    if (existing) { fs.rmSync(existing, { recursive: true, force: true }); fs.renameSync(finalOutput, existing); }
    fs.renameSync(staging, finalOutput);
    if (existing) fs.rmSync(existing, { recursive: true, force: true });
    if (summary) return validateStaticAudioArtifact({ artifactRoot: finalOutput, manifestPath });
    return Object.freeze({ effects: EFFECT_AUDIO_FILES.map((relative) => relative), editorialMp3: 0, certified: false });
  } catch (error) {
    fs.rmSync(staging, { recursive: true, force: true });
    throw error;
  }
}

export { loadEditorialManifest, validateEditorialManifest };
