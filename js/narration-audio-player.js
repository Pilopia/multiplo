/**
 * Frontera local para una única narración.
 *
 * Este módulo no conoce eventos editoriales, catálogos, red ni rutas de
 * infraestructura. El consumidor entrega audio_id + locale y un resolver
 * local decide qué recurso (si alguno) corresponde.
 */

export const NARRATION_LOCALES = Object.freeze(['es-419', 'pt-BR', 'en-US']);

function normalizeError(error, fallback = 'unknown-audio-error') {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return fallback;
}

function failure({ audioId, locale, url = null, error, code = 'playback-failed', textFallback = true }) {
  return Object.freeze({
    ok: false,
    code,
    audio_id: audioId,
    locale,
    ...(url ? { url } : {}),
    error: normalizeError(error, code),
    textFallback: textFallback !== false,
    retry: false
  });
}

function success({ audioId, locale, url }) {
  return Object.freeze({ ok: true, audio_id: audioId, locale, url, textFallback: false });
}

function validRequest(audioId, locale) {
  return typeof audioId === 'string' && audioId.trim() !== ''
    && typeof locale === 'string' && locale.trim() !== '';
}

function validUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') return false;
  try {
    if (!/^[a-z][a-z\d+.-]*:/i.test(value)) return false;
    const parsed = new URL(value);
    return Boolean(parsed.protocol && (parsed.protocol === 'data:' || parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'blob:' || parsed.protocol === 'fixture:'));
  } catch (_) {
    return false;
  }
}

function revokeObjectUrl(url) {
  if (typeof url !== 'string' || !url.startsWith('blob:') || typeof URL?.revokeObjectURL !== 'function') return;
  try { URL.revokeObjectURL(url); } catch (_) {}
}

/**
 * Reproduce una narración sin dejar callbacks obsoletos tocar el estado actual.
 * `resolver` puede devolver un recurso o una promesa. El recurso debe tener
 * una propiedad `url`; no se fabrican URLs ni se sustituyen locales.
 */
export class NarrationAudioPlayer {
  constructor({ resolver, audioFactory = (url) => new Audio(url), onResult = () => {}, cache = null, catalogVersion = 'unknown', namespace = 'guest', offline = false, onDiagnostic = () => {} } = {}) {
    if (typeof resolver !== 'function') throw new TypeError('resolver de narración requerido.');
    this.resolver = resolver;
    this.audioFactory = audioFactory;
    this.onResult = onResult;
    this.cache = cache;
    this.catalogVersion = catalogVersion;
    this.namespace = namespace;
    this.offline = offline;
    this.onDiagnostic = onDiagnostic;
    this.generation = 0;
    this.active = null;
  }

  get activeRequest() {
    return this.active ? Object.freeze({ audio_id: this.active.audioId, locale: this.active.locale, url: this.active.url }) : null;
  }

  isActive() {
    return this.active !== null;
  }

  cancel(reason = 'cancelled') {
    const current = this.active;
    this.generation += 1;
    this.active = null;
    if (current?.audio && typeof current.audio.pause === 'function') {
      try {
        current.audio.pause();
        if ('currentTime' in current.audio) current.audio.currentTime = 0;
      } catch (_) {}
    }
    revokeObjectUrl(current?.objectUrl);
    current?.settle?.(Object.freeze({ ok: false, code: 'cancelled', reason, audio_id: current.audioId, locale: current.locale, textFallback: true, retry: false }));
    return Boolean(current);
  }

  cancelForEvent(event = 'event') { return this.cancel(event); }
  cancelForRoute(route = 'route') { return this.cancel(route); }
  cancelForLocale(locale = 'locale') { return this.cancel(locale); }

  /** Preload is explicit and bounded by the injected cache; it never enumerates or fetches an inventory. */
  async preload({ audioId, locale, resource } = {}) {
    if (!this.cache || typeof this.cache.put !== 'function') return Object.freeze({ ok: false, code: 'cache-unavailable', retry: false });
    try { return await this.cache.put({ catalogVersion: this.catalogVersion, locale, audioId, namespace: this.namespace }, resource); }
    catch (error) { this.onDiagnostic({ audio_id: audioId, locale, code: 'cache-error', error: normalizeError(error) }); return Object.freeze({ ok: false, code: 'cache-error', error: normalizeError(error), retry: false }); }
  }

  async cacheResolvedResource({ audioId, locale, resource } = {}) {
    if (this.offline || !this.cache || typeof this.cache.put !== 'function' || !resource?.url) return null;
    try {
      let blob = resource.blob;
      if (!blob && typeof fetch === 'function') {
        const response = await fetch(resource.url, { cache: 'force-cache' });
        if (!response.ok) throw new Error(`audio resource response ${response.status}`);
        blob = await response.blob();
      }
      if (!blob) return null;
      return await this.preload({ audioId, locale, resource: { ...resource, blob } });
    } catch (error) {
      this.onDiagnostic({ audio_id: audioId, locale, code: 'cache-error', url: resource.url, error: normalizeError(error) });
      return Object.freeze({ ok: false, code: 'cache-error', error: normalizeError(error), retry: false });
    }
  }

