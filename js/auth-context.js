const UUID_CANONICAL = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const GUEST_KEYS = Object.freeze({ progression: 'multiplo_progression_v1', failed: 'multiplo_failed_operations', history: 'multiplo_learning_history_v1' });
export const AUTH_MARKER_KEY = 'multiplo_auth_state';
export const AUTH_STATES = Object.freeze(['flujo-iniciado', 'sesion-activa', 'cierre-local']);
export function isCanonicalProfileId(value) { return typeof value === 'string' && UUID_CANONICAL.test(value); }
export function profileKeys(profileId) {
  if (!isCanonicalProfileId(profileId)) throw new TypeError('profileId debe ser UUID canónico.');
  const prefix = `multiplo_profile_${profileId}_`;
  return Object.freeze({ progression: `${prefix}progression_v1`, failed: `${prefix}failed_operations`, history: `${prefix}learning_history_v1` });
}
export function createContextController({ storage = globalThis.localStorage, onChange = () => {} } = {}) {
  let generation = 0;
  let controller = new AbortController();
  let context = Object.freeze({ kind: 'guest', profileId: null, generation: 0, keys: GUEST_KEYS });
  function change(next = {}) {
    const profileId = next.profileId ?? null;
    if (profileId !== null && !isCanonicalProfileId(profileId)) throw new TypeError('profileId inválido.');
    controller?.abort(); controller = new AbortController(); generation += 1;
    context = Object.freeze({ kind: profileId ? 'profile' : (next.kind || 'guest'), profileId, generation, keys: profileId ? profileKeys(profileId) : GUEST_KEYS });
    onChange(context); return context;
  }
  return { get: () => context, signal: () => controller?.signal, change, guest: () => change({ kind: 'guest' }), isCurrent: (value) => value === generation, getStorage: () => storage };
}
export function storageKeysForContext(context) { return context?.profileId ? profileKeys(context.profileId) : GUEST_KEYS; }

export function createContextStorage(storage = globalThis.localStorage, controller) {
  const keyMap = (key) => {
    const keys = storageKeysForContext(controller?.get?.());
    if (key === GUEST_KEYS.progression) return keys.progression;
    if (key === GUEST_KEYS.failed) return keys.failed;
    if (key === GUEST_KEYS.history) return keys.history;
    if (key === 'multiplo_sound_enabled') return controller?.get?.().profileId
      ? `multiplo_profile_${controller.get().profileId}_sound_enabled`
      : key;
    return key;
  };
  return Object.freeze({
    getItem: (key) => storage?.getItem?.(keyMap(key)) ?? null,
    setItem: (key, value) => storage?.setItem?.(keyMap(key), value),
    removeItem: (key) => storage?.removeItem?.(keyMap(key)),
    key: (index) => storage?.key?.(index) ?? null,
    get length() { return storage?.length ?? 0; }
  });
}
