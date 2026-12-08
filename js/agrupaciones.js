/** Práctica efímera de agrupaciones. No conoce progreso, rondas ni persistencia. */
import { MANZANA_ASSET } from './aprende.js';

export const GROUPING_LIMITS = Object.freeze({ minFactor: 1, maxFactor: 10, minGroups: 1, maxGroups: 10, minItems: 0, maxItems: 10 });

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

export function createGroupingState({ a = 3, b = 2, orientation = 'rows', initialItems = b } = {}) {
  ({ a, b } = validateGroupingTarget(a, b));
  if (!['rows', 'columns'].includes(orientation)) throw new RangeError('Orientación inválida.');
  const groups = Array.from({ length: a }, () => clamp(initialItems, 0, 10));
  return { a, b, orientation, selectedGroup: 0, groups };
}

export function totalOfGroups(groups) { return groups.reduce((total, items) => total + Number(items), 0); }
export function repeatedSum(groups) { return groups.join(' + ') + ` = ${totalOfGroups(groups)}`; }
export function groupingArray(state) {
  const rows = state.orientation === 'rows' ? state.a : state.b;
  const columns = state.orientation === 'rows' ? state.b : state.a;
  return { rows, columns, orientation: state.orientation };
}
export function isExactGrouping(state) {
  return state.groups.length === state.a && state.groups.every((items) => items === state.b);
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
  return { ...state, selectedGroup: clamp(integer(index, 'grupo'), 0, state.groups.length - 1) };
}
export function changeGroupCount(state, delta) {
  const count = clamp(state.groups.length + integer(delta, 'cambio'), 1, 10);
  const groups = [...state.groups];
  while (groups.length < count) groups.push(0);
  while (groups.length > count) groups.pop();
  return { ...state, groups, selectedGroup: Math.min(state.selectedGroup, count - 1) };
}
export function changeSelectedGroupItems(state, delta) {
  const groups = [...state.groups];
  const index = clamp(state.selectedGroup, 0, groups.length - 1);
  groups[index] = clamp(groups[index] + integer(delta, 'cambio'), 0, 10);
  return { ...state, groups };
}
export function setGroupingTarget(state, a, b) {
  ({ a, b } = validateGroupingTarget(a, b));
  return { ...state, a, b, groups: Array.from({ length: a }, (_, index) => state.groups[index] ?? 0), selectedGroup: 0 };
}
export function toggleGroupingOrientation(state) {
  return { ...state, orientation: state.orientation === 'rows' ? 'columns' : 'rows' };
}
export function resetGrouping(state) {
  return { ...state, groups: Array.from({ length: state.a }, () => 0), selectedGroup: 0, orientation: 'rows' };
}

export function renderGroupingPractice(container, state, { onAction } = {}) {
  if (!container) return;
  const snapshot = groupingSnapshot(state);
  const emit = (next) => onAction?.(next);
  container.innerHTML = '';

  const target = document.createElement('p');
  target.id = 'grouping-target'; target.className = 'highlight-instruction';
  target.textContent = `Construye ${snapshot.a} grupos de ${snapshot.b}.`;
  container.appendChild(target);

  const controls = document.createElement('div');
  controls.className = 'grouping-controls'; controls.setAttribute('aria-label', 'Controles de agrupaciones');
  const groupLabel = document.createElement('span');
  groupLabel.id = 'grouping-selected-label'; groupLabel.textContent = `Grupo ${snapshot.selectedGroup + 1} seleccionado`;
  controls.appendChild(groupLabel);
  const select = document.createElement('select');
  select.id = 'grouping-group-select'; select.setAttribute('aria-label', 'Seleccionar grupo');
  snapshot.groups.forEach((_, index) => { const option = document.createElement('option'); option.value = index; option.textContent = `Grupo ${index + 1}`; option.selected = index === snapshot.selectedGroup; select.appendChild(option); });
  select.addEventListener('change', () => emit(selectGrouping(state, Number(select.value))));
  controls.appendChild(select);
  for (const [label, delta, id] of [['Quitar manzana', -1, 'grouping-minus'], ['Añadir manzana', 1, 'grouping-plus']]) {
    const button = document.createElement('button'); button.type = 'button'; button.id = id; button.className = 'btn btn-secondary grouping-control'; button.textContent = label; button.setAttribute('aria-label', label); button.addEventListener('click', () => emit(changeSelectedGroupItems(state, delta))); controls.appendChild(button);
  }
  const addGroup = document.createElement('button'); addGroup.type = 'button'; addGroup.id = 'grouping-add-group'; addGroup.className = 'btn btn-secondary grouping-control'; addGroup.textContent = 'Añadir grupo'; addGroup.addEventListener('click', () => emit(changeGroupCount(state, 1))); controls.appendChild(addGroup);
  const removeGroup = document.createElement('button'); removeGroup.type = 'button'; removeGroup.id = 'grouping-remove-group'; removeGroup.className = 'btn btn-secondary grouping-control'; removeGroup.textContent = 'Quitar grupo'; removeGroup.addEventListener('click', () => emit(changeGroupCount(state, -1))); controls.appendChild(removeGroup);
  container.appendChild(controls);

  const orientation = document.createElement('p'); orientation.id = 'grouping-orientation'; orientation.className = 'grouping-status'; orientation.textContent = snapshot.orientation === 'rows' ? `Representación: ${snapshot.array.rows} filas de ${snapshot.array.columns} columnas.` : `Representación: ${snapshot.array.rows} columnas de ${snapshot.array.columns} filas.`; container.appendChild(orientation);
  const array = document.createElement('div'); array.id = 'grouping-array'; array.className = `grouping-array orientation-${snapshot.orientation}`; array.setAttribute('role', 'region'); array.setAttribute('aria-label', orientation.textContent);
  snapshot.groups.forEach((items, index) => { const group = document.createElement('div'); group.className = `item-group grouping-group${index === snapshot.selectedGroup ? ' selected' : ''}`; group.dataset.group = String(index); group.tabIndex = 0; group.setAttribute('role', 'button'); group.setAttribute('aria-label', `Grupo ${index + 1} con ${items} manzanas`); for (let item = 0; item < items; item += 1) { const img = document.createElement('img'); img.src = MANZANA_ASSET; img.alt = 'Manzana roja'; img.className = 'object-img'; img.width = 40; img.height = 40; group.appendChild(img); } group.addEventListener('click', () => emit(selectGrouping(state, index))); group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); emit(selectGrouping(state, index)); } }); array.appendChild(group); }); container.appendChild(array);
  const math = document.createElement('div'); math.id = 'grouping-math'; math.className = 'math-relation-box'; math.innerHTML = `<div><strong>Elementos por grupo:</strong> <span id="grouping-items">${snapshot.groups[snapshot.selectedGroup]}</span></div><div><strong>Total:</strong> <span id="grouping-total">${snapshot.total}</span></div><div><strong>Suma repetida:</strong> <span id="grouping-sum">${snapshot.repeatedSum}</span></div>`; container.appendChild(math);
}
