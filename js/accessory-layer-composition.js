/**
 * Local visual composition for the five AI-05 accessories.
 * The achievement engine remains the source of truth for unlocks; this module
 * only owns visual selection and never mutates educational evidence.
 */

export const ACCESSORY_LAYER_SCHEMA_VERSION = 1;
export const ACCESSORY_STORAGE_PREFIX = 'multiplo_accessories_v1_';
export const MASCOT_VISUAL_STATES = Object.freeze(['normal', 'pensando', 'hablando', 'celebrando']);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const clone = (value) => typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));
const isRecord = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const ACCESSORY_IDS = Object.freeze(['accessory.glasses', 'accessory.hat', 'accessory.shoes', 'accessory.cape', 'accessory.suit']);
// The cape is a background layer. Keep it below the base mascot so it cannot
// cover Fola's expression or essential outline; all other slots stay above it.
const SLOT_ORDER = Object.freeze({ back: 0, body: 20, feet: 30, face: 40, head: 50 });
const RESOURCE_ROOT = 'assets/accessories/';

const anchor = (x, y, width, height) => Object.freeze({ x, y, width, height });
const anchorsFor = (slot) => Object.freeze(Object.fromEntries(MASCOT_VISUAL_STATES.map((state) => [state, anchor(
  slot === 'back' ? 0.16 : slot === 'feet' ? 0.22 : slot === 'body' ? 0.23 : 0.27,
  slot === 'head' ? 0.02 : slot === 'face' ? 0.32 : slot === 'feet' ? 0.57 : slot === 'back' ? 0.16 : 0.27,
  slot === 'face' ? 0.46 : slot === 'head' ? 0.48 : slot === 'feet' ? 0.56 : 0.68,
  slot === 'face' ? 0.22 : slot === 'head' ? 0.26 : slot === 'feet' ? 0.32 : slot === 'back' ? 0.62 : 0.5
)])));

export const ACCESSORY_LAYER_CATALOG = Object.freeze([
  Object.freeze({ id: 'accessory.glasses', title: 'gafas', slot: 'face', resource: `${RESOURCE_ROOT}glasses.svg`, order: SLOT_ORDER.face, anchors: anchorsFor('face'), compatibleStates: MASCOT_VISUAL_STATES }),
  Object.freeze({ id: 'accessory.hat', title: 'sombrero', slot: 'head', resource: `${RESOURCE_ROOT}hat.svg`, order: SLOT_ORDER.head, anchors: anchorsFor('head'), compatibleStates: MASCOT_VISUAL_STATES }),
  Object.freeze({ id: 'accessory.shoes', title: 'zapatos', slot: 'feet', resource: `${RESOURCE_ROOT}shoes.svg`, order: SLOT_ORDER.feet, anchors: anchorsFor('feet'), compatibleStates: MASCOT_VISUAL_STATES }),
  Object.freeze({ id: 'accessory.cape', title: 'capa', slot: 'back', resource: `${RESOURCE_ROOT}cape.svg`, order: SLOT_ORDER.back, anchors: anchorsFor('back'), compatibleStates: MASCOT_VISUAL_STATES }),
  Object.freeze({ id: 'accessory.suit', title: 'armadura/traje', slot: 'body', resource: `${RESOURCE_ROOT}suit.svg`, order: SLOT_ORDER.body, anchors: anchorsFor('body'), compatibleStates: MASCOT_VISUAL_STATES })
]);

const BY_ID = new Map(ACCESSORY_LAYER_CATALOG.map((item) => [item.id, item]));
function namespaceKey(namespace) {
  if (namespace === 'guest') return 'guest';
  if (!UUID_RE.test(String(namespace))) throw new TypeError('El namespace visual debe ser guest o UUID.');
  return `profile:${namespace}`;
}
function normalizeState(state) { return MASCOT_VISUAL_STATES.includes(state) ? state : 'normal'; }
function normalizeIds(ids) { return [...new Set((Array.isArray(ids) ? ids : []).filter((id) => BY_ID.has(id)))]; }
function emptyVisualState(namespace) { return { version: ACCESSORY_LAYER_SCHEMA_VERSION, namespace, selectedAccessoryIds: [] }; }

export function getAccessoryCatalog() { return clone(ACCESSORY_LAYER_CATALOG); }
export function getAccessoryById(id) { return BY_ID.get(id) || null; }

export function validateAccessoryResource(accessory, { state = 'normal', resourceExists = () => true, resourceValid = () => true } = {}) {
  const normalizedState = normalizeState(state);
  if (!accessory || !BY_ID.has(accessory.id)) return { ok: false, reason: 'unknown-accessory' };
  if (!accessory.resource || !resourceExists(accessory.resource)) return { ok: false, reason: 'missing-resource' };
  if (!resourceValid(accessory.resource)) return { ok: false, reason: 'corrupt-resource' };
  if (!Array.isArray(accessory.compatibleStates) || !accessory.compatibleStates.includes(normalizedState)) return { ok: false, reason: 'incompatible-state' };
  const geometry = accessory.anchors?.[normalizedState];
  if (!geometry || [geometry.x, geometry.y, geometry.width, geometry.height].some((value) => !Number.isFinite(value) || value < 0 || value > 1) || geometry.x + geometry.width > 1 || geometry.y + geometry.height > 1) return { ok: false, reason: 'invalid-anchor' };
  return { ok: true, reason: null };
}

