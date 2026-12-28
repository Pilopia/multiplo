const PACKS = [2, 4, 5, 5, 6, 3];
const ICONS = { 6: '🌳', 7: '🐦‍⬛', 8: '🛞', 9: '🛒', 10: '🎁' };
const LIMIT = { 6: 10, 7: 11, 8: 12, 9: 10, 10: PACKS.length };
const BRUISED = 6;
const RED_HERRINGS = [1, 6];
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

function animateCollection(from, factor, action, before, after) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || action === 'undo') return;
  const updated = document.querySelector(`[data-mm-quest="${factor}"]`);
  if (!updated) return;
  if (factor === 6) updated.querySelector('.mm-quest-landmark')?.animate(
    [{ transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }, { transform: 'none' }],
    { duration: 290 }
  );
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
