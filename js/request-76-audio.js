import { resolveValidatedManifestVoice } from './editorial-contract.js';

export const REQUEST_76_LOCALE = 'es-419';

/** Adaptador local de #76. No crea URLs: solo expone una URL declarada por el manifiesto. */
export function createEs419ManifestResolver(manifest, { onDiagnostic = () => {} } = {}) {
  return (audioId, locale = REQUEST_76_LOCALE) => {
    if (locale !== REQUEST_76_LOCALE) {
      onDiagnostic({ audio_id: audioId ?? null, locale, error: 'locale fuera del alcance es-419', code: 'locale.unavailable' });
      return null;
    }
    const entry = resolveValidatedManifestVoice(manifest, audioId, locale);
    if (!entry) {
      onDiagnostic({ audio_id: audioId ?? null, locale, error: 'recurso es-419 ausente o no validado', code: 'resource-missing' });
      return null;
    }
    if (typeof entry.url !== 'string' || !entry.url) {
      onDiagnostic({ audio_id: audioId, locale, error: 'URL local no declarada en el manifiesto', code: 'url.missing' });
      return null;
    }
    return Object.freeze({ url: entry.url, audio_id: entry.audio_id, locale: entry.locale, text: entry.texto_es_original ?? entry.text_visible ?? '', context: entry.context, status: entry.status });
  };
}

export function createEs419NarrationResolver(manifest, options) {
  return createEs419ManifestResolver(manifest, options);
}
