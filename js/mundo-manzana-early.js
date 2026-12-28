const STOCK = 5;
export const PLATE_LIMIT = STOCK;
const APPLE = 'assets/objects/manzana.svg';
export const BASKET = '<svg viewBox="0 0 88 60" aria-hidden="true"><path d="M18 25 Q18 5 44 5 Q70 5 70 25" stroke="#925620" stroke-width="6" fill="none"/><path d="M7 23h74L71 54a4 4 0 0 1-4 3H21a4 4 0 0 1-4-3Z" fill="#e8b673" stroke="#925620" stroke-width="4"/><path d="M15 32h58m-54 9h50m-46 9h42" stroke="#bc7834" stroke-width="2"/></svg>';
const BASKET_LAYOUTS = {
  compareTwo: [[1, 1], [2]],
  threeOfOne: [[1, 1, 1]],
  oneOfThree: [[3]]
};
const basketNames = ['a', 'b', 'c'];
function basketPanels(layout) {
  let basket = 0;
  return BASKET_LAYOUTS[layout].map((counts, side) => ({
    counts, zones: [`pool${side}`, ...counts.map(() => basketNames[basket++])]
  }));
}
const zonesFor = (id, panels) => panels[Math.floor(id / STOCK)]?.zones;
export function initialBasketPositions(layout = 'compareTwo') {
  const panels = basketPanels(layout);
  return Array.from({ length: STOCK * panels.length }, (_, id) => zonesFor(id, panels)[0]);
}
export function validBasketPositions(positions, layout = 'compareTwo') {
  const panels = basketPanels(layout);
  return Array.isArray(positions) && positions.length === STOCK * panels.length
    && Array.from(positions).every((zone, id) => zonesFor(id, panels).includes(zone));
}
export function placeBasketApple(positions, id, zone, layout = 'compareTwo') {
  if (!validBasketPositions(positions, layout) || !Number.isInteger(id) || id < 0 || id >= positions.length
      || !zonesFor(id, basketPanels(layout)).includes(zone) || positions[id] === zone) return null;
  return positions.map((previous, index) => index === id ? zone : previous);
}
export function solvedBasketComparison(positions, layout = 'compareTwo') {
  return validBasketPositions(positions, layout) && basketPanels(layout).every(({ counts, zones }) =>
    counts.every((count, i) => positions.filter((value) => value === zones[i + 1]).length === count));
}
export function shuffleAppleChoices(values, random = Math.random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function validAppleChoiceOrder(order, values) {
  return Array.isArray(order) && order.length === values.length
    && new Set(order).size === values.length && values.every((value) => order.includes(value));
}

function node(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
function photo(src, cls = '') {
  const el = node('img', cls); el.src = src; el.alt = ''; el.draggable = false; return el;
}

export function renderEarlyAppleAction({ factor, layout = 'compareTwo', state, t, change }) {
  const done = state.status === 'correct';
  const isPlate = factor === 1;
  const scene = node('div', 'tabla1-action-scene mm-action');
  scene.dataset.factor = String(factor);
  if (isPlate) scene.dataset.placed = String(state.placed);
  const head = node('div', 'tabla1-practice-header');
  head.append(photo(done ? 'assets/mascot/celebrando.svg' : 'assets/mascot/normal.svg', 'tabla1-practice-star'));
  const prompt = node('p', 'adventure-prompt', t(isPlate ? 'one' : layout === 'compareTwo' ? 'two' : layout.toLowerCase()));
  prompt.id = 'mm-instruction';
  prompt.tabIndex = -1;
  head.append(prompt);
  scene.append(head);
  if (isPlate) {
    const plate = node('div', 'tabla1-action-plate mm-plate' + (done ? ' is-complete' : ''));
    plate.setAttribute('role', 'img');
    plate.setAttribute('aria-label', t('plate', { count: state.placed }));
    const apples = node('div', 'tabla1-practice-apples');
    for (let i = 0; i < state.placed; i += 1) apples.append(photo(APPLE, 'tabla1-practice-apple'));
    plate.append(photo('assets/objects/plato.svg', 'tabla1-practice-plate-svg'), apples);
    scene.append(plate);
    if (!done) {
      const controls = node('div', 'tabla1-action-controls');
      for (const [amount, key, symbol] of [[1, 'add', '+'], [-1, 'remove', '−']]) {
        const button = node('button', 'btn btn-secondary mm-step');
        button.type = 'button';
        button.dataset[amount === 1 ? 'actionAdd' : 'actionRemove'] = '1';
        button.setAttribute('aria-label', t(key));
        button.disabled = amount === 1 ? state.placed >= PLATE_LIMIT : state.placed === 0;
        button.append(photo(APPLE, 'tabla1-action-add-icon'), node('span', '', symbol));
        button.addEventListener('click', () => change({ placed: state.placed + amount }, button.dataset.actionAdd ? '[data-action-add]' : '[data-action-remove]'));
        controls.append(button);
      }
      scene.append(controls);
    }
  } else {
    const panels = basketPanels(layout);
    const board = node('div', 'mm-basket-board' + (panels.length === 1 ? ' mm-single-board' : ''));
    scene.dataset.basketLayout = layout;
    const positions = validBasketPositions(state.mmBaskets, layout) ? state.mmBaskets : initialBasketPositions(layout);
    let selected = Number.isInteger(state.mmSelected) ? state.mmSelected : null;
    const move = (id, zone) => {
      if (done) return;
      const next = placeBasketApple(positions, id, zone, layout);
      if (next) change({ mmBaskets: next, mmSelected: null }, `[data-mm-apple="${id}"]`);
    };
    for (const [side, { counts, zones }] of panels.entries()) {
      const panel = node('section', 'mm-basket-panel' + (done ? ' is-complete' : ''));
      panel.style.setProperty('--mm-baskets', counts.length);
      if (panels.length > 1) {
        panel.setAttribute('aria-label', t(side === 0 ? 'left' : 'right'));
        panel.append(node('h3', 'mm-basket-heading', t(side === 0 ? 'left' : 'right')));
      }
      for (const zone of zones) {
        const pool = zone.startsWith('pool');
        const target = node('div', pool ? 'mm-apple-pool' : 'mm-basket-target');
        target.dataset.mmZone = zone;
        const drop = node('button', pool ? 'mm-pool-control' : 'mm-basket-control');
        drop.type = 'button';
        drop.setAttribute('aria-label', pool ? t('tray') : t('basket', { count: basketNames.indexOf(zone) + 1 }));
        drop.disabled = done;
        if (pool) drop.textContent = '↶';
        else drop.innerHTML = BASKET;
        drop.addEventListener('click', () => { if (selected !== null) move(selected, zone); });
        target.append(drop);
        const tokens = node('div', 'mm-apple-tokens');
        positions.forEach((location, id) => {
          if (location !== zone) return;
          const token = node('button', 'mm-apple-token');
          token.type = 'button';
          token.dataset.mmApple = String(id);
          token.setAttribute('aria-label', t('apple', { count: id % STOCK + 1 }));
          token.setAttribute('aria-pressed', String(id === selected));
          token.disabled = done;
          token.append(photo(APPLE));
          let active = null;
          const select = () => {
            if (done) return;
            selected = selected === id ? null : id;
            change({ mmSelected: selected }, '[data-mm-apple="' + id + '"]', false);
          };
          const track = (event) => {
            if (active?.id !== event.pointerId) return;
            if (!active.ghost && Math.hypot(event.clientX - active.x, event.clientY - active.y) > 6) {
              active.ghost = photo(APPLE, 'mm-drag-ghost');
              document.body.append(active.ghost);
            }
            if (active.ghost) {
              active.ghost.style.left = `${event.clientX}px`;
              active.ghost.style.top = `${event.clientY}px`;
            }
          };
          const finish = (event, cancelled) => {
            if (active?.id !== event.pointerId) return;
            const dragged = Boolean(active.ghost);
            active.ghost?.remove();
            active = null;
            if (cancelled) return;
            if (!dragged) { select(); return; }
            const targetZone = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-mm-zone]')?.dataset.mmZone;
            if (targetZone) move(id, targetZone);
          };
          token.addEventListener('pointerdown', (event) => {
            if (done || event.button !== 0) return;
            active = { id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null };
            token.setPointerCapture?.(event.pointerId);
          });
          token.addEventListener('pointermove', track);
          token.addEventListener('pointerup', (event) => finish(event, false));
          token.addEventListener('pointercancel', (event) => finish(event, true));
          token.addEventListener('lostpointercapture', (event) => finish(event, true));
          token.addEventListener('click', (event) => { if (event.detail === 0) select(); });
          tokens.append(token);
        });
        target.append(tokens);
        panel.append(target);
      }
      if (done) panel.append(node('p', 'mm-equation', `${counts.length} × ${counts[0]} = ${counts.length * counts[0]}`));
      board.append(panel);
    }
    scene.append(board);
  }
  const feedback = node('div', 'mm-action-feedback');
  feedback.setAttribute('role', 'status');
  if (done && isPlate) feedback.append(node('p', '', t('groupone')), node('p', 'mm-equation', '1 × 1 = 1'));
  if (state.status === 'error') feedback.append(node('p', 'feedback-retry', t(isPlate ? 'retryone' : layout === 'compareTwo' ? 'retrytwo' : 'retrybaskets')));
  scene.append(feedback);
  return scene;
}
