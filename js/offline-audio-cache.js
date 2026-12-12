/**
 * Cache local, versionada y acotada para recursos de narración.
 * No contiene perfiles ni datos de progreso: la identidad es deliberadamente
 * catalogVersion + locale + audioId + namespace.
 */

export const AUDIO_CACHE_SCHEMA_VERSION = 'req-79-v1';
export const AUDIO_CACHE_DEFAULTS = Object.freeze({ maxBytes: 5 * 1024 * 1024, maxEntryBytes: 512 * 1024, maxEntries: 32 });
const CACHE_METADATA_KEY = 'https://cache.invalid/__multiplo-audio-metadata__';

const text = (value) => typeof value === 'string' ? value : String(value ?? '');
const freeze = (value) => Object.freeze(value);

function normalizeRestoredEntry(item) {
  const identity = item?.identity;
  if (!item?.key || !identity || !Number.isFinite(item.bytes)) return null;
  const normalized = audioCacheIdentity({
    catalogVersion: identity.catalog_version ?? identity.catalogVersion,
    locale: identity.locale,
    audioId: identity.audio_id ?? identity.audioId,
    namespace: identity.namespace
  });
  return freeze({ ...item, ...normalized });
}

export function audioCacheIdentity({ catalogVersion, locale, audioId, namespace = 'guest' } = {}) {
  if (![catalogVersion, locale, audioId, namespace].every((value) => text(value).trim())) throw new TypeError('Identidad de cache incompleta.');
  return freeze({ catalog_version: text(catalogVersion), locale: text(locale), audio_id: text(audioId), namespace: text(namespace) });
}

export function serializeAudioCacheIdentity(identity) {
  const item = audioCacheIdentity({ catalogVersion: identity?.catalog_version ?? identity?.catalogVersion, locale: identity?.locale, audioId: identity?.audio_id ?? identity?.audioId, namespace: identity?.namespace });
  return [AUDIO_CACHE_SCHEMA_VERSION, item.catalog_version, item.namespace, item.locale, item.audio_id].map((part) => encodeURIComponent(part)).join(':');
}

function byteLength(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value?.byteLength !== undefined) return Number(value.byteLength);
  if (value?.size !== undefined) return Number(value.size);
  if (typeof value === 'string') return new TextEncoder().encode(value).byteLength;
  return 0;
}

async function asBlob(value) {
  if (value instanceof Blob) return value;
  if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) return new Blob([value], { type: 'audio/mpeg' });
  if (typeof value === 'string') return new Blob([value], { type: 'audio/mpeg' });
  throw new TypeError('bytes de audio inválidos.');
}

function diagnostic(identity, code, error) {
  return freeze({ ...identity, code, error: text(error) });
}

export class MemoryAudioCache {
  constructor({ maxBytes = AUDIO_CACHE_DEFAULTS.maxBytes, maxEntryBytes = AUDIO_CACHE_DEFAULTS.maxEntryBytes, maxEntries = AUDIO_CACHE_DEFAULTS.maxEntries, onDiagnostic = () => {} } = {}) {
    this.limits = freeze({ maxBytes, maxEntryBytes, maxEntries });
    this.entries = new Map();
    this.onDiagnostic = onDiagnostic;
  }

  usage() { return freeze({ bytes: [...this.entries.values()].reduce((sum, item) => sum + item.bytes, 0), entries: this.entries.size, ...this.limits }); }
  _report(identity, code, error) { const item = diagnostic(identity, code, error); this.onDiagnostic(item); return item; }

  async get(identityInput) {
    let identity;
    try { identity = audioCacheIdentity(identityInput); } catch (error) { return null; }
    const key = serializeAudioCacheIdentity(identity); const entry = this.entries.get(key);
    if (!entry) return null;
    try {
      if (!entry.blob || byteLength(entry.blob) !== entry.bytes) throw new Error('bytes cacheados inconsistentes.');
      return freeze({ ...entry, identity, hit: true });
    } catch (error) { this.entries.delete(key); this._report(identity, 'corrupt', error.message); return null; }
  }

