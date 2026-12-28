import test from 'node:test';
import { EDITORIAL_TEST_MANIFEST } from './fixtures/editorial-audio-test-manifest.js';
import assert from 'node:assert/strict';
import { CacheApiAudioCache, MemoryAudioCache, audioCacheIdentity, serializeAudioCacheIdentity } from '../js/offline-audio-cache.js';
import { NarrationAudioPlayer } from '../js/narration-audio-player.js';
import { buildAudioCoverageMatrix, enumerateReachableAudioEvents } from '../js/audio-coverage-matrix.js';
import { StarGuideCoordinator } from '../js/star-guide.js';

const identity = (overrides = {}) => ({ catalogVersion: 'catalog-v1', locale: 'es-419', audioId: 'evento', namespace: 'guest', ...overrides });
const blob = (value = 'synthetic-audio') => new Blob([value], { type: 'audio/mpeg' });

test('Request #79 Cache API: respeta cuota total y límite de entradas', async () => {
  const originalCaches = globalThis.caches;
  const stores = new Map();
  globalThis.caches = { open: async (name) => { const store = stores.get(name) ?? new Map(); stores.set(name, store); return { match: async (key) => { const response = store.get(String(key)); return response?.clone?.() ?? response ?? null; }, put: async (key, response) => { store.set(String(key), response); }, delete: async (key) => store.delete(String(key)) }; } };
  try {
    const cache = new CacheApiAudioCache({ cacheName: 'synthetic-cache', maxBytes: 8, maxEntryBytes: 8, maxEntries: 1 });
    assert.equal((await cache.put(identity({ audioId: 'uno' }), { blob: blob('1234') })).ok, true);
    assert.deepEqual(cache.usage().entries, 1); assert.equal(cache.usage().bytes, 4);
    assert.equal((await cache.put(identity({ audioId: 'dos' }), { blob: blob('5678') })).code, 'quota-exceeded');
    assert.ok(await cache.get(identity({ audioId: 'uno' })));
    const restored = new CacheApiAudioCache({ cacheName: 'synthetic-cache', maxBytes: 8, maxEntryBytes: 8, maxEntries: 1 });
    await restored.get(identity({ audioId: 'uno' }));
    assert.deepEqual(restored.usage().entries, 1); assert.equal(restored.usage().bytes, 4);
  } finally { globalThis.caches = originalCaches; }
});

test('Request #79 Cache API: aplica cuota a metadata restaurada antes del primer put', async () => {
  const originalCaches = globalThis.caches;
  const stores = new Map();
  globalThis.caches = { open: async (name) => { const store = stores.get(name) ?? new Map(); stores.set(name, store); return { match: async (key) => { const response = store.get(String(key)); return response?.clone?.() ?? response ?? null; }, put: async (key, response) => { store.set(String(key), response); }, delete: async (key) => store.delete(String(key)) }; } };
  try {
    const initial = new CacheApiAudioCache({ cacheName: 'synthetic-restored-quota', maxBytes: 8, maxEntryBytes: 8, maxEntries: 1 });
    assert.equal((await initial.put(identity({ audioId: 'persistida' }), { blob: blob('1234') })).ok, true);
    const restored = new CacheApiAudioCache({ cacheName: 'synthetic-restored-quota', maxBytes: 8, maxEntryBytes: 8, maxEntries: 1 });
    assert.equal((await restored.put(identity({ audioId: 'nueva' }), { blob: blob('5678') })).code, 'quota-exceeded');
    assert.equal(restored.usage().entries, 1); assert.equal(restored.usage().bytes, 4);
  } finally { globalThis.caches = originalCaches; }
});

