import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const MANIFEST_SCHEMA_VERSION = 'req-75-v1';
export const MANIFEST_STATUSES = Object.freeze(['validated', 'rejected', 'unconfirmed']);
export const MANIFEST_PROVENANCE = Object.freeze(['fixture', 'authorized-preflight', 'local']);
const REQUIRED_COLUMNS = Object.freeze(['locale', 'audio_id', 'filename', 'context', 'event']);
const LOCALES = Object.freeze(['es-419', 'pt-BR', 'en-US']);
export const REQUIRED_PREFLIGHT_MP3_LOCALES = LOCALES;
export const REQUEST_76_LOCALE = 'es-419';
export const REQUEST_76_EXPECTED_RESOURCES = 641;
export const APPROVED_AUDIO_LOCALES = LOCALES;
export const APPROVED_AUDIO_RESOURCES_PER_LOCALE = 641;
export const APPROVED_AUDIO_RESOURCE_TOTAL = APPROVED_AUDIO_RESOURCES_PER_LOCALE * APPROVED_AUDIO_LOCALES.length;

export function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function diagnostic(row, rule, message) {
  return Object.freeze({
    url: row?.url ?? row?.source_url ?? null,
    origin: row?.origin ?? row?.source ?? row?.url ?? row?.source_url ?? null,
    line: row?.line ?? null,
    locale: row?.locale ?? null,
    audio_id: row?.audio_id ?? null,
    filename: row?.filename ?? null,
    rule,
    message: String(message)
  });
}

function parseTsvLine(line, lineNumber) {
  const cells = line.split('\t');
  return Object.freeze({ line: lineNumber, cells });
}

export function parseEditorialTsv(input) {
  const text = Buffer.isBuffer(input) ? input.toString('utf8') : String(input ?? '');
  if (!text.trim()) throw new Error('TSV vacío.');
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.length > 0);
  const header = parseTsvLine(lines[0], 1).cells;
  if (header.some((cell) => cell.includes(',') || cell.trim() === '')) throw new Error('Cabecera TSV inválida.');
  const missing = REQUIRED_COLUMNS.filter((column) => !header.includes(column));
  if (missing.length) throw new Error(`Columnas TSV faltantes: ${missing.join(', ')}.`);
  const rows = [];
  for (let index = 1; index < lines.length; index += 1) {
    const parsed = parseTsvLine(lines[index], index + 1);
    if (parsed.cells.length !== header.length) throw new Error(`TSV inválido en línea ${index + 1}: número de columnas inesperado.`);
    const row = Object.fromEntries(header.map((name, column) => [name, parsed.cells[column]]));
    row.line = index + 1;
    rows.push(Object.freeze(row));
  }
  return Object.freeze(rows);
}

function readResource(audioDir, filename) {
  if (typeof filename !== 'string' || !filename || path.isAbsolute(filename) || filename.includes('..')) {
    throw new Error('filename fuera de la carpeta de recursos.');
  }
  const resolved = path.resolve(audioDir, filename);
  if (!resolved.startsWith(`${path.resolve(audioDir)}${path.sep}`)) throw new Error('filename fuera de la carpeta de recursos.');
  return fs.readFileSync(resolved);
}

function validateFilename(row, audioDir) {
  if (typeof row?.filename !== 'string' || !row.filename) throw new Error('ruta de audio ausente.');
  if (path.isAbsolute(row.filename) || row.filename.includes('..')) throw new Error('ruta de audio fuera de la carpeta autorizada.');
  const expected = `${row.locale}/${row.audio_id}.mp3`;
  if (row.filename !== expected) throw new Error(`nombre/ruta no coincide: esperado ${expected}.`);
  const resolved = path.resolve(audioDir, row.filename);
  if (!resolved.startsWith(`${path.resolve(audioDir)}${path.sep}`)) throw new Error('ruta de audio fuera de la carpeta autorizada.');
}

