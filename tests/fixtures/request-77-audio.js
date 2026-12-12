import crypto from 'node:crypto';
import { FOLA_APPLICATION_IDS } from '../../js/fola-catalog.js';
import { REQUEST_75_MP3 } from './request-75-manifest.js';

export const REQUEST_77_AUDIO_COUNT = 641;
export const REQUEST_77_MP3 = REQUEST_75_MP3;
export const REQUEST_77_SHA256 = crypto.createHash('sha256').update(REQUEST_77_MP3).digest('hex');
export const REQUEST_77_SHARED_AUDIO_ID = 'evento_bienvenida';
export const REQUEST_77_TEXT = 'Olá! Vamos descobrir como as coisas se multiplicam.';
export const REQUEST_77_CONTEXT = 'aventura/inicio';

// El catálogo Fola local aporta IDs canónicos para el fixture. Los IDs restantes
// son únicamente filas sintéticas de inventario: no se importan ni se resuelven
// como audio, porque los 641 binarios aprobados no están disponibles en QA.
const ids = [REQUEST_77_SHARED_AUDIO_ID, ...FOLA_APPLICATION_IDS.filter((id) => id !== REQUEST_77_SHARED_AUDIO_ID), ...Array.from({ length: REQUEST_77_AUDIO_COUNT }, (_, index) => `approved-ptbr-fixture-${String(index + 1).padStart(3, '0')}`)];
export const REQUEST_77_APPROVED_ROWS = Object.freeze(Array.from({ length: REQUEST_77_AUDIO_COUNT }, (_, index) => {
  const audio_id = ids[index];
  const text = index === 0 ? REQUEST_77_TEXT : `Texto editorial pt-BR sintético ${String(index + 1).padStart(3, '0')}`;
  return Object.freeze({
    locale: 'pt-BR', audio_id, filename: `pt-BR/${audio_id}.mp3`, context: index === 0 ? REQUEST_77_CONTEXT : 'fixture/editorial',
    event: index === 0 ? 'greeting' : 'approved-editorial-fixture', text_visible: text, pt_BR: text,
    texto_pt_BR_tts_v4: `${text} `, provenance: 'approved-tsv-fixture'
  });
}));

export const REQUEST_77_VALID_ROW = Object.freeze({
  ...REQUEST_77_APPROVED_ROWS[0], filename: 'pt-BR/evento_bienvenida.mp3', url: 'data:audio/mpeg;base64,synthetic-ptbr', sha256: REQUEST_77_SHA256
});

export function request77Tsv(rows = [REQUEST_77_VALID_ROW]) {
  const headers = ['locale', 'audio_id', 'filename', 'text_visible', 'pt_BR', 'texto_pt_BR_tts_v4', 'context', 'event', 'sha256', 'url'];
  return `${headers.join('\t')}\n${rows.map((row) => headers.map((header) => row[header] ?? '').join('\t')).join('\n')}\n`;
}