  async play({ audioId, locale, textFallback = true } = {}) {
    this.cancel('superseded');
    const generation = ++this.generation;
    if (!validRequest(audioId, locale)) {
      const result = failure({ audioId, locale, code: 'invalid-request', error: 'audio_id y locale son obligatorios', textFallback });
      this.onResult(result);
      return result;
    }

    let resolved;
    let cached = null;
    if (this.cache && typeof this.cache.get === 'function') {
      try { cached = await this.cache.get({ catalogVersion: this.catalogVersion, locale, audioId, namespace: this.namespace }); }
      catch (error) { this.onDiagnostic({ audio_id: audioId, locale, code: 'cache-error', error: normalizeError(error) }); }
      if (cached) resolved = { url: cached.url, audio_id: audioId, locale, catalog_version: this.catalogVersion, cache: 'hit' };
      else if (this.offline) {
        if (generation !== this.generation) return Object.freeze({ ok: false, code: 'cancelled', reason: 'superseded', audio_id: audioId, locale, textFallback: true, retry: false });
        const result = failure({ audioId, locale, code: 'resource-missing', error: 'recurso no está cacheado sin conexión', textFallback });
        if (generation !== this.generation) return Object.freeze({ ok: false, code: 'cancelled', reason: 'superseded', audio_id: audioId, locale, textFallback: true, retry: false });
        this.onDiagnostic({ audio_id: audioId, locale, code: 'cache-miss', error: result.error });
        if (generation !== this.generation) return Object.freeze({ ok: false, code: 'cancelled', reason: 'superseded', audio_id: audioId, locale, textFallback: true, retry: false });
        this.onResult(result);
        return result;
      }
    }
    if (!resolved) try {
      const candidate = this.resolver(audioId, locale);
      resolved = candidate && typeof candidate.then === 'function' ? await candidate : candidate;
    } catch (error) {
      const result = failure({ audioId, locale, code: 'resolver-error', error, textFallback });
      if (generation === this.generation) this.onResult(result);
      return result;
    }
    if (generation !== this.generation) return Object.freeze({ ok: false, code: 'cancelled', reason: 'superseded', audio_id: audioId, locale, textFallback: true, retry: false });
    if (cached?.blob && typeof URL?.createObjectURL === 'function') {
      try {
        const url = URL.createObjectURL(cached.blob);
        cached = { ...cached, url };
        resolved = { ...resolved, url };
      } catch (_) {}
    }
    if (!resolved) {
      const result = failure({ audioId, locale, code: 'resource-missing', error: 'recurso de narración ausente', textFallback });
      this.onResult(result);
      return result;
    }

    const url = resolved.url;
    const objectUrl = cached?.blob && typeof url === 'string' && url.startsWith('blob:') ? url : null;
    if (!validUrl(url)) {
      revokeObjectUrl(objectUrl);
      const result = failure({ audioId, locale, url, code: 'invalid-url', error: 'URL de narración inválida', textFallback });
      this.onResult(result);
      return result;
    }

    // Cache only resources resolved from the source; a cache hit is already stored.
    if (!cached) void this.cacheResolvedResource({ audioId, locale, resource: resolved });

    let audio;
    try { audio = this.audioFactory(url, { audioId, locale }); } catch (error) {
      revokeObjectUrl(objectUrl);
      const result = failure({ audioId, locale, url, code: 'factory-error', error, textFallback });
      this.onResult(result);
      return result;
    }
    if (!audio || typeof audio.play !== 'function') {
      revokeObjectUrl(objectUrl);
      const result = failure({ audioId, locale, url, code: 'invalid-player', error: 'la fábrica no devolvió un reproductor', textFallback });
      this.onResult(result);
      return result;
    }

    return await new Promise((resolve) => {
      let settled = false;
      const settle = (result) => {
        if (settled) return;
        settled = true;
        if (generation === this.generation && this.active?.generation === generation) this.active = null;
        revokeObjectUrl(objectUrl);
        if (generation === this.generation) this.onResult(result);
        resolve(result);
      };
      const current = { generation, audioId, locale, url, audio, objectUrl, settle };
      this.active = current;
      const isCurrent = () => generation === this.generation && this.active?.generation === generation;
      audio.onended = () => isCurrent() && settle(success({ audioId, locale, url }));
      audio.onerror = (error) => isCurrent() && settle(failure({ audioId, locale, url, code: 'resource-corrupt', error: error?.error || error, textFallback }));
      try {
        const promise = audio.play();
        promise?.catch?.((error) => isCurrent() && settle(failure({ audioId, locale, url, code: 'play-rejected', error, textFallback })));
      } catch (error) {
        settle(failure({ audioId, locale, url, code: 'play-rejected', error, textFallback }));
      }
    });
  }
}

export function createNarrationAudioPlayer(options) {
  return new NarrationAudioPlayer(options);
}