test('Request #79 Cache API: normaliza metadata antes de invalidar entradas obsoletas', async () => {
  const originalCaches = globalThis.caches;
  const stores = new Map();
  globalThis.caches = { open: async (name) => { const store = stores.get(name) ?? new Map(); stores.set(name, store); return { match: async (key) => { const response = store.get(String(key)); return response?.clone?.() ?? response ?? null; }, put: async (key, response) => { store.set(String(key), response); }, delete: async (key) => store.delete(String(key)) }; } };
  try {
    const cache = new CacheApiAudioCache({ cacheName: 'synthetic-restore-invalidate', maxBytes: 100, maxEntryBytes: 100, maxEntries: 5 });
    await cache.put(identity({ catalogVersion: 'catalog-v1' }), { blob: blob('old') });
    await cache.put(identity({ catalogVersion: 'catalog-v1', locale: 'pt-BR', audioId: 'mantener' }), { blob: blob('keep') });

    const restored = new CacheApiAudioCache({ cacheName: 'synthetic-restore-invalidate', maxBytes: 100, maxEntryBytes: 100, maxEntries: 5 });
    assert.equal(await restored.invalidate({ catalogVersion: 'catalog-v2', namespace: 'guest', locale: 'es-419' }), 1);
    assert.equal(await restored.get(identity({ catalogVersion: 'catalog-v1' })), null);
    assert.equal((await restored.get(identity({ catalogVersion: 'catalog-v1', locale: 'pt-BR', audioId: 'mantener' }))).hit, true);
  } finally { globalThis.caches = originalCaches; }
});

test('Request #79 Cache API: un miss del almacenamiento consulta el fallback en memoria', async () => {
  const originalCaches = globalThis.caches;
  globalThis.caches = { open: async () => ({ match: async () => null, put: async () => { throw Object.assign(new Error('synthetic quota'), { name: 'QuotaExceededError' }); }, delete: async () => false }) };
  try {
    const cache = new CacheApiAudioCache({ cacheName: 'synthetic-fallback', maxBytes: 100, maxEntryBytes: 100, maxEntries: 2 });
    const stored = await cache.put(identity(), { blob: blob('fallback') });
    assert.equal(stored.ok, true);
    const hit = await cache.get(identity());
    assert.equal(hit?.hit, true);
    assert.equal(await hit.blob.text(), 'fallback');
  } finally { globalThis.caches = originalCaches; }
});

test('Request #79 Cache API: un error de lectura conserva el hit en memoria', async () => {
  const originalCaches = globalThis.caches;
  globalThis.caches = { open: async () => ({ match: async () => { throw Object.assign(new Error('synthetic security'), { name: 'SecurityError' }); }, put: async () => {}, delete: async () => false }) };
  try {
    const cache = new CacheApiAudioCache({ cacheName: 'synthetic-read-fallback', maxBytes: 100, maxEntryBytes: 100, maxEntries: 2 });
    const memory = new MemoryAudioCache({ maxBytes: 100, maxEntryBytes: 100, maxEntries: 2 });
    await memory.put(identity(), { blob: blob('memory-fallback') });
    cache.entries.set(serializeAudioCacheIdentity(identity()), memory.entries.get(serializeAudioCacheIdentity(identity())));
    const hit = await cache.get(identity());
    assert.equal(hit?.hit, true);
    assert.equal(await hit.blob.text(), 'memory-fallback');
  } finally { globalThis.caches = originalCaches; }
});

test('Request #79 cache: identity is deterministic and isolates locale/version/namespace', async () => {
  const cache = new MemoryAudioCache({ maxBytes: 1000, maxEntryBytes: 100, maxEntries: 5 });
  assert.equal(serializeAudioCacheIdentity(audioCacheIdentity(identity())), serializeAudioCacheIdentity(identity()));
  await cache.put(identity(), { blob: blob() });
  assert.equal((await cache.get(identity())).hit, true);
  assert.equal(await cache.get(identity({ locale: 'pt-BR' })), null);
  assert.equal(await cache.get(identity({ catalogVersion: 'catalog-v2' })), null);
  assert.equal(await cache.get(identity({ namespace: 'profile-synthetic' })), null);
});

test('Request #79 cache: cuota, corrupción y recuperación son observables sin bloquear', async () => {
  const diagnostics = []; const cache = new MemoryAudioCache({ maxBytes: 5, maxEntryBytes: 5, maxEntries: 1, onDiagnostic: (item) => diagnostics.push(item) });
  const stored = await cache.put(identity(), { blob: blob('123456') });
  assert.equal(stored.code, 'entry-too-large');
  assert.equal(diagnostics.at(-1).code, 'entry-too-large');
  const ok = await cache.put(identity(), { blob: blob('1234') }); assert.equal(ok.ok, true);
  const entry = cache.entries.get(serializeAudioCacheIdentity(identity())); cache.entries.set(serializeAudioCacheIdentity(identity()), { ...entry, blob: blob('corrupt') });
  assert.equal(await cache.get(identity()), null); assert.equal(diagnostics.at(-1).code, 'corrupt');
});

