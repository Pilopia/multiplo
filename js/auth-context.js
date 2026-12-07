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
  let controller = null;
  let context = Object.freeze({ kind: 'guest', profileId: null, generation: 0, keys: GUEST_KEYS });
  function change(next = {}) {
    controller?.abort(); controller = new AbortController(); generation += 1;
    const profileId = next.profileId ?? null;
    if (profileId !== null && !isCanonicalProfileId(profileId)) throw new TypeError('profileId inválido.');
    context = Object.freeze({ kind: profileId ? 'profile' : (next.kind || 'guest'), profileId, generation, keys: profileId ? profileKeys(profileId) : GUEST_KEYS });
    onChange(context); return context;
  }
  return { get: () => context, signal: () => controller?.signal, change, guest: () => change({ kind: 'guest' }), isCurrent: (value) => value === generation, getStorage: () => storage };
}
export function storageKeysForContext(context) { return context?.profileId ? profileKeys(context.profileId) : GUEST_KEYS; }
