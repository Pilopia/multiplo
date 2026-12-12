/** Request #74: optional wardrobe surface and idempotent celebration state. */

export const CELEBRATION_SCHEMA_VERSION = 1;
export const CELEBRATION_STORAGE_PREFIX = 'multiplo_celebrations_v1_';
export const CELEBRATION_EVENTS = Object.freeze([
  'achievement-earned', 'wardrobe-open', 'accessory-equip', 'accessory-unequip', 'continue'
]);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const clone = (value) => typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));
const isRecord = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const namespaceKey = (namespace) => namespace === 'guest' ? 'guest' : UUID_RE.test(String(namespace)) ? `profile:${namespace}` : (() => { throw new TypeError('namespace de celebración inválido.'); })();

export const CELEBRATION_COPY = Object.freeze({
  'es-419': Object.freeze({ title: '¡Nuevo logro!', continue: 'Continuar', wardrobe: 'Vestuario de Fola', equip: 'Equipar', remove: 'Quitar', mute: 'Silenciar celebración' }),
  'pt-BR': Object.freeze({ title: 'Nova conquista!', continue: 'Continuar', wardrobe: 'Guarda-roupa da Fola', equip: 'Vestir', remove: 'Tirar', mute: 'Silenciar celebração' }),
  'en-US': Object.freeze({ title: 'New achievement!', continue: 'Continue', wardrobe: "Fola's wardrobe", equip: 'Equip', remove: 'Remove', mute: 'Mute celebration' })
});

function emptyState(namespace) {
  return { version: CELEBRATION_SCHEMA_VERSION, namespace, processedEventIds: [], last: null };
}

export function createCelebrationState(namespace = 'guest') { namespaceKey(namespace); return clone(emptyState(namespace)); }

export function createCelebrationStore({ storage = globalThis.localStorage, namespace = 'guest', onWarning = () => {} } = {}) {
  const key = `${CELEBRATION_STORAGE_PREFIX}${namespaceKey(namespace)}`;
  let memory = emptyState(namespace);
  let persistent = typeof storage?.getItem === 'function' && typeof storage?.setItem === 'function';
  const warn = () => onWarning('rewards.persistence.warning');
  const normalize = (value) => {
    if (!isRecord(value) || value.version !== CELEBRATION_SCHEMA_VERSION) return emptyState(namespace);
    return { ...emptyState(namespace), ...clone(value), namespace, processedEventIds: [...new Set((Array.isArray(value.processedEventIds) ? value.processedEventIds : []).filter((id) => typeof id === 'string' && id))] };
  };
  const read = () => {
    if (!persistent) return clone(memory);
    try { const raw = storage.getItem(key); memory = raw ? normalize(JSON.parse(raw)) : memory; return clone(memory); }
    catch (_) { persistent = false; warn(); return clone(memory); }
  };
  const write = (value) => {
    memory = normalize(value);
    if (!persistent) { warn(); return false; }
    try { storage.setItem(key, JSON.stringify(memory)); return true; } catch (_) { persistent = false; warn(); return false; }
  };
  read();
  const present = (payload) => {
    const current = read();
    const eventId = typeof payload?.eventId === 'string' ? payload.eventId : null;
    if (!eventId || current.processedEventIds.includes(eventId)) return { state: current, presented: false, duplicate: Boolean(eventId) };
    const next = { ...current, processedEventIds: [...current.processedEventIds, eventId], last: { ...clone(payload), eventId } };
    write(next);
    return { state: clone(next), presented: true, duplicate: false };
  };
  return Object.freeze({ key, namespace, read, present, isPersistent: () => persistent, clear: () => { memory = emptyState(namespace); try { storage?.removeItem?.(key); } catch (_) { persistent = false; } } });
}

export function createCelebrationPayload({ eventId, achievementId, accessoryId, locale = 'es-419', text, audioId = 'evento_premio_estrella' } = {}) {
  if (typeof eventId !== 'string' || !eventId.trim()) throw new TypeError('eventId de celebración requerido.');
  return Object.freeze({ eventId, achievementId: achievementId || null, accessoryId: accessoryId || null, locale, text: String(text || CELEBRATION_COPY[locale]?.title || CELEBRATION_COPY['es-419'].title), audio_id: audioId || null });
}

export function renderWardrobe(container, { store, rewards = {}, locale = 'es-419', onClose = () => {}, onChange = () => {} } = {}) {
  if (!container || !store) return null;
  const copy = CELEBRATION_COPY[locale] || CELEBRATION_COPY['es-419'];
  container.replaceChildren();
  const heading = document.createElement('h3'); heading.textContent = copy.wardrobe; container.append(heading);
  const list = document.createElement('div'); list.className = 'wardrobe-list'; list.setAttribute('role', 'list');
  const unlocked = Object.keys(rewards?.accessories || {});
  for (const id of unlocked) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'btn btn-secondary wardrobe-item'; button.dataset.accessoryId = id;
    const equipped = store.read().selectedAccessoryIds.includes(id); button.setAttribute('aria-pressed', String(equipped)); button.textContent = `${equipped ? copy.remove : copy.equip}: ${id.replace('accessory.', '')}`;
    button.addEventListener('click', () => { const result = equipped ? store.unequip(id) : store.equip(id); onChange(result); renderWardrobe(container, { store, rewards, locale, onClose, onChange }); });
    list.append(button);
  }
  if (!unlocked.length) { const empty = document.createElement('p'); empty.textContent = locale === 'pt-BR' ? 'Ainda não há acessórios desbloqueados.' : locale === 'en-US' ? 'No accessories unlocked yet.' : 'Todavía no hay accesorios desbloqueados.'; list.append(empty); }
  container.append(list);
  const close = document.createElement('button'); close.type = 'button'; close.className = 'btn btn-link'; close.textContent = copy.continue; close.setAttribute('aria-label', copy.continue); close.addEventListener('click', onClose); container.append(close);
  return container;
}
