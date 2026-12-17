/** Práctica efímera de agrupaciones. No conoce progreso, rondas ni persistencia. */
import { MANZANA_ASSET } from './aprende.js';
import { attachPointerDrag } from './drag-interaction.js';

export const GROUPING_LIMITS = Object.freeze({ minFactor: 1, maxFactor: 10, minGroups: 1, maxGroups: 10, minItems: 0, maxItems: 10 });
export const GROUPING_VARIANTS = Object.freeze(['construir', 'redistribuir', 'completar']);
export const GROUPING_VARIANT_MECHANICS = Object.freeze({
  construir: 'añadir/quitar',
  redistribuir: 'trasladar',
  completar: 'completar-posiciones'
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, Number(value)));
const integer = (value, name) => {
  const number = Number(value);
  if (!Number.isInteger(number)) throw new RangeError(`${name} debe ser entero.`);
  return number;
};

export function validateGroupingTarget(a, b) {
  a = integer(a, 'a'); b = integer(b, 'b');
  if (a < 1 || a > 10 || b < 1 || b > 10) throw new RangeError('El objetivo debe estar entre 1 y 10.');
  return { a, b };
}

const variantOf = (value) => GROUPING_VARIANTS.includes(value) ? value : 'construir';
const seedHash = (value) => { let hash = 2166136261; for (const char of String(value)) { hash ^= char.codePointAt(0); hash = Math.imul(hash, 16777619); } return hash >>> 0; };
const seeded = (seed) => { let state = seedHash(seed) || 1; return () => { state = Math.imul(state ^ state >>> 16, 2246822519); state = Math.imul(state ^ state >>> 13, 3266489917); return ((state ^= state >>> 16) >>> 0) / 4294967296; }; };

export function groupingVariantSolution({ a, b }) {
  validateGroupingTarget(a, b);
  return Object.freeze({ groups: Object.freeze(Array.from({ length: a }, () => b)), total: a * b, orientation: `${a} grupos de ${b}` });
}

export function createGroupingActivity({ a = 3, b = 2, variant = 'construir', seed = 'grouping' } = {}) {
  ({ a, b } = validateGroupingTarget(a, b));
  if (!GROUPING_VARIANTS.includes(variant)) throw new RangeError('Variante de agrupación inválida.');
  if (variant === 'redistribuir' && (a < 2 || b >= GROUPING_LIMITS.maxItems)) throw new RangeError('Redistribución requiere al menos dos grupos y una unidad disponible.');
  const rng = seeded(`${variant}:${a}:${b}:${seed}`);
  let initialGroups;
  if (variant === 'construir') initialGroups = Array(a).fill(0);
  else if (variant === 'completar') {
    // Keep at least one position empty, including the smallest 1x1 target.
    initialGroups = Array.from({ length: a }, (_, index) => index === 0 ? Math.max(0, b - 1) : b);
  }
  else if (variant === 'redistribuir') {
    initialGroups = Array(a).fill(b);
    const offset = 1 + Math.floor(rng() * Math.max(1, Math.min(b, GROUPING_LIMITS.maxItems - b)));
    initialGroups[0] = b - offset; initialGroups[1] = b + offset;
  }
  const solution = groupingVariantSolution({ a, b });
  if (isExactGrouping({ a, b, groups: initialGroups })) throw new RangeError('La actividad no puede comenzar resuelta.');
  return Object.freeze({
    variant, mechanics: GROUPING_VARIANT_MECHANICS[variant], a, b, product: a * b,
    initialGroups: Object.freeze(initialGroups), groups: Object.freeze(solution.groups.slice()),
    initialPositions: Object.freeze(initialGroups.map((value) => value < b ? value : b)),
    solution
  });
}

export function isGroupingActivityResolved(activity) {
  if (!activity || !GROUPING_VARIANTS.includes(activity.variant)) return false;
  return isExactGrouping({ a: activity.a, b: activity.b, groups: activity.initialGroups || activity.groups });
}

export function validateGroupingActivityPayload(payload) {
  if (!payload || !Number.isInteger(payload.a) || !Number.isInteger(payload.b)) return false;
  try { validateGroupingTarget(payload.a, payload.b); } catch { return false; }
  if (!GROUPING_VARIANTS.includes(payload.variant)) return false;
  const groups = payload.initialGroups || payload.groups;
  const solution = payload.solution?.groups || Array(payload.a).fill(payload.b);
  return Array.isArray(groups) && groups.length === payload.a && groups.every((value) => Number.isInteger(value) && value >= 0 && value <= 10)
    && Array.isArray(solution) && solution.length === payload.a && solution.every((value) => value === payload.b)
    && !isExactGrouping({ a: payload.a, b: payload.b, groups });
}