test('Request #79 cache: invalidación selectiva conserva otros locales e IDs', async () => {
  const cache = new MemoryAudioCache({ maxBytes: 1000, maxEntryBytes: 100, maxEntries: 10 });
  await cache.put(identity(), { blob: blob() }); await cache.put(identity({ audioId: 'otro' }), { blob: blob() }); await cache.put(identity({ locale: 'pt-BR' }), { blob: blob() });
  assert.equal(await cache.invalidate({ catalogVersion: 'catalog-v2', namespace: 'guest', locale: 'es-419', audioId: 'evento' }), 1);
  assert.equal(await cache.get(identity()), null); assert.ok(await cache.get(identity({ audioId: 'otro' }))); assert.ok(await cache.get(identity({ locale: 'pt-BR' })));
});

test('Request #79 player: cache hit offline, miss fallback textual y sin reintento', async () => {
  const cache = new MemoryAudioCache({ maxBytes: 1000, maxEntryBytes: 100, maxEntries: 5 });
  await cache.put(identity(), { blob: blob(), url: 'data:audio/mpeg;base64,cached' });
  const played = []; const player = new NarrationAudioPlayer({ catalogVersion: 'catalog-v1', cache, offline: true, resolver: () => ({ url: 'data:audio/mpeg;base64,manifest', catalog_version: 'catalog-v1' }), audioFactory: (url) => ({ url, play() { played.push(url); queueMicrotask(() => this.onended?.()); return Promise.resolve(); }, pause() {} }) });
  const originalCreateObjectURL = URL.createObjectURL;
  URL.createObjectURL = () => 'blob:synthetic-cache-hit';
  try {
    assert.equal((await player.play({ audioId: 'evento', locale: 'es-419' })).ok, true); assert.deepEqual(played, ['blob:synthetic-cache-hit']);
  } finally { URL.createObjectURL = originalCreateObjectURL; }
  const missing = await player.play({ audioId: 'ausente', locale: 'es-419' }); assert.equal(missing.code, 'resource-missing'); assert.equal(missing.textFallback, true); assert.equal(missing.retry, false);
});

test('Request #79 player: un hit offline no reescribe el recurso cacheado', async () => {
  let puts = 0;
  const cache = {
    async get() { return { url: 'data:audio/mpeg;base64,cached' }; },
    async put() { puts += 1; }
  };
  const player = new NarrationAudioPlayer({
    catalogVersion: 'catalog-v1',
    cache,
    offline: true,
    resolver: () => ({ url: 'data:audio/mpeg;base64,manifest' }),
    audioFactory: (url) => ({ url, play() { queueMicrotask(() => this.onended?.()); return Promise.resolve(); }, pause() {} })
  });
  assert.equal((await player.play({ audioId: 'evento', locale: 'es-419' })).ok, true);
  assert.equal(puts, 0);
});

test('Request #79 player: miss offline obsoleto no emite callbacks', async () => {
  const releases = [];
  const cache = { get: () => new Promise((resolve) => { releases.push(resolve); }) };
  const results = []; const diagnostics = [];
  const player = new NarrationAudioPlayer({ cache, offline: true, resolver: () => null, onResult: (result) => results.push(result), onDiagnostic: (item) => diagnostics.push(item) });
  const first = player.play({ audioId: 'primero', locale: 'es-419' });
  await new Promise((resolve) => setImmediate(resolve));
  const second = player.play({ audioId: 'segundo', locale: 'es-419' });
  releases[0](null); releases[1](null);
  assert.equal((await first).code, 'cancelled');
  assert.equal((await second).code, 'resource-missing');
  assert.deepEqual(results.map((item) => item.audio_id), ['segundo']);
  assert.deepEqual(diagnostics.map((item) => item.audio_id), ['segundo']);
});

