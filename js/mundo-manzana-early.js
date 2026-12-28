const STOCK = 5;
export const PLATE_LIMIT = STOCK;
const APPLE = 'assets/objects/manzana.svg';
export const BASKET = '<svg viewBox="0 0 88 60" aria-hidden="true"><path d="M18 25 Q18 5 44 5 Q70 5 70 25" stroke="#925620" stroke-width="6" fill="none"/><path d="M7 23h74L71 54a4 4 0 0 1-4 3H21a4 4 0 0 1-4-3Z" fill="#e8b673" stroke="#925620" stroke-width="4"/><path d="M15 32h58m-54 9h50m-46 9h42" stroke="#bc7834" stroke-width="2"/></svg>';
const BASKET_LAYOUTS = {
  compareTwo: [[1, 1], [2]],
  threeOfOne: [[1, 1, 1]],
  oneOfThree: [[3]],
  feedPig: [[4]],
  feedHorses: [[1, 1, 1, 1]]
};
const basketNames = ['a', 'b', 'c', 'd'];
export const appleAnimal = (layout) => ({ feedPig: 'pig', feedHorses: 'horse' })[layout] ?? null;
export const isSingleAppleLayout = (layout) => BASKET_LAYOUTS[layout]?.length === 1;
const animalImage = (animal) => 'assets/objects/' + animal + '.svg';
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
  const animal = appleAnimal(layout);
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
    if (animal) board.dataset.animal = animal;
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
        drop.setAttribute('aria-label', pool ? t('tray') : t(animal || 'basket', { count: basketNames.indexOf(zone) + 1 }));
        drop.disabled = done;
        if (pool) drop.textContent = '↶';
        else if (animal) drop.append(photo(animalImage(animal), 'mm-animal-icon'));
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

export function drawAppleGroups(groupCount, applesPerGroup, { baskets = false, animal = null } = {}) {
  const groups = node('div', 'mm-choice-groups');
  if (animal) groups.dataset.animal = animal;
  for (let i = 0; i < groupCount; i += 1) {
    const group = node('div', 'tabla1-practice-plate' + (baskets ? ' mm-choice-basket' : ''));
    if (animal) {
      group.classList.add('mm-animal-group');
      group.append(photo(animalImage(animal), 'mm-animal-icon'));
    } else if (baskets) group.innerHTML = BASKET;
    else group.append(photo('assets/objects/plato.svg', 'tabla1-practice-plate-svg'));
    const apples = node('div', 'tabla1-practice-apples');
    apples.dataset.count = String(applesPerGroup);
    for (let j = 0; j < applesPerGroup; j += 1) apples.append(photo(APPLE, 'tabla1-practice-apple'));
    group.append(apples);
    groups.append(group);
  }
  return groups;
}

export function appleExplanation(layout, index = 0) {
  return ({
    compareTwo: [[2, 1, 'explaintwoone'], [1, 2, 'explainonetwo']],
    threeOfOne: [[3, 1, 'explainthreeone']],
    oneOfThree: [[1, 3, 'explainonethree']],
    feedPig: [[1, 4, 'explainpig', 'pig']],
    feedHorses: [[4, 1, 'explainhorses', 'horse']]
  })[layout]?.[index] ?? null;
}

function lessonHeader(text, celebrating = false) {
  const line = node('div', 'tabla1-practice-header');
  line.append(photo(celebrating ? 'assets/mascot/celebrando.svg' : 'assets/mascot/normal.svg', 'tabla1-practice-star'));
  const prompt = node('p', 'adventure-prompt', text);
  prompt.id = 'mm-instruction';
  prompt.tabIndex = -1;
  line.append(prompt);
  return line;
}

export function renderAppleExplanation([a, b, key, animal], t) {
  const scene = node('div', 'mm-lesson mm-explain');
  scene.dataset.expression = `${a}x${b}`;
  const groups = drawAppleGroups(a, b, { baskets: true, animal });
  groups.setAttribute('aria-hidden', 'true');
  scene.append(lessonHeader(t(key)), groups, node('p', 'adventure-operation', `${a} × ${b} = ${a * b}`));
  return scene;
}

export function appleSeries(factor) {
  if (!Number.isInteger(factor) || factor < 2 || factor > 9) return null;
  const step = factor - 1;
  const hole = factor === 2 ? 1 : factor === 3 ? 2 : 1 + factor % 2;
  const values = Array.from({ length: 4 }, (_, index) => (index + 1) * step);
  return { hole, values, answer: values[hole], celebration: (factor - 2) % 5 };
}

export function renderAppleSeries({ factor, state, t, change }) {
  const { hole, values, celebration } = appleSeries(factor);
  const won = state.status === 'correct';
  const scene = node('div', 'mm-lesson mm-series');
  scene.dataset.afterFactor = String(factor);
  scene.append(lessonHeader(t(won ? 'advanced' : 'seriesprompt'), won));
  const series = node('div', 'mm-series-line');
  series.setAttribute('role', 'group');
  series.setAttribute('aria-label', values.map((value, i) => i === hole ? (state.input || t('missing')) : value).join(', '));
  for (const [i, value] of values.entries()) {
    const cell = node('span', i === hole ? 'mm-series-gap' : '', i === hole ? (state.input || '□') : String(value));
    cell.setAttribute('aria-hidden', 'true');
    series.append(cell);
  }
  scene.append(series);
  if (won) scene.dataset.celebration = String(celebration);
  else {
    const pad = node('div', 'mm-series-pad');
    pad.setAttribute('role', 'group');
    pad.setAttribute('aria-label', t('keypad'));
    for (const digit of [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, '⌫']) {
      const button = node('button', 'btn-option', String(digit));
      button.type = 'button';
      button.dataset.mmDigit = String(digit);
      if (digit === '⌫') button.setAttribute('aria-label', t('backspace'));
      button.addEventListener('click', () => change(digit));
      pad.append(button);
    }
    scene.append(pad);
    if (state.status === 'error') {
      const retry = node('p', 'feedback-retry', t('seriesretry'));
      retry.setAttribute('role', 'status');
      scene.append(retry);
    }
  }
  return scene;
}

export function freshAppleChoices(product, previous = [], random = Math.random) {
  const prior = Array.isArray(previous) ? previous : [];
  const range = Math.max(12, Math.min(100, product * 2 + 8));
  const all = Array.from({ length: range }, (_, i) => i + 1).filter((n) => n !== product);
  const near = all.filter((n) => Math.abs(n - product) <= 4);
  const nearFresh = near.filter((n) => !prior.includes(n));
  const first = shuffleAppleChoices(nearFresh.length ? nearFresh : near, random)[0];
  const secondPool = random() < 0.2 ? Array.from({ length: 100 }, (_, i) => i + 1) : all;
  const alternatives = secondPool.filter((n) => n !== product && n !== first && !prior.includes(n));
  const second = shuffleAppleChoices(alternatives, random)[0];
  const ordered = shuffleAppleChoices([product, first, second], random);
  const oldIndex = prior.indexOf(product);
  if (oldIndex >= 0 && ordered[oldIndex] === product) {
    const offset = 1 + Math.min(1, Math.floor(random() * 2));
    const other = (oldIndex + offset) % 3;
    [ordered[oldIndex], ordered[other]] = [ordered[other], ordered[oldIndex]];
  }
  return ordered;
}
