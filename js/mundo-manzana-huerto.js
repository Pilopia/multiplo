const PACKS = [2, 4, 5, 5, 6, 3];
const ICONS = { 7: '🐦‍⬛', 9: '🛒', 10: '🎁' };
const LIMIT = { 6: 10, 7: 11, 8: 12, 9: 13, 10: PACKS.length };
const CROW_POSSIBLE_FRUIT = [0, 2, 3, 4, 5, 7, 8, 9, 10];
function crowFruitIds(state) {
  // Retain already collected fruit in resumed legacy games.
  return new Set([...new Set([...state.picks, ...CROW_POSSIBLE_FRUIT])].slice(0, Math.max(7, state.picks.length)));
}
const cartTotal = (state) => state.cartTotal === 13 ? 13 : 10;
const APPLE_ICON = 'assets/objects/manzana.svg';
const TREE_FRUIT = [[.27,.25],[.47,.17],[.65,.26],[.34,.39],[.54,.36],[.72,.43],[.22,.43],[.41,.54],[.58,.54],[.77,.32]];
const TREE = '<svg viewBox="0 0 240 140" aria-hidden="true"><ellipse cx="120" cy="128" rx="59" ry="8" fill="#89ba5c"/><path d="M110 123q5-30 1-67h24q-6 37-1 67l9 5h-43Z" fill="#a36939" stroke="#744321" stroke-width="3"/><path d="m120 80-25-16m30 16 20-20" fill="none" stroke="#744321" stroke-width="7" stroke-linecap="round"/><path d="M53 80Q27 69 37 48q4-15 23-17 8-21 31-20 13-16 39-10 16-4 34 9 21-1 29 17 23 2 27 23 7 24-21 34-18 18-42 12-21 13-47 3-25 8-46-13Z" fill="#73bb4f" stroke="#3e8636" stroke-width="4"/><path d="M53 51q12-12 38-13m27-20q19-5 41 8m17 30q12-6 25-1" fill="none" stroke="#a4d76d" stroke-width="6" stroke-linecap="round"/></svg>';
const TREE_BASKET = '<svg viewBox="0 0 150 70" aria-hidden="true"><path d="M25 36Q25 5 75 5t50 31" fill="none" stroke="#925620" stroke-width="6"/><path d="M11 29h128l-14 33a7 7 0 0 1-6 5H31a7 7 0 0 1-6-5Z" fill="#f4cd8b" stroke="#925620" stroke-width="3"/><path d="M17 39h116m-111 10h106m-101 10h96m-96-29 9 34m17-34 4 36m18-36v36m22-36-4 36m27-36-9 34" fill="none" stroke="#d49a59" stroke-width="2"/></svg>';

