import crypto from 'node:crypto';
import { REQUEST_75_MP3 } from './request-75-manifest.js';

export const REQUEST_76_AUDIO_ID = 'evento_bienvenida';
export const REQUEST_76_TEXT = '¡Hola! Vamos a descubrir cómo se multiplican las cosas.';
export const REQUEST_76_CONTEXT = 'aventura/inicio';
export const REQUEST_76_SHA256 = crypto.createHash('sha256').update(REQUEST_75_MP3).digest('hex');

export const REQUEST_76_ROWS = Object.freeze([
  Object.freeze({ locale: 'es-419', audio_id: REQUEST_76_AUDIO_ID, filename: 'es-419/evento_bienvenida.mp3', text_visible: REQUEST_76_TEXT, texto_es_original: REQUEST_76_TEXT, texto_es_tts_v4: `${REQUEST_76_TEXT} `, context: REQUEST_76_CONTEXT, event: 'greeting', sha256: REQUEST_76_SHA256, url: 'data:audio/mpeg;base64,synthetic-es419' }),
  Object.freeze({ locale: 'pt-BR', audio_id: 'evento_fuera_de_alcance', filename: 'pt-BR/otro.mp3', text_visible: 'Fora do alcance', pt_BR: 'Fora do alcance', texto_pt_BR_tts_v4: 'Fora do alcance', context: 'fuera', event: 'ignored', sha256: REQUEST_76_SHA256 })
]);

export function request76Tsv(rows = REQUEST_76_ROWS) {
  const headers = ['locale', 'audio_id', 'filename', 'text_visible', 'texto_es_original', 'texto_es_tts_v4', 'pt_BR', 'texto_pt_BR_tts_v4', 'context', 'event', 'sha256', 'url'];
  return `${headers.join('\t')}\n${rows.map((row) => headers.map((header) => row[header] ?? '').join('\t')).join('\n')}\n`;
}
