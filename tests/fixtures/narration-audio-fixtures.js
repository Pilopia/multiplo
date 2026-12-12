/** Fixtures sintéticos: no representan MP3 ni se cargan desde red. */
export const NARRATION_FIXTURES = Object.freeze({
  'es-419': Object.freeze({ bienvenida: Object.freeze({ url: 'data:audio/wav;base64,UklGRg==' }), pista: Object.freeze({ url: 'data:audio/wav;base64,UklGRg==' }) }),
  'pt-BR': Object.freeze({ bienvenida: Object.freeze({ url: 'data:audio/wav;base64,UklGRg==' }) }),
  'en-US': Object.freeze({ bienvenida: Object.freeze({ url: 'data:audio/wav;base64,UklGRg==' }) }),
  corrupto: Object.freeze({ url: 'data:audio/wav;base64,!!!' }),
  invalido: Object.freeze({ url: 'not a url' })
});

export function resolveNarrationFixture(audioId, locale) {
  return NARRATION_FIXTURES[locale]?.[audioId] || (locale === 'es-419' ? NARRATION_FIXTURES[audioId] : undefined);
}