export function isAppleQuest(payload) {
  return Object.hasOwn(LIMIT, payload?.factor) && payload.quest === payload.factor;
}
export const initialAppleQuest = () => ({ picks: [], seen: [], routes: [], gate: false, cartTotal: 13 });
export function validAppleQuest(f, s) {
  if (!Object.hasOwn(LIMIT, f) || !s || typeof s.gate !== 'boolean') return false;
  const ids = (xs) => Array.isArray(xs) && new Set(xs).size === xs.length
    && xs.every((x) => Number.isInteger(x) && x >= 0 && x < LIMIT[f]);
  if (!ids(s.picks) || !ids(s.seen) || !Array.isArray(s.routes)
    || s.routes.length > LIMIT[f] || !s.routes.every(x => typeof x === 'boolean')) return false;
  if (f === 9 && s.picks.some(i => i >= cartTotal(s))) return false;
  if (f !== 8 && (s.gate || s.routes.length)) return false;
  if (f === 8 && s.picks.length) return false;
  if (f !== 7 && s.seen.length) return false;
  return f !== 7 || s.picks.every(i => s.seen.includes(i) && CROW_POSSIBLE_FRUIT.includes(i));
}
export function questCount(f, s) {
  if (f === 8) return s.routes.filter(Boolean).length;
  if (f === 9) return cartTotal(s) - s.picks.length;
  if (f === 10) return s.picks.reduce((count, i) => count + PACKS[i], 0);
  return s.picks.length;
}
export function solvedAppleQuest(f, s) {
  return validAppleQuest(f, s) && questCount(f, s) === f;
}
export function changeAppleQuest(f, s, action, id) {
  if (!validAppleQuest(f, s)) return s;
  if (f === 6) {
    if (action === 'undo' && s.picks.length) return { ...s, picks: s.picks.slice(0,-1) };
    if (action !== 'shake') return s;
    const fruit = TREE_FRUIT.findIndex((_, i) => !s.picks.includes(i));
    return fruit === -1 ? s : { ...s, picks: [...s.picks, fruit] };
  }
  if (f === 8) {
    if (action === 'send' && s.routes.length < LIMIT[f]) return { ...s, routes: [...s.routes, true] };
    if (action === 'undo' && s.routes.length) return { ...s, routes: s.routes.slice(0, -1) };
    return s;
  }
  if (!Number.isInteger(id) || id < 0 || id >= (f === 9 ? cartTotal(s) : LIMIT[f])) return s;
  if (f === 7) {
    if (!s.seen.includes(id)) return { ...s, seen: [...s.seen, id] };
    if (!crowFruitIds(s).has(id)) return s;
  }
  return { ...s, picks: s.picks.includes(id) ? s.picks.filter(x => x !== id) : [...s.picks, id] };
}

function el(tag, cls, label) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (label) n.textContent = label;
  return n;
}

function bindQuestButton(button, activate) {
  let press = null;
  button.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) {
      press = { id:event.pointerId, x:event.clientX, y:event.clientY };
    }
  });
  button.addEventListener('pointercancel', () => { press = null; });
  button.addEventListener('pointerup', event => {
    if (event.pointerType !== 'touch' || !press || press.id !== event.pointerId) return;
    const start = press; press = null;
    if (Math.hypot(event.clientX-start.x,event.clientY-start.y) > 12 || button.disabled
      || !button.contains(document.elementFromPoint(event.clientX,event.clientY))) return;
    event.preventDefault();
    activate();
  });
  button.addEventListener('click', event => {
    if (button.disabled || (event.detail > 0 && !press)) return;
    press = null;
    activate();
  });
}

