// Decoración efímera: no captura toques ni forma parte de la partida guardada.
const SHOWS = ['fireworks', 'balloons', 'confetti', 'stars', 'flowers'];
const COLORS = ['#ffca28', '#ec478b', '#40c6fb', '#70d760', '#a77ef3', '#ff8250'];

export function clearWorldCelebration() {
  document.querySelector('.mm-celebration')?.remove();
}

export function celebrateAppleSeries(index) {
  const show = SHOWS[index];
  if (!show || !document.querySelector('#view-aventura.view-active .mm-series')) return;
  showWorldCelebration(index);
}

export const clearAppleCelebration = clearWorldCelebration;

export function showWorldCelebration(index) {
  const show = SHOWS[index];
  if (!show) return;
  clearWorldCelebration();
  const overlay = document.createElement('div');
  overlay.className = 'mm-celebration';
  overlay.dataset.show = show;
  overlay.setAttribute('aria-hidden', 'true');
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function piece(type, options, text = '') {
    const el = document.createElement('span');
    el.className = 'mm-celebration-' + type;
    Object.entries(options).forEach(([key, value]) => el.style.setProperty('--' + key, value));
    el.textContent = text;
    overlay.append(el);
  }
  if (reduced) {
    piece('still', { color: COLORS[index] }, ['✦', '🎈', '🎉', '★', '✿'][index]);
  } else if (show === 'fireworks') {
    const points = [[20,28],[73,24],[48,51],[85,65],[18,67]];
    for (const [burst, [x, y]] of points.entries()) {
      const delay = burst * 165 + 50;
      piece('spark-core', { x:x+'%', y:y+'%', delay:delay+'ms', color:COLORS[burst] });
      for (let i = 0; i < 16; i += 1) {
        const radius = (i % 2 === 0 ? 14 : 10) + burst % 3;
        const angle = i * Math.PI / 8;
        piece('spark', { x:x+'%', y:y+'%', dx:Math.cos(angle)*radius+'vmin', dy:Math.sin(angle)*radius+'vmin',
          delay:delay+'ms', color:COLORS[(burst + (i % 3 === 0 ? 1 : 0)) % COLORS.length] });
      }
    }
  } else {
    const count = { balloons:10, confetti:44, stars:17, flowers:20 }[show];
    for (let i = 0; i < count; i += 1) {
      const x = 5 + (i * 37) % 91;
      piece(show, { x:x+'%', color:COLORS[i%COLORS.length], delay:(i % 11 * 72)+'ms',
        dx:((i % 5)-2)*9+'vw', turn:((i%7)-3)*29+'deg', size:(.72 + (i%5)*.18) },
      show === 'stars' ? (i%3 ? '★' : '✦') : show === 'flowers' ? (i%2 ? '✿' : '❀') : '');
    }
  }
  document.body.append(overlay);
  setTimeout(() => overlay.remove(), reduced ? 1100 : 2600);
}
