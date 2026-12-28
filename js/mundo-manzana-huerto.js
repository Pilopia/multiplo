const PACKS = [2, 4, 5, 5, 6, 3];
const ICONS = { 7: '🐦‍⬛', 8: '🛞', 9: '🛒', 10: '🎁' };
const LIMIT = { 6: 10, 7: 11, 8: 12, 9: 10, 10: PACKS.length };
const BRUISED = 6;
const RED_HERRINGS = [1, 6];
const APPLE_ICON = 'assets/objects/manzana.svg';
const TREE_FRUIT = [[.27,.25],[.47,.17],[.65,.26],[.34,.39],[.54,.36],[.72,.43],[.22,.43],[.41,.54],[.58,.54],[.77,.32]];
const TREE = '<svg viewBox="0 0 240 140" aria-hidden="true"><ellipse cx="120" cy="128" rx="59" ry="8" fill="#89ba5c"/><path d="M110 123q5-30 1-67h24q-6 37-1 67l9 5h-43Z" fill="#a36939" stroke="#744321" stroke-width="3"/><path d="m120 80-25-16m30 16 20-20" fill="none" stroke="#744321" stroke-width="7" stroke-linecap="round"/><path d="M53 80Q27 69 37 48q4-15 23-17 8-21 31-20 13-16 39-10 16-4 34 9 21-1 29 17 23 2 27 23 7 24-21 34-18 18-42 12-21 13-47 3-25 8-46-13Z" fill="#73bb4f" stroke="#3e8636" stroke-width="4"/><path d="M53 51q12-12 38-13m27-20q19-5 41 8m17 30q12-6 25-1" fill="none" stroke="#a4d76d" stroke-width="6" stroke-linecap="round"/></svg>';
const TREE_BASKET = '<svg viewBox="0 0 150 70" aria-hidden="true"><path d="M25 36Q25 5 75 5t50 31" fill="none" stroke="#925620" stroke-width="6"/><path d="M11 29h128l-14 33a7 7 0 0 1-6 5H31a7 7 0 0 1-6-5Z" fill="#f4cd8b" stroke="#925620" stroke-width="3"/><path d="M17 39h116m-111 10h106m-101 10h96m-96-29 9 34m17-34 4 36m18-36v36m22-36-4 36m27-36-9 34" fill="none" stroke="#d49a59" stroke-width="2"/></svg>';

export function isAppleQuest(payload) {
  return Object.hasOwn(LIMIT, payload?.factor) && payload.quest === payload.factor;
}
export const initialAppleQuest = () => ({ picks: [], seen: [], routes: [], gate: false });
export function validAppleQuest(f, s) {
  if (!Object.hasOwn(LIMIT, f) || !s || typeof s.gate !== 'boolean') return false;
  const ids = (xs) => Array.isArray(xs) && new Set(xs).size === xs.length
    && xs.every((x) => Number.isInteger(x) && x >= 0 && x < LIMIT[f]);
  if (!ids(s.picks) || !ids(s.seen) || !Array.isArray(s.routes)
    || s.routes.length > LIMIT[f] || !s.routes.every(x => typeof x === 'boolean')) return false;
  if (f !== 8 && (s.gate || s.routes.length)) return false;
  if (f === 8 && s.picks.length) return false;
  if (f !== 7 && s.seen.length) return false;
  return f !== 7 || s.picks.every(i => s.seen.includes(i) && !RED_HERRINGS.includes(i));
}
export function questCount(f, s) {
  if (f === 8) return s.routes.filter(Boolean).length;
  if (f === 9) return 10 - s.picks.length;
  if (f === 10) return s.picks.reduce((count, i) => count + PACKS[i], 0);
  return s.picks.length;
}
export function solvedAppleQuest(f, s) {
  return validAppleQuest(f, s) && questCount(f, s) === f && (f !== 9 || s.picks.includes(BRUISED));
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
    if (action === 'gate') return { ...s, gate: !s.gate };
    if (action === 'send' && s.routes.length < LIMIT[f]) return { ...s, routes: [...s.routes, s.gate] };
    if (action === 'undo' && s.routes.length) return { ...s, routes: s.routes.slice(0, -1) };
    return s;
  }
  if (!Number.isInteger(id) || id < 0 || id >= LIMIT[f]) return s;
  if (f === 7) {
    if (!s.seen.includes(id)) return { ...s, seen: [...s.seen, id] };
    if (RED_HERRINGS.includes(id)) return s;
  }
  return { ...s, picks: s.picks.includes(id) ? s.picks.filter(x => x !== id) : [...s.picks, id] };
}