function readResourceWithCause(audioDir, row) {
  let nameError = null;
  try {
    validateFilename(row, audioDir);
  } catch (error) {
    if (error.message.includes('nombre/ruta')) nameError = error;
    else return { error, rule: 'audio.path_invalid' };
  }
  try {
    const stat = fs.statSync(path.resolve(audioDir, row.filename));
    if (!stat.isFile()) return { error: new Error('recurso no es un archivo.'), rule: 'association.missing', nameError };
    if (stat.size === 0) return { error: new Error('archivo vacío.'), rule: 'audio.empty' };
    return { bytes: fs.readFileSync(path.resolve(audioDir, row.filename)), nameError };
  } catch (error) {
    const code = error?.code === 'EACCES' || error?.code === 'EPERM' ? 'audio.permission_denied' : 'association.missing';
    return { error: new Error(code === 'audio.permission_denied' ? 'permiso de lectura insuficiente.' : 'archivo ausente.'), rule: code, nameError };
  }
}

function mp3Metadata(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 4) throw new Error('MP3 vacío o truncado.');
  let offset = 0; let end = bytes.length;
  if (bytes.length >= 10 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    const size = ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f);
    offset = 10 + size;
  }
  if (end - offset >= 128 && bytes[end - 128] === 0x54 && bytes[end - 127] === 0x41 && bytes[end - 126] === 0x47) {
    end -= 128;
  }
  let frames = 0; let sampleRate = 0; let bitrate = 0;
  while (offset + 4 <= end) {
    if (bytes[offset] !== 0xff || (bytes[offset + 1] & 0xe0) !== 0xe0) {
      if (!frames) throw new Error('MP3 sin cabecera MPEG válida.');
      break;
    }
    const header = bytes.readUInt32BE(offset);
    const version = (header >>> 19) & 3;
    const layer = (header >>> 17) & 3;
    const bitrateIndex = (header >>> 12) & 15;
    const rateIndex = (header >>> 10) & 3;
    const rates = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
    if (version === 1 || layer !== 1 || bitrateIndex === 0 || bitrateIndex === 15 || rateIndex === 3) throw new Error('Cabecera MP3 no decodificable.');
    const rate = rates[version]?.[rateIndex];
    if (!rate) throw new Error('Frecuencia MP3 no soportada.');
    const tables = version === 3 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
    const kbps = tables[bitrateIndex];
    const frameLength = Math.floor((144 * kbps * 1000) / rate) + ((header >>> 9) & 1);
    if (frameLength < 4 || offset + frameLength > end) throw new Error('MP3 truncado: falta una trama completa.');
    frames += 1; sampleRate = rate; bitrate = kbps; offset += frameLength;
  }
  if (!frames || offset !== end) throw new Error('MP3 contiene datos no decodificables.');
  return { format: 'mp3', duration_ms: Math.round((frames * 1152 * 1000) / sampleRate), bitrate_kbps: bitrate };
}

function textFields(row) {
  const values = ['texto_es_original', 'texto_es_tts_v4', 'text_visible', 'pt_BR', 'texto_pt_BR_tts_v4', 'en_US', 'texto_en_US_tts_v4']
    .filter((field) => typeof row[field] === 'string' && row[field].length > 0);
  if (!values.length) throw new Error('TSV sin texto editorial.');
  return Object.fromEntries(values.map((field) => [field, row[field]]));
}

function visibleText(row) {
  if (row?.locale === 'pt-BR') return row.pt_BR ?? row.text_visible ?? row.texto_pt_BR_tts_v4;
  if (row?.locale === 'en-US') return row.en_US ?? row.text_visible ?? row.texto_en_US_tts_v4;
  return row?.texto_es_original ?? row?.text_visible ?? row?.texto_es_tts_v4;
}

