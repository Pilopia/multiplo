import crypto from 'node:crypto';

export function syntheticMp3(frameCount = 2) {
  const frameLength = 417;
  const frame = Buffer.alloc(frameLength, 0);
  frame[0] = 0xff; frame[1] = 0xfb; frame[2] = 0x90; frame[3] = 0x64;
  return Buffer.concat(Array.from({ length: frameCount }, () => frame));
}

export const REQUEST_75_MP3 = syntheticMp3();
export const REQUEST_75_AUDIO = Object.freeze([
  Object.freeze({ locale: 'es-419', audio_id: 'evento_bienvenida', filename: 'es-419/evento_bienvenida.mp3', context: 'aventura/inicio', event: 'greeting', text_visible: '¡Hola! Vamos a descubrir cómo se multiplican las cosas.', texto_es_original: '¡Hola! Vamos a descubrir cómo se multiplican las cosas.', texto_es_tts_v4: '¡Hola! Vamos a descubrir cómo se multiplican las cosas. ' }),
  Object.freeze({ locale: 'pt-BR', audio_id: 'evento_bienvenida', filename: 'pt-BR/evento_bienvenida.mp3', context: 'aventura/inicio', event: 'greeting', text_visible: 'Olá! Vamos descobrir como as coisas se multiplicam.', pt_BR: 'Olá! Vamos descobrir como as coisas se multiplicam.', texto_pt_BR_tts_v4: 'Olá! Vamos descobrir como as coisas se multiplicam. ' }),
  Object.freeze({ locale: 'en-US', audio_id: 'evento_bienvenida', filename: 'en-US/evento_bienvenida.mp3', context: 'aventura/inicio', event: 'greeting', text_visible: 'Hi! Let us discover how things multiply.', en_US: 'Hi! Let us discover how things multiply.', texto_en_US_tts_v4: 'Hi! Let us discover how things multiply. ' })
]);

export function tsvFor(rows = REQUEST_75_AUDIO) {
  const headers = ['locale', 'audio_id', 'filename', 'text_visible', 'texto_es_original', 'texto_es_tts_v4', 'pt_BR', 'texto_pt_BR_tts_v4', 'en_US', 'texto_en_US_tts_v4', 'context', 'event', 'sha256'];
  return `${headers.join('\t')}\n${rows.map((row) => headers.map((header) => row[header] ?? (header === 'sha256' ? crypto.createHash('sha256').update(REQUEST_75_MP3).digest('hex') : '')).join('\t')).join('\n')}\n`;
}