function treeScene(s, t, change) {
  const field = el('div', 'mm-tree-field');
  const shake = el('button', 'mm-tree-shake');
  shake.dataset.mmQuestControl = 'shake';
  shake.type = 'button';
  shake.setAttribute('aria-label', t('questshaketree'));
  shake.disabled = s.picks.length === TREE_FRUIT.length;
  shake.innerHTML = TREE;
  for (const [id, [x,y]] of TREE_FRUIT.entries()) {
    if (s.picks.includes(id)) continue;
    const fruit = el('img','mm-tree-fruit');
    fruit.src = APPLE_ICON; fruit.alt = ''; fruit.draggable = false;
    fruit.dataset.mmTreeFruit = String(id);
    fruit.style.left = x * 100 + '%'; fruit.style.top = y * 100 + '%';
    shake.append(fruit);
  }
  const basket = el('div','mm-tree-basket mm-quest-holder');
  basket.setAttribute('role', 'status');
  basket.setAttribute('aria-label', t('questcount', { count:s.picks.length }));
  basket.innerHTML = TREE_BASKET;
  const collected = el('div','mm-tree-basket-fruit');
  collected.dataset.mmQuestCount = s.picks.length;
  collected.setAttribute('aria-hidden','true');
  for (const id of s.picks) {
    const apple = el('img','mm-tree-collected');
    apple.src = APPLE_ICON; apple.alt = ''; apple.draggable = false;
    apple.dataset.mmTreeCollected = id;
    collected.append(apple);
  }
  basket.append(collected);
  const undo = el('button','mm-quest-choice mm-tree-undo','↶');
  undo.type = 'button'; undo.dataset.mmQuestControl = 'undo';
  undo.setAttribute('aria-label', t('questundo'));
  undo.disabled = s.picks.length === 0;
  bindQuestButton(shake, () => {
    const next = changeAppleQuest(6,s,'shake');
    if (next === s) return;
    const id = next.picks.at(-1);
    const from = shake.querySelector('[data-mm-tree-fruit="' + id + '"]')?.getBoundingClientRect();
    change({ mmQuest:next }, '[data-mm-quest-control="' + (shake.disabled ? 'undo' : 'shake') + '"]');
    const target = document.querySelector('[data-mm-tree-collected="' + id + '"]');
    if (!from || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelector('.mm-tree-shake > svg')?.animate(
      [{ transform:'rotate(-4deg)' },{ transform:'rotate(4deg)' },{ transform:'none' }], {duration:210}
    );
    const to = target.getBoundingClientRect();
    const flying = el('img','mm-quest-flight mm-tree-flight');
    flying.src = APPLE_ICON; flying.alt = '';
    flying.style.left = from.left + 'px'; flying.style.top = from.top + 'px';
    document.body.append(flying);
    target.animate([{opacity:0},{opacity:0}],{duration:360});
    flying.animate([
      { transform:'translate(0,0)' },
      { transform:`translate(${to.left-from.left}px,${to.top-from.top}px) rotate(37deg)` },
    ],{duration:370,easing:'cubic-bezier(.3,.02,.84,.58)'}).finished.then(() => flying.remove(), () => flying.remove());
  });
  bindQuestButton(undo, () => {
    const next = changeAppleQuest(6,s,'undo');
    if (next !== s) change({ mmQuest:next }, '[data-mm-quest-control="shake"]');
  });
  field.append(shake,basket,undo);
  return field;
}

function millScene(s, t, change) {
  const field = el('div','mm-mill-field');
  const map = el('div','mm-mill-map');
  map.innerHTML = `<svg viewBox="0 0 300 145" aria-hidden="true">
    <path d="M0 66q51 17 102-4t114 0q49 19 84-10v93H0Z" fill="#d6eda6"/>
    <path d="M-12 82q53 19 101 4t92 2q60 23 130-20" fill="none" stroke="#aee5ec" stroke-width="48"/>
    <path d="M-12 82q53 19 101 4t92 2q60 23 130-20" fill="none" stroke="#459fca" stroke-width="32"/>
    <g fill="none" stroke="#d9f7fa" stroke-width="2" stroke-linecap="round">
      <path d="M8 82q9 5 21 5m19 8q11-1 20-4m26-3q9-3 21-3m40 5q10 1 17 5m51-1q13 0 25-4m20-9 14-5"/>
    </g>
    <path d="M23 27h75v44H23Z" fill="#ffe1a9" stroke="#96532e" stroke-width="3"/><path d="M12 31 60 4l50 27Z" fill="#b85c3c" stroke="#893c29" stroke-width="3"/><path d="M35 46h20v25H35zm29-1h18v14H64Z" fill="#b57842" stroke="#96532e" stroke-width="2"/>
    <g stroke="#895128"><circle cx="96" cy="64" r="21" fill="#e3ab61" stroke-width="5"/><path d="M96 43v42m-21-21h42M81 49l30 30m0-30L81 79" stroke-width="3"/><circle cx="96" cy="64" r="5" fill="#f7cf91" stroke-width="2"/></g>
    ${[0,1,2,3].map((i) => `<image class="mm-river-floating-apple" href="${APPLE_ICON}" width="17" height="17" x="-8" y="-8" style="--float-delay:${-i*2}s"/>`).join('')}
  </svg>`;
  const sack = el('div','mm-mill-sack');
  sack.setAttribute('role','status'); sack.setAttribute('aria-label',t('questcount',{count:questCount(8,s)}));
  sack.innerHTML = '<svg viewBox="0 0 116 62" aria-hidden="true"><path d="M6 10q52-14 104 0l-8 42q-44 17-88 0Z" fill="#efc28b" stroke="#975f34" stroke-width="3"/><path d="M6 11q53-10 104 0l-2 10q-48-8-100 0Z" fill="#ffdfaa" stroke="#975f34" stroke-width="3"/><path d="M21 53q39 9 73 0" stroke="#c68d5b" stroke-width="2" stroke-dasharray="4 3" fill="none"/></svg>';
  const contents = el('div','mm-mill-fruit');
  contents.dataset.mmQuestCount = questCount(8,s);
  contents.setAttribute('aria-hidden','true');
  for (let i=0;i<questCount(8,s);i++) {
    const fruit=el('img','mm-mill-collected');
    fruit.src=APPLE_ICON; fruit.alt=''; fruit.draggable=false;
    contents.append(fruit);
  }
  sack.append(contents);
  map.append(sack);
  const controls = el('div','mm-mill-controls');
  const add = (key, label, disabled) => {
    const b = el('button','mm-quest-choice',label);
    b.type='button'; b.dataset.mmQuestControl=key; b.disabled=Boolean(disabled);
    bindQuestButton(b,() => {
      const next = changeAppleQuest(8,s,key);
      if(next===s)return;
      const from = map.getBoundingClientRect();
      change({mmQuest:next}, '[data-mm-quest-control="' + key + '"]');
      if(key!=='send' || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      playMillRoute(from,true);
    });
    controls.append(b);
    return b;
  };
  add('send',t('millcapture'),s.routes.length >= LIMIT[8]);
  const undo=add('undo','↶',!s.routes.length);
  undo.setAttribute('aria-label',t('questundo'));
  field.append(map,controls);
  return field;
}

function playMillRoute(from, divert) {
  const apple = el('img','mm-quest-flight mm-mill-flight');
  apple.src=APPLE_ICON; apple.alt='';
  const startX=from.left + from.width * .04;
  const startY=from.top + from.height * .52;
  apple.style.left=startX+'px'; apple.style.top=startY+'px';
  const target = document.querySelector('.mm-mill-collected:last-child');
  const destination=divert && target ? target.getBoundingClientRect() : null;
  document.body.append(apple);
  if (destination) target.animate([{opacity:0},{opacity:0}],{duration:460});
  const dx=destination ? destination.left-startX : from.width*.88;
  const dy=destination ? destination.top-startY : 0;
  apple.animate([
    {transform:'translate(0,0)'},
    {transform:`translate(${from.width*.43}px,0)`,offset:.54},
    {transform:`translate(${dx}px,${dy}px)`},
  ],{duration:470,easing:'linear'}).finished.then(() => apple.remove(),() => apple.remove());
}

function animateCollection(from, factor, action, before, after) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || action === 'undo') return;
  const updated = document.querySelector(`[data-mm-quest="${factor}"]`);
  if (!updated) return;
  if (after <= before) return;
  const to = updated.querySelector('.mm-quest-holder').getBoundingClientRect();
  const flight = el('span', 'mm-quest-flight', '🍎');
  flight.setAttribute('aria-hidden', 'true');
  flight.style.left = from.left + from.width / 2 - 12 + 'px';
  flight.style.top = from.top + from.height / 2 - 12 + 'px';
  document.body.append(flight);
  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  flight.animate([
    { transform: 'translate(0, 0)' },
    { transform: `translate(${x * .55}px,${y * .30 - 16}px) rotate(-15deg)` },
    { transform: `translate(${x}px,${y}px) rotate(12deg)`, opacity: 0 }
  ], { duration: 430, easing: 'ease-in-out' }).finished.then(() => flight.remove(), () => flight.remove());
}