test('Request #79 player: un hit cacheado superado no crea object URL', async () => {
  const releases = [];
  const cache = { get: () => new Promise((resolve) => { releases.push(resolve); }) };
  const created = []; const revoked = [];
  const originalCreate = URL.createObjectURL; const originalRevoke = URL.revokeObjectURL;
  URL.createObjectURL = (value) => { created.push(value); return 'blob:stale-hit'; };
  URL.revokeObjectURL = (value) => revoked.push(value);
  try {
    const player = new NarrationAudioPlayer({ cache, offline: true, resolver: () => null });
    const first = player.play({ audioId: 'primero', locale: 'es-419' });
    await new Promise((resolve) => setImmediate(resolve));
    const second = player.play({ audioId: 'segundo', locale: 'es-419' });
    releases[0]({ blob: blob('cached') }); releases[1](null);
    assert.equal((await first).code, 'cancelled');
    assert.equal((await second).code, 'resource-missing');
    assert.deepEqual(created, []);
    assert.deepEqual(revoked, []);
  } finally { URL.createObjectURL = originalCreate; URL.revokeObjectURL = originalRevoke; }
});

test('Request #79 guía: el camino real StarGuide usa el clip cacheado al quedar offline', async () => {
  const cache = new MemoryAudioCache({ maxBytes: 1000, maxEntryBytes: 100, maxEntries: 2 });
  await cache.put({ catalogVersion: 'req-79-v1', locale: 'es-419', audioId: 'evento_bienvenida', namespace: 'guest' }, { blob: blob('cached-guide'), url: 'data:audio/mpeg;base64,network' });
  const played = []; const revoked = []; const originalRevoke = URL.revokeObjectURL; URL.revokeObjectURL = (url) => revoked.push(url);
  try {
    const guide = new StarGuideCoordinator({ editorialManifest: EDITORIAL_TEST_MANIFEST, storage: null, audioCache: cache, catalogVersion: 'req-79-v1', online: false, audioFactory: (url) => ({ url, play() { played.push(url); queueMicrotask(() => this.onended?.()); return Promise.resolve(); }, pause() {} }) });
    guide.notifyUserGesture();
    let completed = null;
    const pending = guide.speakInstruction('¡Hola! Vamos a jugar', { event: 'bienvenida', onComplete: (result) => { completed = result; } });
    assert.ok(pending instanceof Promise);
    await pending;
    assert.equal(played.length, 1);
    assert.match(played[0], /^blob:/);
    assert.equal(completed, 'ended');
    assert.deepEqual(revoked, played);
  } finally { URL.revokeObjectURL = originalRevoke; }
});

test('Request #79 guía: libera el object URL si el reproductor offline es inválido', async () => {
  const cache = new MemoryAudioCache({ maxBytes: 1000, maxEntryBytes: 100, maxEntries: 2 });
  await cache.put({ catalogVersion: 'req-79-v1', locale: 'es-419', audioId: 'evento_bienvenida', namespace: 'guest' }, { blob: blob('cached-guide') });
  const revoked = []; const originalCreate = URL.createObjectURL; const originalRevoke = URL.revokeObjectURL;
  URL.createObjectURL = () => 'blob:invalid-guide-player'; URL.revokeObjectURL = (url) => revoked.push(url);
  try {
    const guide = new StarGuideCoordinator({ editorialManifest: EDITORIAL_TEST_MANIFEST, storage: null, audioCache: cache, catalogVersion: 'req-79-v1', online: false, audioFactory: () => ({}) });
    guide.notifyUserGesture();
    let completed = null;
    await guide.speakInstruction('¡Hola! Vamos a jugar', { event: 'bienvenida', onComplete: (result) => { completed = result; } });
    assert.deepEqual(revoked, ['blob:invalid-guide-player']);
    assert.equal(completed, 'error');
  } finally { URL.createObjectURL = originalCreate; URL.revokeObjectURL = originalRevoke; }
});

test('Request #79 matrix: text-only rows stay separate and exact audio ID wins', () => {
  const events = [
    { event: 'text-only', audio_id: null, text: 'Texto', status: 'text-only' },
    { event: 'same-event', audio_id: 'exact-id', text: 'Exacto', context: 'ctx' }
  ];
  const manifests = { 'es-419': { entries: [
    { locale: 'es-419', audio_id: 'wrong-id', event: 'same-event', status: 'validated', url: 'fixture:wrong' },
    { locale: 'es-419', audio_id: 'exact-id', event: 'other-event', status: 'validated', context: 'ctx', url: 'fixture:exact' },
    { locale: 'es-419', audio_id: 'text-audio', event: 'text-only', status: 'validated', url: 'fixture:extra' }
  ], pending: [{ locale: 'es-419', audio_id: null, event: 'text-only', url: 'fixture:pending', message: 'pendiente explícito' }] } };
  const matrix = buildAudioCoverageMatrix({ events, manifests, locales: ['es-419'] });
  const textOnly = matrix.rows.find((row) => row.event === 'text-only');
  const exact = matrix.rows.find((row) => row.event === 'same-event');
  assert.equal(textOnly.state, 'not-applicable');
  assert.equal(textOnly.url, 'fixture:pending');
  assert.equal(exact.state, 'invalid');
  assert.equal(exact.url, 'fixture:exact');
});

