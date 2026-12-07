import { AUTH_MARKER_KEY, AUTH_STATES, createContextController, isCanonicalProfileId } from './auth-context.js';

export function createAuthSession({ api, storage = globalThis.sessionStorage, context = createContextController(), logger = () => {}, onChange = () => {} } = {}) {
  let memory = { accessToken: null, csrfToken: null, identity: null, profileId: null, expiresAt: 0 };
  let refreshPromise = null;
  const readMarker = () => { try { return storage?.getItem(AUTH_MARKER_KEY) || null; } catch (_error) { return null; } };
  const writeMarker = (value) => { if (!AUTH_STATES.includes(value)) throw new TypeError('Estado de autenticación no permitido.'); try { storage?.setItem(AUTH_MARKER_KEY, value); } catch (_error) {} };
  const clearMarker = () => { try { storage?.removeItem(AUTH_MARKER_KEY); } catch (_error) {} };
  const clearMemory = () => { memory = { accessToken: null, csrfToken: null, identity: null, profileId: null, expiresAt: 0 }; context.guest(); onChange({ status: 'guest' }); };
  async function startGoogle() {
    const result = await api.startGoogle();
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
    const result = await api.callbackGoogle(code, state);
    if (!result?.accessToken) { clearMemory(); return { ok: false, reason: 'respuesta-invalida' }; }
    // Google autentica al adulto; ningún perfil infantil se selecciona en el callback.
    // La selección explícita ocurre después de consultar /profiles.
    memory = { accessToken: result.accessToken, csrfToken: result.csrfToken || null, identity: result.identity || null, profileId: null, expiresAt: Date.now() + Number(result.expiresIn || 0) * 1000 };
    context.guest(); writeMarker('sesion-activa'); onChange({ status: 'active', profileId: null });
    return { ok: true, ...result };
  }
  async function childLogin(username, password) { const result = await api.childLogin(username, password); if (!isCanonicalProfileId(result?.profileId)) throw new Error('Respuesta infantil sin profileId válido.'); memory = { ...memory, ...result, identity: result.identity || null }; context.change({ kind: 'profile', profileId: result.profileId }); writeMarker('sesion-activa'); onChange({ status: 'active', profileId: result.profileId }); return result; }
  async function listProfiles() { if (!memory.accessToken) throw new Error('No hay sesión adulta.'); return api.profiles(memory.accessToken); }
  function selectProfile(profileId) { if (!isCanonicalProfileId(profileId)) throw new TypeError('profileId inválido.'); memory.profileId = profileId; context.change({ kind: 'profile', profileId }); onChange({ status: 'active', profileId }); return context.get(); }
  async function refresh() {
    if (readMarker() !== 'sesion-activa') return null;
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => { const csrf = (await api.csrf()).csrfToken; const result = await api.refresh(csrf); if (!isCanonicalProfileId(result?.profileId)) { clearMemory(); return null; } memory = { ...memory, ...result, csrfToken: result.csrfToken || csrf, profileId: result.profileId }; context.change({ kind: 'profile', profileId: result.profileId }); return result; })().finally(() => { refreshPromise = null; });
    return refreshPromise;
  }
  async function restore() {
    if (readMarker() !== 'sesion-activa') return { restored: false, reason: 'marcador-ausente-o-cierre-local' };
    try { const result = await refresh(); if (!result?.profileId) return { restored: false, reason: 'profileId-ausente' }; return { restored: true, profileId: result.profileId }; }
    catch (error) { if ([401, 403].includes(error.status)) clearMemory(); return { restored: false, reason: error.status === 429 ? 'rate-limited' : 'unavailable' }; }
  }
  async function logout() { const token = memory.accessToken; const csrf = memory.csrfToken; writeMarker('cierre-local'); clearMemory(); if (!token || !csrf) return { confirmed: false, attempted: false }; try { const result = await api.revoke(token, csrf); return { confirmed: true, attempted: true, result }; } catch (error) { logger('logout remoto no confirmado', { status: error.status }); return { confirmed: false, attempted: true }; } }
  return Object.freeze({ startGoogle, callbackFromLocation, childLogin, listProfiles, selectProfile, refresh, restore, logout, getMemory: () => ({ ...memory }), getMarker: readMarker, setMarker: writeMarker, clearMarker, clearMemory, context });
}