  async put(identityInput, resource = {}) {
    let identity;
    try { identity = audioCacheIdentity(identityInput); } catch (error) { return { ok: false, code: 'invalid-identity', error: error.message }; }
    try {
      const blob = await asBlob(resource.bytes ?? resource.blob ?? resource.body);
      const bytes = byteLength(blob);
      if (bytes > this.limits.maxEntryBytes) return this._report(identity, 'entry-too-large', `entrada supera ${this.limits.maxEntryBytes} bytes`);
      const key = serializeAudioCacheIdentity(identity); const previous = this.entries.get(key); const currentBytes = this.usage().bytes - (previous?.bytes || 0);
      if (this.entries.size - (previous ? 1 : 0) >= this.limits.maxEntries || currentBytes + bytes > this.limits.maxBytes) return this._report(identity, 'quota-exceeded', 'cuota de cache insuficiente');
      this.entries.set(key, freeze({ ...identity, blob, bytes, sha256: resource.sha256 ?? null, url: resource.url ?? null, cached_at: resource.cached_at ?? null }));
      return freeze({ ok: true, code: 'stored', ...identity, bytes });
    } catch (error) {
      const code = error?.name === 'SecurityError' ? 'security-error' : error?.name === 'QuotaExceededError' ? 'quota-exceeded' : 'storage-error';
      return this._report(identity, code, error.message);
    }
  }

  async delete(identityInput) {
    try { const identity = audioCacheIdentity(identityInput); return this.entries.delete(serializeAudioCacheIdentity(identity)); } catch (_) { return false; }
  }

  async invalidate({ catalogVersion, namespace = 'guest', locale = null, audioId = null } = {}) {
    const removed = [];
    for (const [key, item] of this.entries) if (item.namespace === namespace && (locale === null || item.locale === locale) && (audioId === null || item.audio_id === audioId) && item.catalog_version !== catalogVersion) { this.entries.delete(key); removed.push(item); }
    return removed.length;
  }

  async clearIncompatible({ catalogVersion, namespace = 'guest' } = {}) { return this.invalidate({ catalogVersion, namespace }); }
}