test('Request #79 player: preload explícito permanece acotado a recursos solicitados', async () => {
  const cache = new MemoryAudioCache({ maxBytes: 20, maxEntryBytes: 20, maxEntries: 1 }); const player = new NarrationAudioPlayer({ cache, catalogVersion: 'v1', resolver: () => null });
  assert.equal((await player.preload({ audioId: 'evento', locale: 'es-419', resource: { blob: blob('small') } })).ok, true);
  assert.equal(cache.usage().entries, 1); assert.equal(cache.usage().bytes, 5); assert.equal((await cache.get(identity({ catalogVersion: 'v1' }))).audio_id, 'evento');
});

test('Request #79 player: la reproducción online precarga el recurso resuelto con identidad completa', async () => {
  const stored = [];
  const cache = { put: async (identity, resource) => { stored.push({ identity, resource }); return { ok: true, code: 'stored' }; }, get: async () => null };
  const revoked = [];
  const originalRevoke = URL.revokeObjectURL;
  URL.revokeObjectURL = (url) => revoked.push(url);
  try {
    let audio;
    const player = new NarrationAudioPlayer({ catalogVersion: 'v-online', namespace: 'guest', cache, resolver: () => ({ url: 'fixture:online', blob: blob('online') }), audioFactory: (url) => {
      audio = { url, play: () => Promise.resolve(), pause() {} }; return audio;
    } });
    const pending = player.play({ audioId: 'evento', locale: 'es-419' });
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(stored[0].identity.catalogVersion, 'v-online');
    assert.equal(stored[0].identity.locale, 'es-419');
    assert.equal(stored[0].identity.audioId, 'evento');
    assert.equal(stored[0].identity.namespace, 'guest');
    assert.equal(player.cancel('test'), true);
    assert.equal((await pending).code, 'cancelled');
    assert.deepEqual(revoked, []);
    assert.equal(audio.url, 'fixture:online');
  } finally { URL.revokeObjectURL = originalRevoke; }
});

test('Request #79 player: object URL de un hit offline se revoca al finalizar', async () => {
  const cache = new MemoryAudioCache({ maxBytes: 1000, maxEntryBytes: 100, maxEntries: 2 });
  await cache.put(identity(), { blob: blob('cached') });
  const revoked = [];
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  URL.createObjectURL = () => 'blob:offline-cache-hit';
  URL.revokeObjectURL = (url) => revoked.push(url);
  try {
    const player = new NarrationAudioPlayer({ catalogVersion: 'catalog-v1', cache, offline: true, resolver: () => null, audioFactory: () => ({ play() { queueMicrotask(() => this.onended?.()); return Promise.resolve(); }, pause() {} }) });
    assert.equal((await player.play({ audioId: 'evento', locale: 'es-419' })).ok, true);
    assert.deepEqual(revoked, ['blob:offline-cache-hit']);
  } finally { URL.createObjectURL = originalCreate; URL.revokeObjectURL = originalRevoke; }
});

test('Request #79 player: object URL de un hit offline se revoca si la fábrica falla', async () => {
  const cache = new MemoryAudioCache({ maxBytes: 1000, maxEntryBytes: 100, maxEntries: 2 });
  await cache.put(identity(), { blob: blob('cached') });
  const revoked = [];
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  URL.createObjectURL = () => 'blob:offline-factory-error';
  URL.revokeObjectURL = (url) => revoked.push(url);
  try {
    const player = new NarrationAudioPlayer({ catalogVersion: 'catalog-v1', cache, offline: true, resolver: () => null, audioFactory: () => { throw new Error('synthetic factory failure'); } });
    assert.equal((await player.play({ audioId: 'evento', locale: 'es-419' })).code, 'factory-error');
    assert.deepEqual(revoked, ['blob:offline-factory-error']);
  } finally { URL.createObjectURL = originalCreate; URL.revokeObjectURL = originalRevoke; }
});

