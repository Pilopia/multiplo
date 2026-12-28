/** Escena jugable (#272): del reparto 6 × 1 a 1 × 6 y transferencia con 4 manzanas. */

const clone = (value) => structuredClone(value);

export const TABLA1_COMMUTE_STEPS = Object.freeze([
  'repartir6',
  'ver6x1',
  'juntar1x6',
  'predecir4',
  'emparejar4'
]);

export function createTabla1CommuteState() {
  return {
    version: 1,
    step: 'repartir6',
    plates6: [0, 0, 0, 0, 0, 0],
    repartirHintKey: null,
    repartirHighlight: null,
    predictWrong: [],
    predictSolved: false,
    matchWrong: [],
    lastMatchChoice: null,
    matchSolved: false,
    hadError: false
  };
}

export function serializeTabla1CommuteState(state) {
  return clone(state);
}

export function restoreTabla1CommuteState(saved) {
  const base = createTabla1CommuteState();
  if (!saved || typeof saved !== 'object') return base;
  if (!TABLA1_COMMUTE_STEPS.includes(saved.step)) return base;
  return {
    ...base,
    ...clone(saved),
    plates6: Array.isArray(saved.plates6) && saved.plates6.length === 6 ? [...saved.plates6] : base.plates6,
    predictWrong: Array.isArray(saved.predictWrong) ? [...saved.predictWrong] : [],
    matchWrong: Array.isArray(saved.matchWrong) ? [...saved.matchWrong] : []
  };
}

export function placeInCommutePlate(state, plateIndex = -1) {
  const next = clone(state);
  if (next.step !== 'repartir6') return next;
  const firstFree = next.plates6.findIndex((c) => c < 1);
  const target = plateIndex >= 0 && plateIndex < 6 ? plateIndex : firstFree;
  if (target < 0) return next;
  if (next.plates6[target] >= 1) {
    next.repartirHighlight = firstFree >= 0 ? firstFree : null;
    next.repartirHintKey = 'adventure.tabla1.commute.plate.full';
    return next;
  }
  next.plates6[target] = 1;
  next.repartirHighlight = null;
  next.repartirHintKey = null;
  if (next.plates6.every((c) => c === 1)) {
    next.step = 'ver6x1';
  }
  return next;
}

export function joinCommutePlates(state) {
  const next = clone(state);
  if (next.step !== 'ver6x1') return next;
  next.step = 'juntar1x6';
  return next;
}

export function advanceToCommutePredict(state) {
  const next = clone(state);
  if (next.step !== 'juntar1x6') return next;
  next.step = 'predecir4';
  return next;
}

export function answerCommutePredict(state, value) {
  const next = clone(state);
  if (next.step !== 'predecir4' || next.predictSolved) return next;
  const num = Number(value);
  if (num === 4) {
    next.predictSolved = true;
    return next;
  }
  if (!next.predictWrong.includes(num)) next.predictWrong.push(num);
  next.hadError = true;
  return next;
}

export function advanceToCommuteMatch(state) {
  const next = clone(state);
  if (next.step !== 'predecir4' || !next.predictSolved) return next;
  next.step = 'emparejar4';
  return next;
}

export function answerCommuteMatch(state, op) {
  const next = clone(state);
  if (next.step !== 'emparejar4' || next.matchSolved) return next;
  next.lastMatchChoice = op;
  if (op === '4 × 1') {
    next.matchSolved = true;
    return next;
  }
  if (!next.matchWrong.includes(op)) next.matchWrong.push(op);
  next.hadError = true;
  return next;
}