export function createGroupingState({ a = 3, b = 2, orientation = 'rows', initialItems = b, variant = 'construir', initialGroups = null, totalFixed = null } = {}) {
  ({ a, b } = validateGroupingTarget(a, b));
  if (!['rows', 'columns'].includes(orientation)) throw new RangeError('Orientación inválida.');
  if (!GROUPING_VARIANTS.includes(variant)) throw new RangeError('Variante de agrupación inválida.');
  const groups = Array.isArray(initialGroups) ? initialGroups.slice(0, a).map((value) => clamp(value, 0, 10)) : Array.from({ length: a }, () => clamp(initialItems, 0, 10));
  while (groups.length < a) groups.push(0);
  return { a, b, orientation, variant, selectedGroup: 0, groups, initialGroups: groups.slice(), totalFixed: totalFixed ?? (variant === 'redistribuir' ? totalOfGroups(groups) : null), accepted: false };
}

export function totalOfGroups(groups) { return groups.reduce((total, items) => total + Number(items), 0); }
const groupingStateLocked = (state) => state?.status === 'correct' || state?.accepted === true;
export function repeatedSum(groups) { return groups.join(' + ') + ` = ${totalOfGroups(groups)}`; }
export function groupingArray(state) {
  const rows = state.orientation === 'rows' ? state.a : state.b;
  const columns = state.orientation === 'rows' ? state.b : state.a;
  return { rows, columns, orientation: state.orientation };
}
export function isExactGrouping(state) {
  return state.groups.length === state.a && state.groups.every((items) => items === state.b);
}

export function isGroupingStateValid(state) {
  if (!state || !isExactGrouping(state)) return false;
  return state.variant !== 'redistribuir' || totalOfGroups(state.groups) === state.totalFixed;
}

export function moveGroupingItem(state, from, to, amount = 1) {
  if (groupingStateLocked(state)) return { ...state, groups: [...state.groups] };
  const source = clamp(integer(from, 'origen'), 0, state.groups.length - 1);
  const target = clamp(integer(to, 'destino'), 0, state.groups.length - 1);
  const count = Math.max(0, integer(amount, 'cantidad'));
  if (source === target || count === 0 || state.groups[source] < count || state.groups[target] + count > GROUPING_LIMITS.maxItems) return { ...state, groups: [...state.groups] };
  const groups = [...state.groups]; groups[source] -= count; groups[target] += count;
  return { ...state, groups, selectedGroup: target };
}
export function groupingSnapshot(state) {
  const array = groupingArray(state);
  return {
    ...state,
    groups: [...state.groups],
    total: totalOfGroups(state.groups),
    repeatedSum: repeatedSum(state.groups),
    targetExpression: `${state.a} × ${state.b}`,
    array,
    isExact: isExactGrouping(state)
  };
}

export function selectGrouping(state, index) {
  if (groupingStateLocked(state)) return { ...state, groups: [...state.groups] };
  return { ...state, selectedGroup: clamp(integer(index, 'grupo'), 0, state.groups.length - 1) };
}
export function changeGroupCount(state, delta) {
  if (groupingStateLocked(state)) return { ...state, groups: [...state.groups] };
  const count = clamp(state.groups.length + integer(delta, 'cambio'), 1, 10);
  const groups = [...state.groups];
  while (groups.length < count) groups.push(0);
  while (groups.length > count) groups.pop();
  return { ...state, groups, selectedGroup: Math.min(state.selectedGroup, count - 1) };
}
export function changeSelectedGroupItems(state, delta) {
  if (groupingStateLocked(state)) return { ...state, groups: [...state.groups] };
  const groups = [...state.groups];
  const index = clamp(state.selectedGroup, 0, groups.length - 1);
  groups[index] = clamp(groups[index] + integer(delta, 'cambio'), 0, 10);
  return { ...state, groups };
}
export function setGroupingTarget(state, a, b) {
  if (groupingStateLocked(state)) return { ...state, groups: [...state.groups] };
  ({ a, b } = validateGroupingTarget(a, b));
  return { ...state, a, b, groups: Array.from({ length: a }, (_, index) => state.groups[index] ?? 0), selectedGroup: 0 };
}
export function toggleGroupingOrientation(state) {
  if (groupingStateLocked(state)) return { ...state, groups: [...state.groups] };
  return { ...state, orientation: state.orientation === 'rows' ? 'columns' : 'rows' };
}
export function resetGrouping(state) {
  if (groupingStateLocked(state)) return { ...state, groups: [...state.groups] };
  const groups = state.variant === 'redistribuir' ? (state.initialGroups || Array(state.a).fill(0)) : Array.from({ length: state.a }, () => 0);
  return { ...state, groups: [...groups], selectedGroup: 0, orientation: 'rows', accepted: false };
}