export class CacheApiAudioCache extends MemoryAudioCache {
  constructor(options = {}) { super(options); this.cacheName = options.cacheName ?? 'multiplo-audio-req-79'; this.cachePromise = null; }
  _entryKey(identity) { return `https://cache.invalid/${serializeAudioCacheIdentity(identity)}`; }
  async _cache() {
    if (!globalThis.caches?.open) throw Object.assign(new Error('Cache API no disponible.'), { name: 'SecurityError' });
    if (!this.cachePromise) {
      this.cachePromise = globalThis.caches.open(this.cacheName).then(async (cache) => {
        const response = await cache.match(CACHE_METADATA_KEY);
        if (response) {
          try {
            const metadata = await response.json();
            if (metadata?.schema === AUDIO_CACHE_SCHEMA_VERSION && Array.isArray(metadata.entries)) {
              for (const item of metadata.entries) {
                try {
                  const normalized = normalizeRestoredEntry(item);
                  if (normalized) this.entries.set(normalized.key, normalized);
                } catch (_) { /* ignore malformed entries while preserving valid metadata */ }
              }
            }
          } catch (_) { this.entries.clear(); }
        }
        return cache;
      });
    }
    return this.cachePromise;
  }
  async _saveMetadata(cache) {
    const entries = [...this.entries.entries()].map(([key, item]) => ({ key, identity: { catalog_version: item.catalog_version, locale: item.locale, audio_id: item.audio_id, namespace: item.namespace }, bytes: item.bytes, url: item.url ?? null, sha256: item.sha256 ?? null, cached_at: item.cached_at ?? null }));
    await cache.put(CACHE_METADATA_KEY, new Response(JSON.stringify({ schema: AUDIO_CACHE_SCHEMA_VERSION, entries }), { headers: { 'content-type': 'application/json' } }));
  }
  async get(identityInput) {
    let identity; try { identity = audioCacheIdentity(identityInput); } catch (_) { return null; }
    try {
      const key = this._entryKey(identity); const response = await (await this._cache()).match(key);
      if (!response) return super.get({ catalogVersion: identity.catalog_version, locale: identity.locale, audioId: identity.audio_id, namespace: identity.namespace });
      const blob = await response.blob(); const bytes = Number(response.headers.get('x-multiplo-bytes') || blob.size);
      if (blob.size !== bytes) throw new Error('bytes cacheados inconsistentes.');
      this.entries.set(key, freeze({ ...identity, key, bytes, url: response.headers.get('x-multiplo-url') || null, sha256: response.headers.get('x-multiplo-sha256') || null }));
      return freeze({ ...identity, blob, bytes, url: response.headers.get('x-multiplo-url') || null, sha256: response.headers.get('x-multiplo-sha256') || null, hit: true });
    } catch (error) {
      this._report(identity, error.name === 'SecurityError' ? 'security-error' : 'storage-error', error.message);
      return super.get({ catalogVersion: identity.catalog_version, locale: identity.locale, audioId: identity.audio_id, namespace: identity.namespace });
    }
  }
  async put(identityInput, resource = {}) {
    let identity; try { identity = audioCacheIdentity(identityInput); } catch (error) { return { ok: false, code: 'invalid-identity', error: error.message }; }
    let cache; let key; let storedInCache = false;
    try {
      const blob = await asBlob(resource.bytes ?? resource.blob ?? resource.body); const bytes = blob.size;
      cache = await this._cache();
      key = this._entryKey(identity); const previous = this.entries.get(key); const currentBytes = this.usage().bytes - (previous?.bytes || 0);
      if (bytes > this.limits.maxEntryBytes || this.entries.size - (previous ? 1 : 0) >= this.limits.maxEntries || currentBytes + bytes > this.limits.maxBytes) return this._report(identity, 'quota-exceeded', 'cuota de cache insuficiente');
      const headers = new Headers({ 'content-type': blob.type || 'audio/mpeg', 'x-multiplo-bytes': String(bytes), 'x-multiplo-url': resource.url ?? '', 'x-multiplo-sha256': resource.sha256 ?? '' });
      await cache.put(key, new Response(blob, { headers })); storedInCache = true;
      this.entries.set(key, freeze({ ...identity, key, bytes, url: resource.url ?? null, sha256: resource.sha256 ?? null, cached_at: resource.cached_at ?? null }));
      await this._saveMetadata(cache);
      return freeze({ ok: true, code: 'stored', ...identity, bytes });
    } catch (error) {
      if (storedInCache && cache && key) { try { await cache.delete(key); } catch (_) {} this.entries.delete(key); try { await this._saveMetadata(cache); } catch (_) {} }
      this._report(identity, error.name === 'SecurityError' ? 'security-error' : error.name === 'QuotaExceededError' ? 'quota-exceeded' : 'storage-error', error.message); return super.put({ catalogVersion: identity.catalog_version, locale: identity.locale, audioId: identity.audio_id, namespace: identity.namespace }, resource);
    }
  }
  async delete(identityInput) {
    try { const identity = audioCacheIdentity(identityInput); const key = this._entryKey(identity); const cache = await this._cache(); const removed = await cache.delete(key); this.entries.delete(key); await this._saveMetadata(cache); return removed; } catch (_) { return false; }
  }
  async invalidate({ catalogVersion, namespace = 'guest', locale = null, audioId = null } = {}) {
    try {
      const cache = await this._cache(); let removed = 0;
      for (const [key, item] of [...this.entries]) if (item.namespace === namespace && (locale === null || item.locale === locale) && (audioId === null || item.audio_id === audioId) && item.catalog_version !== catalogVersion) { await cache.delete(key); this.entries.delete(key); removed += 1; }
      await this._saveMetadata(cache); return removed;
    } catch (_) { return super.invalidate({ catalogVersion, namespace, locale, audioId }); }
  }
}

/** Cache API cuando existe; el mismo contrato cae a memoria si está bloqueada. */
export function createAudioCacheAdapter(options = {}) {
  return globalThis.caches?.open && options.forceMemory !== true ? new CacheApiAudioCache(options) : new MemoryAudioCache(options);
}

export const createOfflineAudioCache = createAudioCacheAdapter;
