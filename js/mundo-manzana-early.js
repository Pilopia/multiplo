const STOCK = 5;
export const PLATE_LIMIT = STOCK;
const APPLE = 'assets/objects/manzana.svg';
export const BASKET = '<svg viewBox="0 0 88 60" aria-hidden="true"><path d="M18 25 Q18 5 44 5 Q70 5 70 25" stroke="#925620" stroke-width="6" fill="none"/><path d="M7 23h74L71 54a4 4 0 0 1-4 3H21a4 4 0 0 1-4-3Z" fill="#e8b673" stroke="#925620" stroke-width="4"/><path d="M15 32h58m-54 9h50m-46 9h42" stroke="#bc7834" stroke-width="2"/></svg>';
const BASKET_LAYOUTS = {
  compareTwo: [[1, 1], [2]],
  threeOfOne: [[1, 1, 1]],
  oneOfThree: [[3]],
  feedPig: [[4]],
  feedHorses: [[1, 1, 1, 1]],
  crossFive: [[5]],
  crossEach: [[1, 1, 1, 1, 1]],
  serveSix: [[6]], serveEach: [Array(6).fill(1)], crowEach: [Array(7).fill(1)],
  millEach: [Array(8).fill(1)], loadCarts: [Array(9).fill(1)], giftEach: [Array(10).fill(1)]
};
const basketNames = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
const RIVER_CATCHER = '<svg class="mm-river-catcher" viewBox="0 0 100 94" aria-hidden="true"><path d="M41 65 35 89h11l4-15 4 15h12l-7-24" fill="#374966"/><path d="M30 90h16m8 0h16" stroke="#27304e" stroke-width="6" stroke-linecap="round"/><path class="mm-catcher-shirt" d="M34 68V54a16 16 0 0 1 32 0v14Z" fill="#6c80dc"/><circle class="mm-catcher-skin" cx="50" cy="26" r="17" fill="#c77d50"/><path class="mm-catcher-hair" d="M32 28v-6a18 18 0 0 1 36-1v7l-6-8q-9 5-22 1Z" fill="#503329"/><path d="M45 27h.1m10 0h.1m-10 6q5 5 10 0" fill="none" stroke="#422b34" stroke-width="2.4" stroke-linecap="round"/><path d="M23 63Q28 50 40 51h20q13 1 17 12" fill="none" stroke="#925620" stroke-width="4"/><path d="M18 64h64l-7 19H25Z" fill="#f2c582" stroke="#925620" stroke-width="3" stroke-linejoin="round"/><path d="M24 71h52m-50 6h48m-42-11 2 15m32-15-2 15" stroke="#c9884b" stroke-width="2"/><path class="mm-catcher-skin" d="M37 51 21 63m42-12 16 12" fill="none" stroke="#c77d50" stroke-width="8" stroke-linecap="round"/></svg>';
const RIVER_WATER = '<svg viewBox="0 0 64 220" preserveAspectRatio="none" aria-hidden="true"><path d="M13-8C-14 53 6 57 13 106S-5 170 11 228h53c-19-60 1-95-2-128S40 42 61-8Z" fill="#94dcea"/><path d="M20-8C-7 53 14 63 21 108S3 171 18 228h39c-18-60 2-93-2-128S34 42 54-8Z" fill="#2fabe0"/><path d="M19 32q14-4 25 0M15 70q15-4 23 0m-8 46q11-4 26 0m-34 42q16-4 30 0m-36 38q10-4 24 0" fill="none" stroke="#d8faff" stroke-width="3" stroke-linecap="round"/></svg>';
export const appleAnimal = (layout) => ({ feedPig:'pig', feedHorses:'horse', serveSix:'waiter', serveEach:'waiter', millEach:'sack', loadCarts:'orchard-cart', giftEach:'apple-gift' })[layout] ?? null;
export const isSingleAppleLayout = (layout) => BASKET_LAYOUTS[layout]?.length === 1;
export const isRiverLayout = (layout) => ['crossFive', 'crossEach'].includes(layout);
const appleStock = (layout) => isRiverLayout(layout) ? STOCK + 2 : Math.max(STOCK, ...BASKET_LAYOUTS[layout].map(group => group.reduce((x, y) => x + y, 0)));
const animalImage = (animal) => 'assets/objects/' + animal + '.svg';
function basketPanels(layout) {
  let basket = 0;
  return BASKET_LAYOUTS[layout].map((counts, side) => ({
    counts, zones: [`pool${side}`, ...counts.map(() => basketNames[basket++])]
  }));
}
const zonesFor = (id, panels, layout) => panels[Math.floor(id / appleStock(layout))]?.zones;
export function initialBasketPositions(layout = 'compareTwo') {
  const panels = basketPanels(layout);
  return Array.from({ length: appleStock(layout) * panels.length }, (_, id) => zonesFor(id, panels, layout)[0]);
}
export function validBasketPositions(positions, layout = 'compareTwo') {
  const panels = basketPanels(layout);
  return Array.isArray(positions) && positions.length === appleStock(layout) * panels.length
    && Array.from(positions).every((zone, id) => zonesFor(id, panels, layout).includes(zone));
}
export function placeBasketApple(positions, id, zone, layout = 'compareTwo') {
  if (!validBasketPositions(positions, layout) || !Number.isInteger(id) || id < 0 || id >= positions.length
      || !zonesFor(id, basketPanels(layout), layout).includes(zone) || positions[id] === zone) return null;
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

export function renderEarlyAppleAction({ factor, layout = 'compareTwo', state, t, change, onFlightEffect }) {
  const done = state.status === 'correct';
  const isPlate = factor === 1;
  const animal = appleAnimal(layout);
  const river = isRiverLayout(layout);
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
    if (panels.some(panel => panel.counts.length > 5)) board.dataset.compactGroups = '';
    if (river) board.dataset.river = layout;
    const positions = validBasketPositions(state.mmBaskets, layout) ? state.mmBaskets : initialBasketPositions(layout);
    let selected = Number.isInteger(state.mmSelected) ? state.mmSelected : null;
    const loaded = river && Number.isInteger(state.mmLoaded) && positions[state.mmLoaded] === 'pool0' ? state.mmLoaded : null;
    const landing = river && (layout === 'crossFive' || basketNames.includes(state.mmLanding))
      ? (layout === 'crossFive' ? 'a' : state.mmLanding) : null;
    const load = (id) => {
      if (!river || done || positions[id] !== 'pool0') return;
      change({ mmLoaded: id, mmSelected: null }, '[data-mm-load]');
    };
    const move = (id, zone) => {
      if (done) return;
      const next = placeBasketApple(positions, id, zone, layout);
      if (!next) return;
      const source = river && id === loaded && !zone.startsWith('pool')
        ? board.querySelector('[data-mm-load] .mm-loaded-apple')?.getBoundingClientRect() : null;
      const launched = river && positions[id] === 'pool0' && !zone.startsWith('pool');
      if (launched && (!source || zone !== landing)) return;
      change({ mmBaskets: next, mmSelected: null, ...(launched ? {mmLoaded:null} : {}) },
        launched ? '[data-mm-load]' : `[data-mm-apple="${id}"]`);
      if (source) launchRiverApple(source, id, onFlightEffect);
    };
    for (const [side, { counts, zones }] of panels.entries()) {
      const panel = node('section', 'mm-basket-panel' + (done ? ' is-complete' : ''));
      panel.style.setProperty('--mm-baskets', counts.length);
      if (river) {
        const water = node('span', 'mm-river-water');
        water.setAttribute('aria-hidden', 'true');
        water.innerHTML = RIVER_WATER;
        panel.append(water);
      }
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
        drop.setAttribute('aria-label', pool ? t(river ? 'returnriver' : 'tray') : t(animal?.replaceAll('-', '') || (river ? 'catcher' : 'basket'), { count: basketNames.indexOf(zone) + 1 }));
        drop.disabled = done;
        if (pool) {
          drop.textContent = '↶';
          if (river) {
            const launcher = node('button', 'mm-river-launcher');
            launcher.type = 'button'; launcher.dataset.mmLoad = '';
            launcher.setAttribute('aria-label', t('loadlaunch'));
            launcher.disabled = done;
            launcher.innerHTML = '<svg viewBox="0 0 72 44" role="presentation"><path d="M7 39h54" stroke="#90532c" stroke-width="5" stroke-linecap="round"/><path d="M21 38 30 22l14 16" fill="#e8a354" stroke="#90532c" stroke-width="3" stroke-linejoin="round"/><path d="M18 30 54 11" stroke="#90532c" stroke-width="6" stroke-linecap="round"/><path d="M48 7q4 11 13 7" fill="#f5ad51" stroke="#90532c" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="5" r="4" fill="#df543b"/></svg>';
            if (loaded !== null) launcher.append(photo(APPLE, 'mm-loaded-apple'));
            launcher.append(node('span', 'mm-launch-caption', t(loaded === null ? 'draghere' : 'loaded')));
            launcher.addEventListener('click', () => { if (selected !== null) load(selected); });
            if (loaded !== null) launcher.classList.add('is-loaded');
            target.append(launcher);
            const fire = node('button', 'mm-river-fire', t('launch'));
            fire.type = 'button'; fire.dataset.mmFire = '';
            fire.disabled = done || loaded === null || landing === null;
            let launched = false;
            const launch = () => {
              if (fire.disabled || launched) return;
              launched = true;
              move(loaded, landing);
            };
            // Process touch before the view redraw can suppress a synthetic click after dragging.
            fire.addEventListener('pointerup', event => {
              if (event.pointerType === 'touch' && event.isPrimary) { event.preventDefault(); launch(); }
            });
            fire.addEventListener('click', launch);
            target.append(fire);
            if (layout === 'crossEach' && loaded !== null && landing === null) {
              const hint = node('span','mm-river-recipient-hint',t('chooseriverrecipient'));
              hint.setAttribute('role','status');
              target.append(hint);
              board.dataset.needsRecipient = '';
            }
          }
        }
        else if (animal) drop.append(photo(animalImage(animal), 'mm-animal-icon'));
        else if (river) {
          drop.innerHTML = RIVER_CATCHER;
          drop.setAttribute('aria-pressed', String(zone === landing));
        }
        else drop.innerHTML = BASKET;
        drop.addEventListener('click', () => {
          if (river && !pool) {
            change({ mmLanding: zone }, `[data-mm-zone="${zone}"] .mm-basket-control`);
          } else if (selected !== null) move(selected, zone);
          else if (river && pool && loaded !== null) change({ mmLoaded: null }, '[data-mm-load]');
        });
        target.append(drop);
        const tokens = node('div', 'mm-apple-tokens');
        positions.forEach((location, id) => {
          if (location !== zone || id === loaded) return;
          const token = node('button', 'mm-apple-token');
          token.type = 'button';
          token.dataset.mmApple = String(id);
          token.setAttribute('aria-label', t('apple', { count: id % appleStock(layout) + 1 }));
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
            const hit = document.elementFromPoint(event.clientX, event.clientY);
            if (river && hit?.closest('[data-mm-load]')) { load(id); return; }
            const targetZone = hit?.closest('[data-mm-zone]')?.dataset.mmZone;
            if (targetZone && (!river || targetZone === 'pool0')) move(id, targetZone);
          };
          token.addEventListener('pointerdown', (event) => {
            if (done || !event.isPrimary || event.button !== 0 || active) return;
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
  if (state.status === 'error') feedback.append(node('p', 'feedback-retry', t(isPlate ? 'retryone' : layout === 'compareTwo' ? 'retrytwo' : river ? 'retry' + layout.toLowerCase() : 'retrybaskets')));
  scene.append(feedback);
  return scene;
}

export function drawAppleGroups(groupCount, applesPerGroup, { baskets = false, animal = null, river = false } = {}) {
  const groups = node('div', 'mm-choice-groups');
  if (groupCount > 5) groups.dataset.compactGroups = '';
  if (animal) groups.dataset.animal = animal;
  if (river) groups.dataset.riverGroups = '';
  for (let i = 0; i < groupCount; i += 1) {
    const group = node('div', 'tabla1-practice-plate' + (baskets ? ' mm-choice-basket' : ''));
    if (river) group.innerHTML = RIVER_CATCHER;
    else if (animal) {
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
    feedHorses: [[4, 1, 'explainhorses', 'horse']],
    crossFive: [[1, 5, 'explaincrossfive', 'river']],
    crossEach: [[5,1,'explaincrosseach','river']],
    serveSix: [[1,6,'explainservesix','waiter']],
    serveEach: [[6,1,'explainserveeach','waiter'],[6,1,'explainboth6','waiter','waiter']],
    crowEach: [[7,1,'explaincroweach'],[7,1,'explainboth7',null,'basket']],
    millEach: [[8,1,'explainmilleach','sack'],[8,1,'explainboth8','sack','sack']],
    loadCarts: [[9,1,'explainloadcarts','orchard-cart'],[9,1,'explainboth9','orchard-cart','orchard-cart']],
    giftEach: [[10,1,'explaingifteach','apple-gift'],[10,1,'explainboth10','apple-gift','apple-gift']]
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

export function renderAppleExplanation([a, b, key, animal, comparison], t) {
  const scene = node('div', 'mm-lesson mm-explain');
  scene.dataset.expression = `${a}x${b}`;
  const groups = drawAppleGroups(a, b, { baskets: animal !== 'river', animal: animal === 'river' ? null : animal, river: animal === 'river' });
  groups.setAttribute('aria-hidden', 'true');
  scene.dataset.lessonAudio = 'mm_' + key;
  if (key.startsWith('explainquest')) {
    groups.dataset.questLesson = String(b);
    if (b === 10) groups.querySelector('.mm-animal-icon')?.replaceWith(node('span', 'mm-gift-box-open'));
  }
  if (comparison) {
    const pair = node('div', 'mm-equality-pair');
    for (const [count, size, icon] of [[b,a,comparison === 'basket' ? null : comparison],[a,b,animal]]) {
      const column = node('div', 'mm-equality-side');
      column.append(drawAppleGroups(count, size, { baskets:!icon, animal:icon }),
        node('p', 'adventure-operation', `${count} × ${size}`));
      pair.append(column);
    }
    scene.append(lessonHeader(t(key)), pair, node('p', 'mm-equality-equation', `${b} × ${a} = ${a} × ${b}`));
  } else {
    for (const target of a > 1 ? groups.children : groups.querySelectorAll('.tabla1-practice-apple')) target.dataset.mmCountTarget = '';
    scene.append(lessonHeader(t(key)), groups, node('p', 'adventure-operation', `${a} × ${b} = ${a * b}`));
  }
  return scene;
}

export function appleSeries(factor, direction) {
  if (!Number.isInteger(factor) || factor < 2 || factor > 10) return null;
  const extended = factor >= 5 && ['up', 'down'].includes(direction);
  const step = extended ? factor : factor - 1;
  const hole = factor === 2 ? 1 : factor === 3 ? 2 : 1 + factor % 2;
  const first = !extended ? step : direction === 'down' ? 100 : 4 * step;
  const increment = extended && direction === 'down' ? -step : step;
  const values = Array.from({ length: extended ? 5 : 4 }, (_, index) => first + index * increment);
  return { hole, values, answer: values[hole], celebration: (factor - 2) % 5 };
}

export function renderAppleSeries({ factor, direction, state, t, change }) {
  const { hole, values, celebration } = appleSeries(factor, direction);
  const won = state.status === 'correct';
  const scene = node('div', 'mm-lesson mm-series');
  scene.dataset.afterFactor = String(factor);
  if (direction) scene.dataset.direction = direction;
  scene.append(lessonHeader(t(won ? 'advanced' : 'seriesprompt'), won));
  const series = node('div', 'mm-series-line');
  series.setAttribute('role', 'group');
  series.setAttribute('aria-label', values.map((value, i) => i === hole ? (state.input || t('missing')) : value).join(', '));
  for (const [i, value] of values.entries()) {
    const cell = node('span', i === hole ? 'mm-series-gap' : '', i === hole ? '' : String(value));
    cell.setAttribute('aria-hidden', 'true');
    if (i === hole) {
      const digits = String(values[hole]).length;
      cell.dataset.digits = String(digits);
      for (let index = 0; index < digits; index += 1) {
        cell.append(node('i', 'mm-series-digit-slot', state.input[index] || ''));
      }
    }
    series.append(cell);
  }
  scene.append(series);
  if (won) {
    scene.dataset.celebration = String(celebration);
    const progress = node('p', 'mm-series-progress', t(factor === 10 ? 'seriesfinaldone' : 'seriesnext', { factor: factor + 1 }));
    progress.setAttribute('role', 'status');
    scene.append(progress);
  }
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

function launchRiverApple(source, id, onEffect) {
  const land = () => onEffect?.('manzana_caida');
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { land(); return; }
  const token = document.querySelector(`.mm-basket-board[data-river] [data-mm-apple="${id}"]`);
  const to = token?.getBoundingClientRect();
  if (!to || !token.animate) { land(); return; }
  onEffect?.('manzana_vuelo');
  const flying = photo(APPLE, 'mm-river-flight');
  const x = source.x + source.width / 2, y = source.y + source.height / 2;
  flying.style.left = x + 'px';
  flying.style.top = y + 'px';
  document.body.append(flying);
  const dx = to.x + to.width / 2 - x, dy = to.y + to.height / 2 - y;
  const flight = flying.animate([
    { transform: 'translate(-50%, -50%) rotate(0deg)' },
    { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2 - 65}px)) rotate(125deg)`, offset: .48 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(285deg)` }
  ], { duration: 480, easing: 'ease-in-out' });
  token.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 470 });
  flight.finished.then(land, () => {}).finally(() => {
    flying.remove();
    token.closest('.mm-basket-target')?.querySelector('.mm-river-catcher')?.animate(
      [{ translate:'0 0' }, { translate:'0 -3px' }, { translate:'0 0' }], { duration:180 }
    );
  });
}

function appleFactsThrough(factor) {
  return ['1x1', ...Array.from({ length: factor - 1 }, (_, i) => [
    `1x${i + 2}`, `${i + 2}x1`
  ]).flat()];
}

export function appleReviewFacts(factor, seed = '') {
  if (!Number.isInteger(factor) || factor < 2 || factor > 10) return [];
  if (factor === 10) return Array.from({ length: 10 }, (_, index) => `1x${index + 1}`);
  if (factor < 5) return appleFactsThrough(factor);
  const start = [...String(seed)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 0);
  let previous = [];
  for (let level = 5; level <= factor; level += 1) {
    const newFact = level % 2 ? `1x${level}` : `${level}x1`;
    const available = appleFactsThrough(level).filter(fact => fact !== newFact && !previous.includes(fact));
    const offset = (start + level) % available.length;
    const rotated = available.slice(offset).concat(available.slice(0, offset));
    previous = [newFact, ...rotated.slice(0, 4)];
  }
  return previous;
}

export function appleReviewFactsForRecovery(factor, savedOrder) {
  // The previous format had all nine facts after round five. Do not discard a
  // student's in-flight review when a newer build chooses only five.
  if (factor === 5 && savedOrder?.length === 9) return appleFactsThrough(5);
  return appleReviewFacts(factor);
}

export function appleReviewQuestion(review) {
  const fact = review?.order?.[review.index];
  if (!fact) return null;
  const [a, b] = fact.split('x').map(Number);
  return { a, b, product: a * b, expression: `${a} × ${b}` };
}
