import { AUTH_MARKER_KEY, AUTH_STATES, createContextController, isCanonicalProfileId } from './auth-context.js';
import { safeIdentityLog } from './auth-error.js';

export function createAuthSession({ api, storage = globalThis.sessionStorage, context = createContextController(), logger = () => {}, onChange = () => {} } = {}) {
  let memory = { accessToken: null, csrfToken: null, identity: null, profileId: null, expiresAt: 0 };
  let refreshPromise = null;
  const readMarker = () => { try { return storage?.getItem(AUTH_MARKER_KEY) || null; } catch (_error) { return null; } };
  const writeMarker = (value) => { if (!AUTH_STATES.includes(value)) throw new TypeError('Estado de autenticación no permitido.'); try { storage?.setItem(AUTH_MARKER_KEY, value); } catch (_error) {} };
  const clearMarker = () => { try { storage?.removeItem(AUTH_MARKER_KEY); } catch (_error) {} };
  const clearMemory = () => { memory = { accessToken: null, csrfToken: null, identity: null, profileId: null, expiresAt: 0 }; context.guest(); onChange({ status: 'guest' }); };
  const snapshot = () => ({ generation: context.get().generation, signal: context.signal?.() });
  const isCurrent = (request) => context.isCurrent(request.generation);
  async function startGoogle() {
    const request = snapshot(); const result = await api.startGoogle({ signal: request.signal, generation: request.generation });
    if (!isCurrent(request)) return { ok: false, reason: 'contexto-obsoleto' };
    if (!result?.authorizationUrl || !api.isTrustedAuthorizationUrl(result.authorizationUrl)) { clearMarker(); return { ok: false, reason: 'origen-no-confiable' }; }
    writeMarker('flujo-iniciado'); return { ok: true, ...result };
  }
  async function callbackFromLocation(location = globalThis.location, history = globalThis.history) {
    if (readMarker() !== 'flujo-iniciado') return { ok: false, reason: 'flujo-no-iniciado' };
    const params = new URL(location.href).searchParams;
    const code = params.get('code'); const state = params.get('state');
    history?.replaceState?.({}, '', `${location.pathname}${location.hash || ''}`);
    clearMarker();
    if (!code || !state) return { ok: false, reason: 'callback-invalido' };
    const request = snapshot(); const result = await api.callbackGoogle(code, state, { signal: request.signal, generation: request.generation });
    if (!isCurrent(request)) return { ok: false, reason: 'contexto-obsoleto' };
    if (!result?.accessToken) { clearMemory(); return { ok: false, reason: 'respuesta-invalida' }; }
    // Google autentica al adulto; ningún perfil infantil se selecciona en el callback.
    // La selección explícita ocurre después de consultar /profiles.
    memory = { accessToken: result.accessToken, csrfToken: result.csrfToken || null, identity: result.identity || null, profileId: null, expiresAt: Date.now() + Number(result.expiresIn || 0) * 1000 };
    context.guest(); writeMarker('sesion-activa'); onChange({ status: 'active', profileId: null });
    return { ok: true, ...result };
  }
  async function childLogin(username, password) { const request = snapshot(); const result = await api.childLogin(username, password, { signal: request.signal, generation: request.generation }); if (!isCurrent(request)) return { ok: false, reason: 'contexto-obsoleto' }; if (!isCanonicalProfileId(result?.profileId)) throw new Error('Respuesta infantil sin profileId válido.'); memory = { ...memory, ...result, identity: result.identity || null }; context.change({ kind: 'profile', profileId: result.profileId }); writeMarker('sesion-activa'); onChange({ status: 'active', profileId: result.profileId }); return result; }
  async function listProfiles() { if (!memory.accessToken) throw new Error('No hay sesión adulta.'); const request = snapshot(); const result = await api.profiles(memory.accessToken, { signal: request.signal, generation: request.generation }); return isCurrent(request) ? result : null; }
  function selectProfile(profileId) { if (!isCanonicalProfileId(profileId)) throw new TypeError('profileId inválido.'); memory.profileId = profileId; context.change({ kind: 'profile', profileId }); onChange({ status: 'active', profileId }); return context.get(); }
  async function refresh() {
    if (readMarker() !== 'sesion-activa') return null;
    if (refreshPromise) return refreshPromise;
    const request = snapshot();
    refreshPromise = (async () => { const csrf = (await api.csrf({ signal: request.signal, generation: request.generation })).csrfToken; if (!isCurrent(request)) return null; const result = await api.refresh(csrf, { signal: request.signal, generation: request.generation }); if (!isCurrent(request)) return null; const requiresProfile = Boolean(context.get().profileId || memory.profileId); if (result?.profileId !== undefined && !isCanonicalProfileId(result.profileId)) { clearMemory(); return null; } if (requiresProfile && !isCanonicalProfileId(result?.profileId)) { clearMemory(); return null; } memory = { ...memory, ...result, csrfToken: result.csrfToken || csrf, profileId: result.profileId || null }; if (result?.profileId) context.change({ kind: 'profile', profileId: result.profileId }); return result; })().finally(() => { refreshPromise = null; });
    return refreshPromise;
  }
  async function restore() {
    if (readMarker() !== 'sesion-activa') return { restored: false, reason: 'marcador-ausente-o-cierre-local' };
    try { const result = await refresh(); if (!result) return { restored: false, reason: 'profileId-ausente' }; return { restored: true, profileId: result.profileId || null }; }
    catch (error) { if ([401, 403].includes(error.status)) clearMemory(); return { restored: false, reason: error.status === 429 ? 'rate-limited' : 'unavailable' }; }
  }
  async function logout() { const token = memory.accessToken; const csrf = memory.csrfToken; writeMarker('cierre-local'); clearMemory(); if (!token || !csrf) return { confirmed: false, attempted: false }; try { const request = snapshot(); const result = await api.revoke(token, csrf, { signal: request.signal, generation: request.generation }); return { confirmed: isCurrent(request), attempted: true, result }; } catch (error) { safeIdentityLog(logger, error); return { confirmed: false, attempted: true }; } }
  return Object.freeze({ startGoogle, callbackFromLocation, childLogin, listProfiles, selectProfile, refresh, restore, logout, getMemory: () => ({ ...memory }), getMarker: readMarker, setMarker: writeMarker, clearMarker, clearMemory, context });
}
