import crypto from 'node:crypto';
import { REQUEST_75_MP3 } from './request-75-manifest.js';
import { FOLA_APPLICATION_IDS } from '../../js/fola-catalog.js';
import { REQUEST_78_AUDIO_COUNT } from '../../js/request-78-audio.js';

export const REQUEST_78_MP3 = REQUEST_75_MP3;
export const REQUEST_78_SHA256 = crypto.createHash('sha256').update(REQUEST_78_MP3).digest('hex');
export const REQUEST_78_SHARED_AUDIO_ID = 'evento_bienvenida';
export const REQUEST_78_TEXT = 'Hi! Let us discover how things multiply.';
export const REQUEST_78_CONTEXT = 'aventura/inicio';
const ids = [REQUEST_78_SHARED_AUDIO_ID, ...FOLA_APPLICATION_IDS.filter((id) => id !== REQUEST_78_SHARED_AUDIO_ID), ...Array.from({ length: REQUEST_78_AUDIO_COUNT }, (_, index) => `approved-en-fixture-${String(index + 1).padStart(3, '0')}`)];

export const REQUEST_78_APPROVED_ROWS = Object.freeze(Array.from({ length: REQUEST_78_AUDIO_COUNT }, (_, index) => {
  const audio_id = ids[index];
  const text = index === 0 ? REQUEST_78_TEXT : `English editorial fixture ${String(index + 1).padStart(3, '0')}`;
  return Object.freeze({ locale: 'en-US', audio_id, filename: `en-US/${audio_id}.mp3`, context: index === 0 ? REQUEST_78_CONTEXT : 'fixture/editorial', event: index === 0 ? 'greeting' : 'approved-editorial-fixture', text_visible: text, en_US: text, texto_en_US_tts_v4: `${text} `, provenance: 'approved-tsv-fixture' });
}));

export const REQUEST_78_VALID_ROW = Object.freeze({ ...REQUEST_78_APPROVED_ROWS[0], url: 'data:audio/mpeg;base64,synthetic-en-us', sha256: REQUEST_78_SHA256 });

export function request78Tsv(rows = [REQUEST_78_VALID_ROW]) {
  const headers = ['locale', 'audio_id', 'filename', 'text_visible', 'en_US', 'texto_en_US_tts_v4', 'context', 'event', 'sha256', 'url'];
  return `${headers.join('\t')}\n${rows.map((row) => headers.map((header) => row[header] ?? '').join('\t')).join('\n')}\n`;
}
