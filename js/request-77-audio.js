import { resolveValidatedManifestVoice } from './editorial-contract.js';

export const REQUEST_77_LOCALES = Object.freeze(['es-419', 'pt-BR']);

function diagnostic(audioId, locale, error, code) {
  return Object.freeze({ audio_id: audioId ?? null, locale: locale ?? null, error, code });
}

/** Resolver local estricto para el lote de #77. Nunca crea URLs ni prueba otro locale. */
export function createManifestLocaleResolver(manifest, { locales = REQUEST_77_LOCALES, onDiagnostic = () => {} } = {}) {
  const allowed = new Set(locales);
  return (audioId, locale) => {
    if (!allowed.has(locale)) {
      const item = diagnostic(audioId, locale, `locale no disponible: ${locale}`, 'locale.unavailable');
      onDiagnostic(item);
      return null;
    }
    const entry = resolveValidatedManifestVoice(manifest, audioId, locale);
    if (!entry) {
      const item = diagnostic(audioId, locale, `recurso ${locale} ausente o no validado`, 'resource-missing');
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
      text: entry.locale === 'pt-BR'
        ? (entry.pt_BR ?? entry.text_visible ?? entry.texto_pt_BR_tts_v4 ?? '')
        : (entry.texto_es_original ?? entry.text_visible ?? entry.en_US ?? entry.texto_en_US_tts_v4 ?? ''),
      context: entry.context,
      status: entry.status
    });
  };
}

export function createPortugueseManifestResolver(manifest, options) {
  return createManifestLocaleResolver(manifest, { ...options, locales: ['pt-BR'] });
}