export function composeAccessoryLayers({ state = 'normal', selectedAccessoryIds = [], unlockedAccessoryIds = ACCESSORY_IDS, resourceExists, resourceValid } = {}) {
  const normalizedState = normalizeState(state);
  const unlocked = new Set(normalizeIds(unlockedAccessoryIds));
  const selected = normalizeIds(selectedAccessoryIds).filter((id) => unlocked.has(id));
  const rejected = [];
  const layers = [];
  for (const id of selected) {
    const accessory = BY_ID.get(id);
    const validation = validateAccessoryResource(accessory, { state: normalizedState, resourceExists, resourceValid });
    if (!validation.ok) { rejected.push({ id, reason: validation.reason }); continue; }
    layers.push({ id, title: accessory.title, slot: accessory.slot, resource: accessory.resource, order: accessory.order, anchor: clone(accessory.anchors[normalizedState]) });
  }
  layers.sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));
  const slots = new Set();
  const compatible = [];
  for (const layer of layers) {
    if (slots.has(layer.slot)) { rejected.push({ id: layer.id, reason: 'incompatible-slot' }); continue; }
    slots.add(layer.slot); compatible.push(layer);
  }
  return Object.freeze({ state: normalizedState, layers: compatible, rejected, basePreserved: true });
}

export function createAccessoryStore({ storage = globalThis.localStorage, namespace = 'guest', rewardState = {}, onWarning = () => {} } = {}) {
  const key = `${ACCESSORY_STORAGE_PREFIX}${namespaceKey(namespace)}`;
  let memory = emptyVisualState(namespace);
  let persistent = typeof storage?.getItem === 'function' && typeof storage?.setItem === 'function';
  const warn = () => onWarning('rewards.persistence.warning');
  const read = () => {
    try {
      const raw = persistent ? storage.getItem(key) : null;
      const parsed = raw ? JSON.parse(raw) : memory;
      memory = { ...emptyVisualState(namespace), ...(isRecord(parsed) ? parsed : {}), namespace, selectedAccessoryIds: normalizeIds(parsed?.selectedAccessoryIds) };
    } catch (_) { persistent = false; warn(); }
    return clone(memory);
  };
  const write = (next) => {
    memory = { ...emptyVisualState(namespace), ...next, namespace, selectedAccessoryIds: normalizeIds(next.selectedAccessoryIds) };
    if (!persistent) { warn(); return false; }
    try { storage.setItem(key, JSON.stringify(memory)); return true; } catch (_) { persistent = false; warn(); return false; }
  };
  read();
  const currentRewards = () => typeof rewardState === 'function' ? rewardState() : rewardState;
  const unlocked = () => Object.keys(currentRewards()?.accessories || {}).filter((id) => BY_ID.has(id));
  const select = (id, state = 'normal') => {
    if (!BY_ID.has(id)) return { ok: false, reason: 'unknown-accessory', state: read() };
    if (!unlocked().includes(id)) return { ok: false, reason: 'locked-accessory', state: read() };
    const previous = read();
    const nextIds = [...new Set([...previous.selectedAccessoryIds, id])];
    const composed = composeAccessoryLayers({ state, selectedAccessoryIds: nextIds, unlockedAccessoryIds: unlocked() });
    if (composed.rejected.length) return { ok: false, reason: composed.rejected[0].reason, state: previous, composition: composeAccessoryLayers({ state, selectedAccessoryIds: previous.selectedAccessoryIds, unlockedAccessoryIds: unlocked() }) };
    write({ ...previous, selectedAccessoryIds: nextIds });
    return { ok: true, reason: null, state: read(), composition: composed };
  };
  const remove = (id) => {
    const previous = read();
    if (!BY_ID.has(id)) return { ok: false, reason: 'unknown-accessory', state: previous };
    write({ ...previous, selectedAccessoryIds: previous.selectedAccessoryIds.filter((value) => value !== id) });
    return { ok: true, reason: null, state: read() };
  };
  return Object.freeze({ key, namespace, read, isPersistent: () => persistent, equip: select, unequip: remove, clear: () => { memory = emptyVisualState(namespace); try { storage?.removeItem?.(key); } catch (_) { persistent = false; } }, composition: (state = 'normal', rewards = currentRewards()) => composeAccessoryLayers({ state, selectedAccessoryIds: read().selectedAccessoryIds, unlockedAccessoryIds: Object.keys(rewards?.accessories || {}) }) });
}

export function renderAccessoryLayers(image, composition, { documentRef = globalThis.document } = {}) {
  if (!image || !documentRef) return null;
  let wrapper = image.parentElement?.classList.contains('mascot-composition') ? image.parentElement : null;
  if (!wrapper) {
    wrapper = documentRef.createElement('div'); wrapper.className = 'mascot-composition';
    image.parentElement?.insertBefore(wrapper, image); wrapper.appendChild(image);
  }
  wrapper.querySelectorAll('[data-accessory-layer]').forEach((node) => node.remove());
  wrapper.setAttribute('data-composition-state', composition?.state || 'normal');
  for (const layer of composition?.layers || []) {
    const node = documentRef.createElement('img');
    node.className = 'accessory-layer'; node.dataset.accessoryLayer = layer.id; node.dataset.accessoryStatus = 'equipped'; node.src = layer.resource; node.alt = layer.title;
    node.addEventListener('error', () => node.remove(), { once: true });
    node.style.left = `${layer.anchor.x * 100}%`; node.style.top = `${layer.anchor.y * 100}%`; node.style.width = `${layer.anchor.width * 100}%`; node.style.height = `${layer.anchor.height * 100}%`; node.style.zIndex = String(layer.order);
    wrapper.appendChild(node);
  }
  return wrapper;
}

export { ACCESSORY_IDS };
