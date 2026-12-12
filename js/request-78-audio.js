import { resolveValidatedManifestVoice } from './editorial-contract.js';

export const REQUEST_78_LOCALE = 'en-US';
export const REQUEST_78_AUDIO_COUNT = 641;

function diagnostic(audioId, locale, error, code, url = null) {
  return Object.freeze({ audio_id: audioId ?? null, locale: locale ?? null, ...(url ? { url } : {}), error: String(error), code });
}

/** Resolver local estricto del lote inglés de #78. Nunca crea URLs ni sustituye locales. */
export function createEnglishManifestResolver(manifest, { onDiagnostic = () => {} } = {}) {
  return (audioId, locale = REQUEST_78_LOCALE) => {
    if (locale !== REQUEST_78_LOCALE) {
      const item = diagnostic(audioId, locale, `locale no disponible: ${locale}`, 'locale.unavailable');
      onDiagnostic(item);
      return null;
    }
    const entry = resolveValidatedManifestVoice(manifest, audioId, locale);
    if (!entry) {
      const pending = manifest?.pending?.find((item) => item.audio_id === audioId && item.locale === locale);
      const item = diagnostic(audioId, locale, `recurso ${locale} ausente o no validado`, 'resource-missing', pending?.url ?? null);
      onDiagnostic(item);
      return null;
    }
    if (typeof entry.url !== 'string' || !entry.url) {
      const item = diagnostic(audioId, locale, 'URL local no declarada en el manifiesto', 'url.missing');
      onDiagnostic(item);
      return null;
    }
    return Object.freeze({
      url: entry.url,
      audio_id: entry.audio_id,
      locale: entry.locale,
      text: entry.en_US ?? entry.text_visible ?? entry.texto_en_US_tts_v4 ?? '',
      context: entry.context,
      status: entry.status
    });
  };
}

export function createEnUsNarrationResolver(manifest, options) {
  return createEnglishManifestResolver(manifest, options);
}