export function renderTabla1CommuteScene(container, options = {}) {
  const t = typeof options.translate === 'function' ? options.translate : (_k, _p, fb) => fb;
  const onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : () => {};
  const onFinish = typeof options.onFinish === 'function' ? options.onFinish : () => {};
  const onExit = typeof options.onExit === 'function' ? options.onExit : () => {};

  let state = restoreTabla1CommuteState(options.initialState);
  const muted = options.muted !== false;

  const root = document.createElement('section');
  root.className = 'tabla1-scene tabla1-commute-scene';
  root.setAttribute('aria-label', t('adventure.tabla1.commute.aria', {}, 'Explora 6 por 1 y 1 por 6'));
  container.replaceChildren(root);

  const emit = (kind) => onStateChange(serializeTabla1CommuteState(state), kind);

  const topbarHtml = () => `
    <div class="tabla1-topbar">
      <button type="button" class="tabla1-icon-btn" id="commute-close" aria-label="${t('adventure.exit', {}, 'Volver después')}">←</button>
      <span class="tabla1-sound-pill" aria-label="${muted ? t('adventure.tabla1.sound.off', {}, 'Sonido apagado') : t('adventure.tabla1.sound.on', {}, 'Sonido activo')}">${muted ? '🔇' : '🔊'}</span>
    </div>
  `;

  const headerHtml = (titleText, folaPose = 'normal') => `
    ${topbarHtml()}
    <div class="tabla1-header">
      <img class="tabla1-fola" src="assets/mascot/${folaPose}.svg" alt="" />
      <h2 class="tabla1-title">${titleText}</h2>
    </div>
  `;

  const plateItemHtml = (count, idx, interactive) => {
    const classes = ['tabla1-plate', 'tabla1-plate-sm', 'commute-plate-card'];
    if (count > 0) classes.push('is-filled');
    if (interactive && state.repartirHighlight === idx) classes.push('is-highlight');
    const ariaLabel = count > 0
      ? t('adventure.tabla1.commute.plate.filled.aria', { index: idx + 1 }, `Plato ${idx + 1} con 1 manzana`)
      : t('adventure.tabla1.commute.plate.empty.aria', { index: idx + 1 }, `Plato ${idx + 1} vacío`);
    return `
      <button type="button" class="${classes.join(' ')}" data-commute-plate="${idx}" ${interactive ? '' : 'tabindex="-1"'} aria-label="${ariaLabel}">
        <span class="commute-plate-visual">
          <img class="commute-plate-svg" src="assets/objects/plato.svg" alt="" />
          ${count > 0 ? '<img class="commute-plate-apple" src="assets/objects/manzana.svg" alt="" />' : ''}
        </span>
      </button>
    `;
  };

  const plate6GridHtml = (plates, interactive = false) => `
    <div class="tabla1-plates-6" role="group" aria-label="${t('adventure.tabla1.commute.plates6.aria', {}, '6 platos')}">
      ${plates.map((count, idx) => plateItemHtml(count, idx, interactive)).join('')}
    </div>
  `;

  const plate4GridHtml = () => `
    <div class="tabla1-plates-4" role="group" aria-label="${t('adventure.tabla1.commute.plates4.aria', {}, 'Platos con una manzana cada uno')}">
      ${Array.from({ length: 4 }, (_, idx) => plateItemHtml(1, idx, false)).join('')}
    </div>
  `;

  const bigPlateHtml = (count, ariaLabel) => `
    <div class="commute-big-plate ${count === 4 ? 'commute-big-plate-4' : ''}" role="img" aria-label="${ariaLabel}">
      <img class="commute-big-plate-svg" src="assets/objects/plato.svg" alt="" />
      <div class="commute-big-plate-apples">
        ${Array.from({ length: count }, () => '<img src="assets/objects/manzana.svg" alt="" />').join('')}
      </div>
    </div>
  `;

  function attachRepartirDrag() {
    root.querySelectorAll('[data-commute-token]').forEach((token) => {
      let dragGhost = null;
      let dragging = false;

      token.addEventListener('pointerdown', (e) => {
        if (e.button && e.button !== 0) return;
        const startX = e.clientX;
        const startY = e.clientY;
        try { token.setPointerCapture(e.pointerId); } catch {}

        const cleanup = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onCancel);
          if (dragGhost) { dragGhost.remove(); dragGhost = null; }
          token.classList.remove('is-dragging');
        };

        const onMove = (ev) => {
          if (!dragging && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
            dragging = true;
            token.classList.add('is-dragging');
            dragGhost = document.createElement('img');
            dragGhost.src = 'assets/objects/manzana.svg';
            dragGhost.className = 'tabla1-drag-ghost';
            dragGhost.alt = '';
            document.body.appendChild(dragGhost);
          }
          if (dragging && dragGhost) {
            dragGhost.style.left = `${ev.clientX - 24}px`;
            dragGhost.style.top = `${ev.clientY - 24}px`;
          }
        };

        const onCancel = () => {
          dragging = false;
          cleanup();
        };

        const onUp = (ev) => {
          const wasDragging = dragging;
          dragging = false;
          cleanup();
          if (!wasDragging) {
            state = placeInCommutePlate(state, -1);
            emit('repartir6-tap');
            render();
            return;
          }
          const el = document.elementFromPoint(ev.clientX, ev.clientY);
          const plate = el?.closest?.('[data-commute-plate]');
          if (plate) {
            state = placeInCommutePlate(state, Number(plate.dataset.commutePlate));
            emit('repartir6-drop');
            render();
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
      });
    });

    root.querySelectorAll('[data-commute-plate]').forEach((plate) => {
      // A delayed compatibility click can land here after Continue has opened
      // this scene. Accept physical clicks only if the gesture began here.
      let pressedHere = false;
      plate.addEventListener('pointerdown', (event) => {
        pressedHere = event.button === 0 && event.isPrimary !== false;
      });
      plate.addEventListener('pointercancel', () => { pressedHere = false; });
      plate.addEventListener('click', (event) => {
        const startedHere = pressedHere;
        pressedHere = false;
        if (event.detail !== 0 && !startedHere) return;
        state = placeInCommutePlate(state, Number(plate.dataset.commutePlate));
        emit('repartir6-plate');
        render();
      });
    });
  }

  function render() {
    root.dataset.step = state.step;

    if (state.step === 'repartir6') {
      const remaining = state.plates6.filter((c) => c === 0).length;
      const hint = state.repartirHintKey
        ? t(state.repartirHintKey, {}, 'Ese plato ya tiene una manzana. Elige otro vacío.')
        : '';
      const remainingText = remaining === 1
        ? t('adventure.tabla1.commute.remaining.one', {}, 'Falta 1 manzana')
        : t('adventure.tabla1.commute.remaining.many', { count: remaining }, `Faltan ${remaining} manzanas`);
      root.innerHTML = `
        ${headerHtml(t('adventure.tabla1.commute.repartir.title', {}, 'Pon una manzana en cada plato'))}
        <p class="tabla1-feedback" role="status" aria-live="polite">${hint}</p>
        <div class="tabla1-body">
          ${plate6GridHtml(state.plates6, true)}
          <div class="tabla1-tray" aria-label="${t('adventure.tabla1.commute.tray.aria', {}, 'Manzanas para repartir')}">
            ${Array.from({ length: remaining }, (_, i) => `
              <button type="button" class="tabla1-apple-token" data-commute-token="${i}" aria-label="${t('adventure.tabla1.commute.apple.aria', { index: i + 1 }, `Manzana ${i + 1}`)}">
                <img src="assets/objects/manzana.svg" alt="" draggable="false" />
              </button>
            `).join('')}
          </div>
        </div>
        <div class="tabla1-footer">
          <p class="commute-hint-pill">${remainingText}</p>
        </div>
      `;
      attachRepartirDrag();
    } else if (state.step === 'ver6x1') {
      root.innerHTML = `
        ${headerHtml(t('adventure.tabla1.commute.ver6x1.title', {}, '6 platos de 1 manzana'), 'hablando')}
        <p class="tabla1-feedback is-success" role="status" aria-live="polite">${t('adventure.tabla1.commute.ver6x1.sub', {}, '6 grupos, 1 manzana en cada uno')}</p>
        <div class="tabla1-body">
          ${plate6GridHtml(state.plates6, false)}
          <div class="tabla1-equation" id="commute-eq-6x1">6 × 1 = 6</div>
        </div>
        <div class="tabla1-footer">
          <button type="button" class="tabla1-primary-btn" id="commute-join">${t('adventure.tabla1.commute.join', {}, 'Juntar')}</button>
        </div>
      `;
      document.getElementById('commute-join')?.addEventListener('click', () => {
        state = joinCommutePlates(state);
        emit('commute-join');
        render();
      });
    } else if (state.step === 'juntar1x6') {
      root.innerHTML = `
        ${headerHtml(t('adventure.tabla1.commute.juntar.title', {}, '¡Mismas manzanas, un solo plato!'), 'celebrando')}
        <p class="tabla1-feedback is-success" role="status" aria-live="polite">${t('adventure.tabla1.commute.juntar.sub', {}, '1 plato con 6 manzanas')}</p>
        <div class="tabla1-body">
          ${bigPlateHtml(6, t('adventure.tabla1.commute.juntar.sub', {}, '1 plato con 6 manzanas'))}
          <div class="commute-eq-stack">
            <div class="tabla1-equation" id="commute-eq-1x6">1 × 6 = 6</div>
            <div class="commute-same-card" id="commute-eq-same">
              <strong>6 × 1 = 1 × 6</strong>
              <span>${t('adventure.tabla1.commute.same.explain', {}, 'Cambió cómo se reparten, no cuántas hay: siguen siendo 6.')}</span>
            </div>
          </div>
        </div>
        <div class="tabla1-footer">
          <button type="button" class="tabla1-primary-btn" id="commute-to-predict">${t('adventure.continue', {}, 'Continuar')}</button>
        </div>
      `;
      document.getElementById('commute-to-predict')?.addEventListener('click', () => {
        state = advanceToCommutePredict(state);
        emit('commute-to-predict');
        render();
      });
    } else if (state.step === 'predecir4') {
      const hasError = state.predictWrong.length > 0 && !state.predictSolved;
      const feedbackText = state.predictSolved
        ? t('adventure.tabla1.commute.predict.correct', {}, '¡Exacto! Siguen siendo 4 manzanas.')
        : hasError
          ? t('adventure.tabla1.commute.predict.retry', {}, 'Cuenta las manzanas en los platos e inténtalo de nuevo.')
          : '';
      const visualHtml = state.predictSolved
        ? `
          ${bigPlateHtml(4, t('adventure.tabla1.commute.predict.plate4.aria', {}, '1 plato con 4 manzanas'))}
          <div class="commute-eq-stack">
            <div class="tabla1-equation">1 × 4 = 4</div>
            <div class="commute-same-card"><strong>4 × 1 = 1 × 4 = 4</strong></div>
          </div>
        `
        : `
          ${plate4GridHtml()}
          <p class="commute-question">${t('adventure.tabla1.commute.predict.question', {}, 'Si las juntamos en un plato, ¿cuántas quedarán?')}</p>
          <div class="tabla1-ops-row" role="group" aria-label="${t('adventure.tabla1.commute.predict.options.aria', {}, 'Opciones de cantidad')}">
            ${[3, 4, 5].map((n) => `
              <button type="button" class="tabla1-op-btn ${state.predictWrong.includes(n) ? 'is-wrong' : ''}" data-predict="${n}">${n}</button>
            `).join('')}
          </div>
        `;
      const predictTitle = state.predictSolved
        ? t('adventure.tabla1.commute.predict.solvedtitle', {}, 'Ahora juntas en un plato')
        : t('adventure.tabla1.commute.predict.title', {}, 'Otro reparto');
      root.innerHTML = `
        ${headerHtml(predictTitle, state.predictSolved ? 'celebrando' : 'pensando')}
        <p class="tabla1-feedback ${state.predictSolved ? 'is-success' : ''}" role="status" aria-live="polite">${feedbackText}</p>
        <div class="tabla1-body">
          ${visualHtml}
        </div>
        <div class="tabla1-footer">
          ${state.predictSolved ? `<button type="button" class="tabla1-primary-btn" id="commute-to-match">${t('adventure.continue', {}, 'Continuar')}</button>` : ''}
        </div>
      `;
      root.querySelectorAll('[data-predict]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = Number(btn.dataset.predict);
          state = answerCommutePredict(state, val);
          emit(val === 4 ? 'commute-predict-ok' : 'commute-predict-wrong');
          render();
        });
      });
      document.getElementById('commute-to-match')?.addEventListener('click', () => {
        state = advanceToCommuteMatch(state);
        emit('commute-to-match');
        render();
      });
    } else {
      const hasError = state.matchWrong.length > 0 && !state.matchSolved;
      const isSameAmount = !state.matchSolved && state.lastMatchChoice === '1 × 4';
      const feedbackClass = state.matchSolved ? 'is-success' : isSameAmount ? 'is-info' : '';
      const feedbackText = state.matchSolved
        ? t('adventure.tabla1.commute.match.correct', {}, '¡Muy bien! 4 platos con 1 manzana es 4 × 1.')
        : isSameAmount
          ? t('adventure.tabla1.commute.match.sameamount', {}, '1 × 4 también da 4, pero muestra 1 plato con 4 manzanas. Aquí hay varios platos con 1.')
          : hasError
            ? t('adventure.tabla1.commute.match.retry', {}, 'Mira cuántos platos hay y cuántas manzanas tiene cada plato.')
            : t('adventure.tabla1.commute.match.hint', {}, 'Elige la operación que muestra cómo están repartidas.');
      root.innerHTML = `
        ${headerHtml(t('adventure.tabla1.commute.match.title', {}, '¿Cómo están repartidas?'), state.matchSolved ? 'celebrando' : 'pensando')}
        <p class="tabla1-feedback ${feedbackClass}" role="status" aria-live="polite">${feedbackText}</p>
        <div class="tabla1-body">
          ${plate4GridHtml()}
          ${state.matchSolved
            ? '<div class="tabla1-equation" id="commute-match-eq">4 × 1 = 4</div>'
            : `
              <div class="tabla1-ops-row" role="group" aria-label="${t('adventure.tabla1.commute.match.options.aria', {}, 'Opciones de operación')}">
                ${['4 × 1', '1 × 4', '2 × 2'].map((op) => {
                  const btnClass = state.matchWrong.includes(op) ? (op === '1 × 4' ? 'is-info' : 'is-wrong') : '';
                  return `<button type="button" class="tabla1-op-btn ${btnClass}" data-match-op="${op}">${op}</button>`;
                }).join('')}
              </div>
            `
          }
        </div>
        <div class="tabla1-footer">
          ${state.matchSolved ? `<button type="button" class="tabla1-primary-btn" id="commute-finish">${t('adventure.tabla1.celebrar.keepplaying', {}, 'Seguir jugando')}</button>` : ''}
        </div>
      `;
      root.querySelectorAll('[data-match-op]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const op = btn.dataset.matchOp;
          state = answerCommuteMatch(state, op);
          emit(op === '4 × 1' ? 'commute-match-ok' : 'commute-match-wrong');
          render();
        });
      });
      document.getElementById('commute-finish')?.addEventListener('click', () => {
        onFinish(serializeTabla1CommuteState(state));
      });
    }

    document.getElementById('commute-close')?.addEventListener('click', () => {
      onExit(serializeTabla1CommuteState(state));
    });
  }

  render();
  return { getState: () => serializeTabla1CommuteState(state) };
}
