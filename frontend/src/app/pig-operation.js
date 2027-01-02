export const PILOT_REFERENCE_SHA = '8fcb76a5d64350c2e5e9919228a4e19bd8b27cf7';
export const PILOT_ASSETS = Object.freeze({ apple: '/assets/objects/manzana.svg', pig: '/assets/objects/pig.svg', sceneAudio: '/assets/audio/cerdo.wav', correct: '/assets/audio/acierto.wav', retry: '/assets/audio/intento.wav', celebration: '/assets/audio/celebracion.wav' });
export const PIG_PHASE_CONTENT = Object.freeze({
  instruction: { es: 'El cerdo tiene cuatro manzanas.', en: 'The pig has four apples.', pt: 'O porco tem quatro maçãs.' },
  repeat: { es: 'Repítelo: uno por cuatro es cuatro.', en: 'Say it: one times four is four.', pt: 'Repita: um vezes quatro é quatro.' },
  interaction: { es: 'Coloca cuatro manzanas para el cerdo.', en: 'Place four apples for the pig.', pt: 'Coloque quatro maçãs para o porco.' },
  correction: { es: 'Comprueba el grupo y corrige si hace falta.', en: 'Check the group and fix it if needed.', pt: 'Confira o grupo e corrija se precisar.' },
  explanation: { es: 'Un grupo de cuatro manzanas: 1 × 4 = 4.', en: 'One group of four apples: 1 × 4 = 4.', pt: 'Um grupo de quatro maçãs: 1 × 4 = 4.' },
  count: { es: 'Contemos: uno, dos, tres, cuatro.', en: 'Let’s count: one, two, three, four.', pt: 'Vamos contar: um, dois, três, quatro.' },
  question: { es: '¿Cuántas manzanas tiene el cerdo?', en: 'How many apples does the pig have?', pt: 'Quantas maçãs o porco tem?' },
  feedback: { es: '¡Muy bien! El cerdo tiene cuatro.', en: 'Great! The pig has four.', pt: 'Muito bem! O porco tem quatro.' }
});
export const LOCALES = Object.freeze({ es: 'es', en: 'en', pt: 'pt' });

export function createPigOperation(locale = 'es') {
  const language = LOCALES[locale] || 'es';
  return {
    id: 'apple-pig-1x4', scrollMode: 'content', locale: language,
    initialState: () => ({ apples: 0, answer: null, status: 'idle', count: 0 }),
    textFor: (phase) => PIG_PHASE_CONTENT[phase]?.[language] || PIG_PHASE_CONTENT[phase]?.es,
    audioFor: (phase) => phase === 'count' ? PILOT_ASSETS.sceneAudio : phase === 'feedback' ? PILOT_ASSETS.correct : null,
    expectedState: (phase, state) => phase !== 'interaction' && phase !== 'correction' || state.apples === 4,
    signalFor: (type, patch = {}) => ({ type, patch }),
    assets: PILOT_ASSETS
  };
}