export function renderAppleQuest({ factor, state, t, change }) {
  const s = state.mmQuest;
  const scene = el('div', 'tabla1-action-scene mm-action mm-quest');
  scene.dataset.factor = factor;
  scene.dataset.mmQuest = factor;
  const header = el('div', 'tabla1-practice-header');
  const star = el('img', 'tabla1-practice-star');
  star.src = 'assets/mascot/normal.svg'; star.alt = '';
  const prompt = el('p', 'adventure-prompt', t('quest' + factor));
  prompt.id = 'mm-instruction'; prompt.tabIndex = -1;
  header.append(star, prompt);
  if (factor === 6) { scene.append(header, treeScene(s,t,change)); return scene; }
  if (factor === 8) { scene.append(header, millScene(s,t,change)); return scene; }
  const field = el('div', 'mm-quest-field');
  const landmark = el('div', 'mm-quest-landmark', ICONS[factor]);
  landmark.setAttribute('aria-hidden', 'true');
  const controls = el('div', 'mm-quest-controls');
  const button = (key, symbol, label, action, i, disabled = false) => {
    const b = el('button', 'mm-quest-choice', symbol);
    b.type = 'button'; b.disabled = disabled;
    b.dataset.mmQuestControl = key;
    b.setAttribute('aria-label', label);
    bindQuestButton(b, () => {
      const next = changeAppleQuest(factor, s, action, i);
      if (next === s) return;
      const from = b.getBoundingClientRect();
      change({ mmQuest: next }, '[data-mm-quest-control="' + key + '"]');
      if (action !== 'gate') animateCollection(from, factor, action, questCount(factor, s), questCount(factor, next));
    });
    controls.append(b);
    return b;
  };
  for (let i = 0; i < (factor === 9 ? cartTotal(s) : LIMIT[factor]); i++) {
    const picked = s.picks.includes(i);
    const hidden = factor === 7 && !s.seen.includes(i);
    const empty = factor === 7 && !crowFruitIds(s).has(i) && !hidden;
    const icon = factor === 10 ? (picked ? '📭' : '📦') + ' ' + PACKS[i]
      : hidden ? ['🌿', '🍂', '🪵'][i % 3]
      : empty ? '🍃' : picked ? '↶' : '🍎';
    const label = t(hidden ? 'questsearch' : empty ? 'questempty' : picked ? 'questundo'
      : factor === 10 ? 'questpack' : factor === 9 ? 'questremove' : 'questtake',
    { count: factor === 10 ? PACKS[i] : i + 1 });
    const b = button(String(i), icon, label, 'pick', i, empty);
    if (!hidden && !empty) b.setAttribute('aria-pressed', String(picked));
  }
  const destination = el('div', 'mm-quest-destination');
  destination.dataset.holderFactor = String(factor);
  destination.setAttribute('role', 'status');
  const count = questCount(factor, s);
  destination.setAttribute('aria-label', t('questcount', { count }));
  const holder = el('span', 'mm-quest-holder', factor === 10 ? '' : factor === 9 ? '🛒' : '');
  if (factor === 7) holder.innerHTML = TREE_BASKET;
  if (factor === 9) {
    const overload = Math.max(0, count - 9);
    holder.style.setProperty('--cart-lean', (-overload * 4) + 'deg');
    holder.style.setProperty('--cart-sag', (1 - overload * .07).toFixed(2));
    holder.style.setProperty('--cart-drop', (overload * 2) + 'px');
    holder.innerHTML = '<svg viewBox="0 0 108 52" width="108" height="52"><path d="M5 12h13l11 25h57l12-26" fill="none" stroke="#8a532c" stroke-width="5" stroke-linecap="round"/><path class="mm-cart-bed" d="M20 10h77L86 33H29Z" fill="#d89b55" stroke="#8a532c" stroke-width="3" stroke-linejoin="round"/><path d="M33 17h52m-48 7h44" stroke="#ad7239" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="44" r="6" fill="#5e4a41"/><circle cx="81" cy="44" r="6" fill="#5e4a41"/></svg>';
  }
  if (factor === 10) holder.classList.add('mm-gift-box-open');
  holder.setAttribute('aria-hidden', 'true');
  const apples = el('div', 'mm-quest-apples');
  apples.dataset.mmQuestCount = count;
  apples.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) apples.append(el('span', '', '🍎'));
  destination.append(holder, apples);
  field.append(landmark, controls);
  scene.append(header, field, destination);
  return scene;
}
