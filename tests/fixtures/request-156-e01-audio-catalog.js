import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { APPROVED_AUDIO_LOCALES, APPROVED_AUDIO_RESOURCES_PER_LOCALE, mp3Metadata } from '../../js/editorial-manifest-importer.js';

const FRAME_LENGTH = 417;
export const REQUEST_156_MP3 = (() => {
  const frame = Buffer.alloc(FRAME_LENGTH, 0);
  frame[0] = 0xff; frame[1] = 0xfb; frame[2] = 0x90; frame[3] = 0x64;
  return Buffer.concat([frame, frame]);
})();
export const REQUEST_156_SHA256 = crypto.createHash('sha256').update(REQUEST_156_MP3).digest('hex');
export const REQUEST_156_AUDIO_COUNT = APPROVED_AUDIO_RESOURCES_PER_LOCALE;
export const REQUEST_156_LOCALES = APPROVED_AUDIO_LOCALES;

function ids(locale) {
  return Array.from({ length: REQUEST_156_AUDIO_COUNT }, (_, index) => index === 0
    ? 'evento_bienvenida'
    : `request-156-${locale.replace('-', '').toLowerCase()}-${String(index).padStart(3, '0')}`);
}

export function rowsForLocale(locale) {
  return ids(locale).map((audio_id, index) => {
    const text = index === 0 ? `Saludo sintético ${locale}` : `Locución sintética ${locale} ${index}`;
    const row = { locale, audio_id, filename: `${locale}/${audio_id}.mp3`, context: index === 0 ? 'aventura/inicio' : 'fixture/editorial', event: index === 0 ? 'greeting' : 'approved-editorial-fixture', text_visible: text, sha256: REQUEST_156_SHA256 };
    if (locale === 'es-419') Object.assign(row, { texto_es_original: text, texto_es_tts_v4: `${text} ` });
    if (locale === 'pt-BR') Object.assign(row, { pt_BR: text, texto_pt_BR_tts_v4: `${text} ` });
    if (locale === 'en-US') Object.assign(row, { en_US: text, texto_en_US_tts_v4: `${text} ` });
    return Object.freeze(row);
  });
}

export const REQUEST_156_ROWS = Object.freeze(REQUEST_156_LOCALES.flatMap(rowsForLocale));

export function request156Tsv(rows = REQUEST_156_ROWS) {
  const headers = ['locale', 'audio_id', 'filename', 'text_visible', 'texto_es_original', 'texto_es_tts_v4', 'pt_BR', 'texto_pt_BR_tts_v4', 'en_US', 'texto_en_US_tts_v4', 'context', 'event', 'sha256'];
  return `${headers.join('\t')}\n${rows.map((row) => headers.map((header) => row[header] ?? '').join('\t')).join('\n')}\n`;
}

export function createRequest156Fixture({ rows = REQUEST_156_ROWS, mutate } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `multiplo-request-156-${process.pid}-`));
  const effectiveRows = rows.map((row) => Object.freeze({ ...row, ...(mutate?.(row) ?? {}) }));
  for (const row of effectiveRows) {
    const file = path.join(root, row.filename);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, REQUEST_156_MP3);
  }
  return { root, rows: effectiveRows, bytes: REQUEST_156_MP3.length, metadata: mp3Metadata(REQUEST_156_MP3) };
}

export function expectedCatalogShape() {
  return { locales: [...REQUEST_156_LOCALES], perLocale: REQUEST_156_AUDIO_COUNT, total: REQUEST_156_AUDIO_COUNT * REQUEST_156_LOCALES.length, bytes: REQUEST_156_MP3.length, sha256: REQUEST_156_SHA256, format: 'mp3' };
}