export function importEditorialManifest({ tsv, audioDir, catalogVersion, provenance = 'fixture', expectedTransport = null, locales = LOCALES, expectedRows = null, enforceApprovedCounts = false, expectedCount = APPROVED_AUDIO_RESOURCES_PER_LOCALE } = {}) {
  if (!catalogVersion) throw new TypeError('catalogVersion requerido.');
  if (!MANIFEST_PROVENANCE.includes(provenance)) throw new TypeError(`provenance inválida: ${provenance}`);
  const enforceCounts = enforceApprovedCounts || String(catalogVersion).startsWith('req-156');
  const approvedBatch = String(catalogVersion).startsWith('req-156');
  let rows;
  try { rows = Array.isArray(tsv) ? tsv : parseEditorialTsv(tsv); } catch (error) { return { manifest: null, diagnostics: [diagnostic(null, 'tsv.invalid', error.message)], transport: expectedTransport }; }
  const allowedLocales = new Set(approvedBatch ? LOCALES : (Array.isArray(locales) ? locales : LOCALES));
  const requiredCount = approvedBatch ? APPROVED_AUDIO_RESOURCES_PER_LOCALE : expectedCount;
  const expectedByKey = new Map((Array.isArray(expectedRows) ? expectedRows : []).map((row) => [`${row.locale}:${row.audio_id}`, row]));
  const seen = new Set(); const seenFiles = new Set(); const entries = []; const diagnostics = [];
  for (const row of rows) {
    const key = `${row.locale}:${row.audio_id}`;
    if (!allowedLocales.has(row.locale)) continue;
    if (!LOCALES.includes(row.locale)) { diagnostics.push(diagnostic(row, 'locale.invalid', 'locale no autorizado.')); continue; }
    if (seen.has(key)) { diagnostics.push(diagnostic(row, 'audio_id.ambiguous', 'locale/audio_id duplicado o ambiguo.')); continue; }
    seen.add(key);
    const resource = readResourceWithCause(audioDir, row);
    if (resource.nameError) diagnostics.push(diagnostic(row, 'audio.name_mismatch', resource.nameError.message));
    if (resource.error) { diagnostics.push(diagnostic(row, resource.rule, resource.error.message)); continue; }
    const filenameKey = `${row.locale}:${row.filename}`;
    const fileDuplicate = seenFiles.has(filenameKey);
    if (fileDuplicate) diagnostics.push(diagnostic(row, 'audio.file_duplicate', 'archivo MP3 asociado a más de un audio_id.'));
    else seenFiles.add(filenameKey);
    const bytes = resource.bytes;
    const actualHash = sha256(bytes);
    if (row.sha256 && row.sha256 !== actualHash) { diagnostics.push(diagnostic(row, 'hash.mismatch', `SHA-256 esperado ${row.sha256}, obtenido ${actualHash}.`)); continue; }
    let metadata;
    try { metadata = mp3Metadata(bytes); } catch (error) { diagnostics.push(diagnostic(row, 'audio.invalid', error.message)); continue; }
    try {
      const text = textFields(row);
      const expected = expectedByKey.get(key);
      if (expected && expected.text !== undefined && expected.text !== visibleText(row)) throw new Error(`texto ${row.locale} no coincide con la fila editorial.`);
      if (expected && expected.context !== undefined && expected.context !== row.context) throw new Error('contexto editorial no coincide con la fila editorial.');
      if (!fileDuplicate) entries.push({ locale: row.locale, audio_id: row.audio_id, filename: row.filename, ...(row.url ? { url: row.url } : {}), ...text, context: row.context, event: row.event, sha256: actualHash, bytes: bytes.length, duration_ms: metadata.duration_ms, format: metadata.format, catalog_version: catalogVersion, provenance, status: 'validated' });
    } catch (error) { diagnostics.push(diagnostic(row, 'tsv.invalid', error.message)); }
  }
  for (const [key, expected] of expectedByKey) {
    if (!entries.some((entry) => `${entry.locale}:${entry.audio_id}` === key)) {
      diagnostics.push(diagnostic(expected, 'association.missing', 'recurso esperado no fue validado.'));
    }
  }
  if (enforceCounts) {
    for (const locale of allowedLocales) {
      const rowCount = rows.filter((row) => row.locale === locale).length;
      const validCount = entries.filter((entry) => entry.locale === locale).length;
      if (rowCount !== requiredCount || validCount !== requiredCount) {
        diagnostics.push(diagnostic({ locale, audio_id: null, filename: null }, 'catalog.count_mismatch', `se requieren ${requiredCount} filas y archivos válidos para ${locale}; filas=${rowCount}, válidos=${validCount}.`));
      }
    }
  }
  entries.sort((a, b) => `${a.locale}\u0000${a.audio_id}`.localeCompare(`${b.locale}\u0000${b.audio_id}`));
  const pending = Object.freeze(diagnostics.map((item) => Object.freeze({ ...item, status: 'pending' })));
  const expectedTotal = enforceCounts ? requiredCount * allowedLocales.size : null;
  const manifest = { schema_version: MANIFEST_SCHEMA_VERSION, catalog_version: catalogVersion, provenance, scope: [...allowedLocales], entries, pending, certified: pending.length === 0 && entries.length > 0 && (!expectedTotal || entries.length === expectedTotal), certification: enforceCounts ? { mode: 'approved-batch', expected_per_locale: requiredCount, expected_total: expectedTotal } : { mode: 'scoped' } };
  return Object.freeze({ manifest: Object.freeze(manifest), diagnostics: Object.freeze(diagnostics), pending, certified: manifest.certified, transport: expectedTransport ?? null });
}