test('Request #79 player: object URL de un hit offline se revoca si la fábrica devuelve un reproductor inválido', async () => {
  const cache = new MemoryAudioCache({ maxBytes: 1000, maxEntryBytes: 100, maxEntries: 2 });
  await cache.put(identity(), { blob: blob('cached') });
  const revoked = [];
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  URL.createObjectURL = () => 'blob:offline-invalid-player';
  URL.revokeObjectURL = (url) => revoked.push(url);
  try {
    const player = new NarrationAudioPlayer({ catalogVersion: 'catalog-v1', cache, offline: true, resolver: () => null, audioFactory: () => ({}) });
    assert.equal((await player.play({ audioId: 'evento', locale: 'es-419' })).code, 'invalid-player');
    assert.deepEqual(revoked, ['blob:offline-invalid-player']);
  } finally { URL.createObjectURL = originalCreate; URL.revokeObjectURL = originalRevoke; }
});

test('Request #79 matrix: only reachable contracts, three locales, discrepancy states and extras', () => {
  const events = [{ event: 'real', audio_id: 'real-id', text: 'Canonical', context: 'ctx' }, { event: 'text-only', audio_id: null, text: 'Texto', status: 'text-only' }];
  const manifests = { 'es-419': { entries: [{ locale: 'es-419', audio_id: 'real-id', event: 'real', context: 'ctx', text_visible: 'Español', status: 'validated', url: 'fixture:real' }, { locale: 'es-419', audio_id: 'inventado', event: 'future', status: 'validated' }] }, 'pt-BR': { entries: [{ locale: 'pt-BR', audio_id: 'real-id', event: 'real', pt_BR: 'Português', status: 'validated' }] }, 'en-US': { entries: [{ locale: 'en-US', audio_id: 'real-id', event: 'real', en_US: 'English', context: 'wrong', status: 'validated' }] } };
  const matrix = buildAudioCoverageMatrix({ events, manifests });
  assert.equal(matrix.rows.find((row) => row.locale === 'es-419' && row.event === 'real').state, 'covered');
  assert.equal(matrix.rows.find((row) => row.locale === 'es-419' && row.event === 'real').text, 'Español');
  assert.equal(matrix.rows.find((row) => row.locale === 'pt-BR' && row.event === 'real').state, 'covered');
  assert.equal(matrix.rows.find((row) => row.locale === 'pt-BR' && row.event === 'real').text, 'Português');
  assert.equal(matrix.rows.find((row) => row.locale === 'en-US' && row.event === 'real').state, 'invalid');
  assert.equal(matrix.rows.find((row) => row.locale === 'en-US' && row.event === 'real').text, 'English');
  assert.equal(matrix.rows.find((row) => row.event === 'text-only' && row.locale === 'es-419').state, 'not-applicable');
  assert.equal(matrix.rows.find((row) => row.audio_id === 'inventado').state, 'extra'); assert.equal(matrix.certified, false); assert.equal(matrix.inventory, 'separate-approved-reference');
});

test('Request #79 matrix: una entrada inválida asociada no se duplica como extra', () => {
  const matrix = buildAudioCoverageMatrix({
    events: [{ event: 'real', audio_id: 'shared-id', text: 'Canonical' }],
    locales: ['en-US'],
    manifests: { 'en-US': { entries: [{ locale: 'en-US', audio_id: 'shared-id', event: 'different-event', status: 'validated', en_US: 'English' }] } }
  });
  assert.deepEqual(matrix.rows.map(({ state, event }) => ({ state, event })), [{ state: 'invalid', event: 'real' }]);
});

test('Request #79 matrix: default enumeration derives existing families/phases/rewards only', () => {
  const events = enumerateReachableAudioEvents(); assert.ok(events.some((item) => item.event === 'family:agrupaciones')); assert.ok(events.some((item) => item.event === 'phase:calentamiento')); assert.ok(events.some((item) => item.event.startsWith('achievement:'))); assert.ok(events.some((item) => item.event.startsWith('wardrobe:'))); assert.equal(events.some((item) => item.event.includes('future')), false);
});