export function renderGroupingPractice(container, state, { onAction, onDrag, idPrefix = 'grouping', fixedGroupCount = false, t } = {}) {
  if (!container) return;
  const translate = (key, parameters = {}, fallback = '') => {
    if (typeof t === 'function') {
      const resolved = t(key, parameters, fallback);
      if (resolved !== undefined && resolved !== null && resolved !== '') return resolved;
    }
    return String(fallback).replace(/\{([a-z][a-z0-9]*)\}/g, (_, name) => String(parameters[name] ?? ''));
  };
  const snapshot = groupingSnapshot(state);
  const locked = groupingStateLocked(snapshot);
  const id = (name) => `${idPrefix}-${name}`;
  const emit = (next) => { if (!locked) onAction?.(next); };
  container.innerHTML = '';

  const target = document.createElement('p');
  target.id = id('target'); target.className = 'highlight-instruction';
  const variant = variantOf(snapshot.variant);
  target.textContent = variant === 'redistribuir'
    ? translate('adventure.grouping.target.redistribute', { total: snapshot.totalFixed, groups: snapshot.a, size: snapshot.b }, 'Redistribuye {total} elementos en {groups} grupos iguales de {size}.')
    : variant === 'completar'
      ? translate('adventure.grouping.target.complete', { groups: snapshot.a, size: snapshot.b }, 'Completa {groups} grupos de {size}.')
      : translate('adventure.grouping.target.build', { groups: snapshot.a, size: snapshot.b }, 'Construye {groups} grupos de {size}.');
  container.dataset.groupingVariant = variant;
  container.appendChild(target);

  const controls = document.createElement('div');
  controls.className = 'grouping-controls'; controls.setAttribute('aria-label', translate('adventure.grouping.controls.aria', {}, 'Controles de agrupaciones'));
  const groupLabel = document.createElement('span');
  groupLabel.id = id('selected-label'); groupLabel.textContent = translate('adventure.grouping.selected', { index: snapshot.selectedGroup + 1 }, 'Grupo {index} seleccionado');
  controls.appendChild(groupLabel);
  const select = document.createElement('select');
  select.id = id('group-select'); select.disabled = locked; select.setAttribute('aria-label', translate('adventure.grouping.select.aria', {}, 'Seleccionar grupo'));
  snapshot.groups.forEach((_, index) => { const option = document.createElement('option'); option.value = index; option.textContent = translate('adventure.grouping.group.label', { index: index + 1 }, 'Grupo {index}'); option.selected = index === snapshot.selectedGroup; select.appendChild(option); });
  select.addEventListener('change', () => emit(selectGrouping(state, Number(select.value))));
  controls.appendChild(select);
  if (variant === 'construir' || variant === 'completar') {
    if (variant === 'construir') {
      const removeItemLabel = translate('adventure.grouping.item.remove', {}, 'Quitar manzana');
      const button = document.createElement('button'); button.type = 'button'; button.id = id('minus'); button.disabled = locked; button.className = 'btn btn-secondary grouping-control'; button.textContent = removeItemLabel; button.setAttribute('aria-label', removeItemLabel); button.addEventListener('click', () => emit(changeSelectedGroupItems(state, -1))); controls.appendChild(button);
    }
    const addItemLabel = translate('adventure.grouping.item.add', {}, 'Añadir manzana');
    const button = document.createElement('button'); button.type = 'button'; button.id = id('plus'); button.disabled = locked || (variant === 'completar' && snapshot.groups[snapshot.selectedGroup] >= snapshot.b); button.className = 'btn btn-secondary grouping-control'; button.textContent = addItemLabel; button.setAttribute('aria-label', addItemLabel);
    button.addEventListener('click', () => emit(changeSelectedGroupItems(state, 1))); controls.appendChild(button);
  }
  if (variant === 'redistribuir') {
    const targetSelect = document.createElement('select'); targetSelect.id = id('transfer-target'); targetSelect.disabled = locked; targetSelect.setAttribute('aria-label', translate('adventure.grouping.transfer.aria', {}, 'Grupo de destino'));
    snapshot.groups.forEach((_, index) => { const option = document.createElement('option'); option.value = index; option.textContent = translate('adventure.grouping.transfer.option', { index: index + 1 }, 'Mover al grupo {index}'); option.disabled = index === snapshot.selectedGroup; targetSelect.appendChild(option); });
    controls.appendChild(targetSelect);
    const transfer = document.createElement('button'); transfer.type = 'button'; transfer.id = id('transfer'); transfer.disabled = locked; transfer.className = 'btn btn-secondary grouping-control'; transfer.textContent = translate('adventure.grouping.transfer.action', {}, 'Trasladar manzana'); transfer.setAttribute('aria-label', translate('adventure.grouping.transfer.buttonaria', {}, 'Trasladar una manzana al grupo elegido'));
    transfer.addEventListener('click', () => emit(moveGroupingItem(state, state.selectedGroup, Number(targetSelect.value), 1))); controls.appendChild(transfer);
  }
  if (variant === 'construir') {
    const addGroup = document.createElement('button'); addGroup.type = 'button'; addGroup.id = id('add-group'); addGroup.disabled = locked || fixedGroupCount; addGroup.className = 'btn btn-secondary grouping-control'; addGroup.textContent = translate('adventure.grouping.group.add', {}, 'Añadir grupo'); addGroup.addEventListener('click', () => emit(changeGroupCount(state, 1))); controls.appendChild(addGroup);
    const removeGroup = document.createElement('button'); removeGroup.type = 'button'; removeGroup.id = id('remove-group'); removeGroup.disabled = locked || fixedGroupCount; removeGroup.className = 'btn btn-secondary grouping-control'; removeGroup.textContent = translate('adventure.grouping.group.remove', {}, 'Quitar grupo'); removeGroup.addEventListener('click', () => emit(changeGroupCount(state, -1))); controls.appendChild(removeGroup);
  }
  container.appendChild(controls);

  const orientation = document.createElement('p'); orientation.id = id('orientation'); orientation.className = 'grouping-status'; orientation.textContent = translate('adventure.grouping.orientation', { rows: snapshot.array.rows, columns: snapshot.array.columns }, 'Representación: {rows} filas de {columns} columnas.'); container.appendChild(orientation);
  const array = document.createElement('div'); array.id = id('array'); array.className = `grouping-array orientation-${snapshot.orientation}`; array.setAttribute('role', 'region'); array.setAttribute('aria-label', orientation.textContent);
  snapshot.groups.forEach((items, index) => {
    const group = document.createElement('div'); group.className = `item-group grouping-group${index === snapshot.selectedGroup ? ' selected' : ''}`; group.dataset.group = String(index); group.tabIndex = 0; group.setAttribute('role', 'button'); group.setAttribute('aria-label', translate('adventure.grouping.group.aria', { index: index + 1, count: items }, 'Grupo {index} con {count} manzanas'));
    for (let item = 0; item < items; item += 1) {
      const img = document.createElement('img'); img.src = MANZANA_ASSET; img.alt = translate('adventure.grouping.apple.alt', {}, 'Manzana roja'); img.className = 'object-img'; img.width = 40; img.height = 40; img.draggable = false; img.setAttribute('aria-label', translate('adventure.grouping.apple.aria', { item: item + 1, group: index + 1 }, 'Manzana {item} del grupo {group}')); group.appendChild(img);
    }
    group.addEventListener('click', () => emit(selectGrouping(state, index)));
    group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); emit(selectGrouping(state, index)); } });
    array.appendChild(group);
  });
  attachPointerDrag(array, {
    sourceSelector: '.object-img', targetSelector: '.grouping-group',
    onDrop: (source, target) => {
      if (variant !== 'redistribuir' || locked) return;
      onDrag?.(moveGroupingItem(state, Number(source.closest('.grouping-group')?.dataset.group), Number(target.dataset.group), 1));
    }
  });
  container.appendChild(array);
  const math = document.createElement('div'); math.id = id('math'); math.className = 'math-relation-box';
  const itemsLabel = translate('adventure.grouping.math.items', {}, 'Elementos por grupo:');
  const totalLabel = translate('adventure.grouping.math.total', {}, 'Total:');
  const sumLabel = translate('adventure.grouping.math.sum', {}, 'Suma repetida:');
  math.innerHTML = `<div><strong>${itemsLabel}</strong> <span id="${id('items')}">${snapshot.groups[snapshot.selectedGroup]}</span></div><div><strong>${totalLabel}</strong> <span id="${id('total')}">${snapshot.total}</span></div><div><strong>${sumLabel}</strong> <span id="${id('sum')}">${snapshot.repeatedSum}</span></div>`;
  container.appendChild(math);
}