function el(tag, cls, label) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (label) n.textContent = label;
  return n;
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
  shake.addEventListener('click', () => {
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
  undo.addEventListener('click', () => {
    const next = changeAppleQuest(6,s,'undo');
    if (next !== s) change({ mmQuest:next }, '[data-mm-quest-control="shake"]');
  });
  field.append(shake,basket,undo);
  return field;
}

function animateCollection(from, factor, action, before, after) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || action === 'undo') return;
  const updated = document.querySelector(`[data-mm-quest="${factor}"]`);
  if (!updated) return;
  const pass = factor === 8 && action === 'send' && after === before;
  if (after <= before && !pass) return;
  const to = updated.querySelector('.mm-quest-holder').getBoundingClientRect();
  const flight = el('span', 'mm-quest-flight', '🍎');
  flight.setAttribute('aria-hidden', 'true');
  flight.style.left = from.left + from.width / 2 - 12 + 'px';
  flight.style.top = from.top + from.height / 2 - 12 + 'px';
  document.body.append(flight);
  const x = pass ? Math.max(12, updated.getBoundingClientRect().right - from.right - 14) : to.left + to.width / 2 - from.left - from.width / 2;
  const y = pass ? -8 : to.top + to.height / 2 - from.top - from.height / 2;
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
  const field = el('div', 'mm-quest-field');
  const landmark = el('div', 'mm-quest-landmark', ICONS[factor]);
  landmark.setAttribute('aria-hidden', 'true');
  const controls = el('div', 'mm-quest-controls');
  const button = (key, symbol, label, action, i, disabled = false) => {
    const b = el('button', 'mm-quest-choice', symbol);
    b.type = 'button'; b.disabled = disabled;
    b.dataset.mmQuestControl = key;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', () => {
      const next = changeAppleQuest(factor, s, action, i);
      if (next === s) return;
      const from = b.getBoundingClientRect();
      change({ mmQuest: next }, '[data-mm-quest-control="' + key + '"]');
      if (action !== 'gate') animateCollection(from, factor, action, questCount(factor, s), questCount(factor, next));
    });
    controls.append(b);
    return b;
  };
  if (factor === 8) {
    const gate = button('gate', s.gate ? '↪' : '→', t(s.gate ? 'questdivert' : 'questpass'), 'gate');
    gate.setAttribute('aria-pressed', String(s.gate));
    button('send', '🍎 →', t('questsend'), 'send', null, s.routes.length >= LIMIT[factor]);
    button('undo', '↶', t('questundo'), 'undo', null, !s.routes.length);
  } else for (let i = 0; i < LIMIT[factor]; i++) {
    const picked = s.picks.includes(i);
    const hidden = factor === 7 && !s.seen.includes(i);
    const empty = factor === 7 && RED_HERRINGS.includes(i) && !hidden;
    const icon = factor === 10 ? (picked ? '📭' : '📦') + ' ' + PACKS[i]
      : hidden ? ['🌿', '🍂', '🪵'][i % 3]
      : empty ? '🍃' : picked ? '↶' : i === BRUISED && factor === 9 ? '🟤' : '🍎';
    const label = t(hidden ? 'questsearch' : empty ? 'questempty' : picked ? 'questundo'
      : factor === 10 ? 'questpack' : factor === 9 && i === BRUISED ? 'questbruised' : factor === 9 ? 'questremove' : 'questtake',
    { count: factor === 10 ? PACKS[i] : i + 1 });
    const b = button(String(i), icon, label, 'pick', i, empty);
    if (!hidden && !empty) b.setAttribute('aria-pressed', String(picked));
  }
  const destination = el('div', 'mm-quest-destination');
  destination.setAttribute('role', 'status');
  const count = questCount(factor, s);
  destination.setAttribute('aria-label', t('questcount', { count }));
  const holder = el('span', 'mm-quest-holder', factor === 10 ? '🎁' : factor === 9 ? '🛒' : '🧺');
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