export function serializeManifest(manifest) {
  if (!manifest || !Array.isArray(manifest.entries)) throw new TypeError('Manifiesto inválido.');
  return `${JSON.stringify({ ...manifest, entries: [...manifest.entries].sort((a, b) => `${a.locale}\u0000${a.audio_id}`.localeCompare(`${b.locale}\u0000${b.audio_id}`)) }, null, 2)}\n`;
}

export function runPreflight({ tsv, mp3Samples = [], probe, locales = REQUIRED_PREFLIGHT_MP3_LOCALES } = {}) {
  if (typeof probe !== 'function') throw new TypeError('probe de preflight requerido.');
  if (!Array.isArray(mp3Samples)) throw new TypeError('mp3Samples debe ser una lista.');
  const suppliedLocales = new Set(mp3Samples.map((sample) => sample?.locale));
  const requiredLocales = Array.isArray(locales) ? locales : REQUIRED_PREFLIGHT_MP3_LOCALES;
  const missingLocales = requiredLocales.filter((locale) => !suppliedLocales.has(locale));
  if (missingLocales.length) {
    throw new Error(`Preflight MP3 incompleto; falta al menos una muestra para: ${missingLocales.join(', ')}.`);
  }
  const targets = [{ type: 'tsv', url: tsv?.url, locale: tsv?.locale ?? null, audio_id: null }, ...mp3Samples.map((sample) => ({ type: 'mp3', url: sample.url, locale: sample.locale, audio_id: sample.audio_id }))];
  return Promise.all(targets.map(async (target) => {
    try {
      const result = await probe(target);
      return Object.freeze({ ...target, status: 'confirmed', error: null, detail: result ?? null });
    } catch (error) {
      return Object.freeze({ ...target, status: 'no confirmado', error: error instanceof Error ? error.message : String(error) });
    }
  }));
}

export function fixtureEvidence({ preflight, manifest }) {
  const blocked = (preflight || []).filter((item) => item.status !== 'confirmed');
  return Object.freeze({ provenance: 'fixture', real_importation: blocked.length === 0 ? 'no certificada' : 'no confirmada', transport_blocked: blocked.map(({ type, url, locale, audio_id, error }) => ({ type, url, locale, audio_id, error })), manifest_sha256: manifest ? sha256(serializeManifest(manifest)) : null });
}

export { mp3Metadata };
