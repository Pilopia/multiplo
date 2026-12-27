/** Escena reutilizable de la Tabla del 1 en Aventura (#262). Modelo puro + renderizador accesible. */

export const TABLA1_PHASES = Object.freeze(['repartir', 'elegir', 'conectar', 'celebrar']);

const clone = (value) => structuredClone(value);

export function createTabla1SceneConfig(overrides = {}) {
  const repartir = { groups: 3, perGroup: 1, demoFilled: 1, ...(overrides.repartir || {}) };
  const elegir = { targetGroups: 5, perGroup: 1, totalChoices: 8, ...(overrides.elegir || {}) };
  const conectar = { groups: 4, perGroup: 1, options: ['3 × 1', '4 × 1', '5 × 1'], correctOption: '4 × 1', ...(overrides.conectar || {}) };
  return Object.freeze({ repartir: Object.freeze(repartir), elegir: Object.freeze(elegir), conectar: Object.freeze(conectar) });
}

export function validateGroupDistribution(baskets, targetGroups, perGroup) {
  if (!Array.isArray(baskets) || baskets.length !== targetGroups) {
    return { valid: false, total: 0, reason: 'invalid-group-count' };
  }
  const total = baskets.reduce((sum, count) => sum + (Number.isInteger(count) ? count : 0), 0);
  const equal = baskets.every((count) => Number.isInteger(count) && count === perGroup);
  if (!equal) {
    return { valid: false, total, reason: total === targetGroups * perGroup ? 'unequal-distribution' : 'incomplete-distribution' };
  }
  return { valid: true, total, reason: 'ok' };
}

export function createTabla1SceneState(configOverrides = {}) {
  const config = createTabla1SceneConfig(configOverrides);
  const baskets = Array.from({ length: config.repartir.groups }, (_, idx) => (idx < config.repartir.demoFilled ? config.repartir.perGroup : 0));
  return {
    version: 1,
    phase: 'repartir',
    config,
    repartir: { baskets, completed: validateGroupDistribution(baskets, config.repartir.groups, config.repartir.perGroup).valid, highlight: null, hintKey: null },
    elegir: { selected: [], status: 'idle', feedbackKey: null, completed: false },
    conectar: { wrongOption: null, showCountHelper: false, feedbackKey: null, completed: false }
  };
}

export function placeInBasket(state, basketIndex = -1) {
  const next = clone(state);
  if (next.phase !== 'repartir' || next.repartir.completed) return next;
  const { groups, perGroup } = next.config.repartir;
  const firstFree = next.repartir.baskets.findIndex((count) => count < perGroup);
  const target = basketIndex >= 0 && basketIndex < groups ? basketIndex : firstFree;
  if (target < 0) return next;
  if (next.repartir.baskets[target] >= perGroup) {
    next.repartir.highlight = firstFree >= 0 ? firstFree : null;
    next.repartir.hintKey = 'adventure.tabla1.repartir.full';
    return next;
  }
  next.repartir.baskets[target] += 1;
  next.repartir.highlight = null;
  next.repartir.hintKey = null;
  next.repartir.completed = validateGroupDistribution(next.repartir.baskets, groups, perGroup).valid;
  return next;
}

export function setBasketDistribution(state, baskets) {
  const next = clone(state);
  const { groups, perGroup } = next.config.repartir;
  const check = validateGroupDistribution(baskets, groups, perGroup);
  next.repartir.baskets = Array.isArray(baskets) ? [...baskets] : next.repartir.baskets;
  next.repartir.completed = check.valid;
  next.repartir.hintKey = check.valid ? null : 'adventure.tabla1.repartir.unequal';
  return next;
}

export function advanceFromRepartir(state) {
  const next = clone(state);
  if (next.phase !== 'repartir' || !next.repartir.completed) return next;
  next.phase = 'elegir';
  return next;
}

export function toggleElegirApple(state, index) {
  const next = clone(state);
  if (next.phase !== 'elegir' || next.elegir.completed) return next;
  if (!Number.isInteger(index) || index < 0 || index >= next.config.elegir.totalChoices) return next;
  const exists = next.elegir.selected.includes(index);
  next.elegir.selected = exists ? next.elegir.selected.filter((item) => item !== index) : [...next.elegir.selected, index];
  next.elegir.status = 'idle';
  next.elegir.feedbackKey = null;
  return next;
}

export function submitElegir(state) {
  const next = clone(state);
  if (next.phase !== 'elegir' || next.elegir.completed) return next;
  const expected = next.config.elegir.targetGroups * next.config.elegir.perGroup;
  const count = next.elegir.selected.length;
  if (count < expected) {
    next.elegir.status = 'under';
    next.elegir.feedbackKey = count === expected - 1 ? 'adventure.tabla1.elegir.missingone' : 'adventure.tabla1.elegir.missingmany';
  } else if (count > expected) {
    next.elegir.status = 'over';
    next.elegir.feedbackKey = count === expected + 1 ? 'adventure.tabla1.elegir.extraone' : 'adventure.tabla1.elegir.extramany';
  } else {
    next.elegir.status = 'ok';
    next.elegir.feedbackKey = 'adventure.tabla1.elegir.correct';
    next.elegir.completed = true;
  }
  return next;
}

export function advanceFromElegir(state) {
  const next = clone(state);
  if (next.phase !== 'elegir' || !next.elegir.completed) return next;
  next.phase = 'conectar';
  return next;
}

export function submitConectarOption(state, option) {
  const next = clone(state);
  if (next.phase !== 'conectar' || next.conectar.completed) return next;
  if (option === next.config.conectar.correctOption) {
    next.conectar.wrongOption = null;
    next.conectar.feedbackKey = null;
    next.conectar.completed = true;
    next.phase = 'celebrar';
    return next;
  }
  next.conectar.wrongOption = option;
  next.conectar.feedbackKey = 'adventure.tabla1.conectar.retry';
  return next;
}

export function toggleConectarHelper(state) {
  const next = clone(state);
  if (next.phase !== 'conectar') return next;
  next.conectar.showCountHelper = !next.conectar.showCountHelper;
  return next;
}

export function serializeTabla1SceneState(state) {
  return {
    version: 1,
    phase: TABLA1_PHASES.includes(state?.phase) ? state.phase : 'repartir',
    status: state?.phase === 'celebrar' && state?.conectar?.completed ? 'correct' : 'pending',
    repartir: { baskets: [...(state?.repartir?.baskets || [1, 0, 0])], completed: Boolean(state?.repartir?.completed) },
    elegir: { selected: [...(state?.elegir?.selected || [])], status: state?.elegir?.status || 'idle', feedbackKey: state?.elegir?.feedbackKey || null, completed: Boolean(state?.elegir?.completed) },
    conectar: { wrongOption: state?.conectar?.wrongOption || null, showCountHelper: Boolean(state?.conectar?.showCountHelper), feedbackKey: state?.conectar?.feedbackKey || null, completed: Boolean(state?.conectar?.completed) }
  };
}

export function restoreTabla1SceneState(raw, configOverrides = {}) {
  const base = createTabla1SceneState(configOverrides);
  if (!raw || typeof raw !== 'object' || !TABLA1_PHASES.includes(raw.phase)) return base;
  const { groups, perGroup } = base.config.repartir;
  const baskets = Array.isArray(raw.repartir?.baskets) && raw.repartir.baskets.length === groups && raw.repartir.baskets.every((n) => Number.isInteger(n) && n >= 0 && n <= perGroup)
    ? [...raw.repartir.baskets]
    : base.repartir.baskets;
  const selected = Array.isArray(raw.elegir?.selected)
    ? [...new Set(raw.elegir.selected.filter((n) => Number.isInteger(n) && n >= 0 && n < base.config.elegir.totalChoices))]
    : [];
  const repartirCompleted = validateGroupDistribution(baskets, groups, perGroup).valid;
  const elegirCompleted = Boolean(raw.elegir?.completed && selected.length === base.config.elegir.targetGroups * base.config.elegir.perGroup);
  const conectarCompleted = Boolean(raw.conectar?.completed);
  let phase = raw.phase;
  if (phase === 'elegir' && !repartirCompleted) phase = 'repartir';
  if (phase === 'conectar' && !elegirCompleted) phase = repartirCompleted ? 'elegir' : 'repartir';
  if (phase === 'celebrar' && !conectarCompleted) phase = elegirCompleted ? 'conectar' : 'repartir';
  return {
    ...base,
    phase,
    repartir: { baskets, completed: repartirCompleted, highlight: null, hintKey: null },
    elegir: { selected, status: ['idle', 'under', 'over', 'ok'].includes(raw.elegir?.status) ? raw.elegir.status : 'idle', feedbackKey: raw.elegir?.feedbackKey || null, completed: elegirCompleted },
    conectar: { wrongOption: typeof raw.conectar?.wrongOption === 'string' ? raw.conectar.wrongOption : null, showCountHelper: Boolean(raw.conectar?.showCountHelper), feedbackKey: raw.conectar?.feedbackKey || null, completed: conectarCompleted }
  };
}

const BASKET_SVG = `<svg class="tabla1-basket-svg" viewBox="0 0 88 60" aria-hidden="true">
  <rect x="6" y="10" width="76" height="10" rx="5" fill="#c58a4b" stroke="#9e642d" stroke-width="2"/>
  <path d="M12 20 L76 20 L68 54 C67 57 64 58 61 58 L27 58 C24 58 21 57 20 54 Z" fill="#d9a15f" stroke="#9e642d" stroke-width="2"/>
  <line x1="28" y1="20" x2="31" y2="58" stroke="#9e642d" stroke-width="2"/>
  <line x1="44" y1="20" x2="44" y2="58" stroke="#9e642d" stroke-width="2"/>
  <line x1="60" y1="20" x2="57" y2="58" stroke="#9e642d" stroke-width="2"/>
  <line x1="15" y1="33" x2="73" y2="33" stroke="#9e642d" stroke-width="2"/>
  <line x1="18" y1="46" x2="70" y2="46" stroke="#9e642d" stroke-width="2"/>
</svg>`;

export function renderTabla1Scene(container, { initialState, translate = (_k, _p, fallback) => fallback, onStateChange = () => {}, onFinish = () => {}, onExit = () => {}, muted = true } = {}) {
  let state = restoreTabla1SceneState(initialState);
  const root = document.createElement('div');
  root.className = 'tabla1-scene';
  root.dataset.phase = state.phase;
  const svgOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgOverlay.classList.add('tabla1-connect-overlay');
  container.replaceChildren(root, svgOverlay);

  const t = (key, params, fallback) => translate(key, params || {}, fallback);

  const emit = (kind) => {
    root.dataset.phase = state.phase;
    onStateChange(serializeTabla1SceneState(state), kind);
  };

  function headerHtml(titleText, showFolaBesideTitle = true) {
    return `
      <div class="tabla1-topbar">
        <button type="button" class="tabla1-icon-btn" id="tabla1-close" aria-label="${t('adventure.tabla1.exit', {}, 'Volver después')}">✕</button>
        <span class="tabla1-sound-pill" aria-label="${muted ? t('accessibility.sound.status.off', {}, 'Sonido silenciado') : t('accessibility.sound.status.on', {}, 'Sonido activado')}">
          ${muted ? '🔇' : '🔊'}
        </span>
      </div>
      <div class="tabla1-header">
        <h3 class="tabla1-title">${titleText}</h3>
        ${showFolaBesideTitle ? '<img class="tabla1-fola" src="assets/mascot/normal.svg" alt="Fola" />' : ''}
      </div>
    `;
  }

  function render() {
    svgOverlay.innerHTML = '';
    root.dataset.phase = state.phase;

    if (state.phase === 'repartir') {
      const filled = state.repartir.baskets.reduce((s, n) => s + n, 0);
      const remaining = Math.max(0, state.config.repartir.groups * state.config.repartir.perGroup - filled);
      const hintText = state.repartir.completed
        ? t('adventure.tabla1.repartir.done', {}, '¡Listo! 3 grupos de 1')
        : state.repartir.hintKey ? t(state.repartir.hintKey, {}, 'Esa canasta ya tiene una. Ponla en una vacía.') : '';

      root.innerHTML = `
        ${headerHtml(t('adventure.tabla1.repartir.title', {}, 'Pon una en cada canasta'), true)}
        <p class="tabla1-feedback ${state.repartir.completed ? 'is-success' : ''}" id="tabla1-feedback" aria-live="polite">${hintText}</p>
        <div class="tabla1-body">
          <div class="tabla1-baskets-3" id="tabla1-baskets">
            ${state.repartir.baskets.map((count, idx) => `
              <button type="button" class="tabla1-basket-slot ${state.repartir.highlight === idx ? 'is-highlight' : ''}" data-tabla1-basket="${idx}" aria-label="${t('adventure.tabla1.basket.aria', { index: idx + 1 }, `Canasta ${idx + 1}`)}">
                <div class="tabla1-drop-circle ${count > 0 ? 'has-apple' : ''}">
                  ${count > 0 ? '<img src="assets/objects/manzana.svg" alt="" />' : ''}
                </div>
                ${BASKET_SVG}
              </button>
            `).join('')}
          </div>
          ${state.repartir.completed
            ? '<div class="tabla1-equation" id="tabla1-repartir-eq">3 × 1 = 3</div>'
            : `<div class="tabla1-apples-tray" id="tabla1-tray">
                ${Array.from({ length: remaining }, (_, i) => `
                  <button type="button" class="tabla1-apple-token" data-tabla1-token="${i}" aria-label="${t('adventure.tabla1.apple.token', { index: i + 1 }, `Manzana disponible ${i + 1}`)}">
                    <img src="assets/objects/manzana.svg" alt="" />
                  </button>
                `).join('')}
              </div>`
          }
        </div>
        <div class="tabla1-footer">
          ${state.repartir.completed ? `<button type="button" class="tabla1-primary-btn" id="tabla1-next-elegir">${t('adventure.continue', {}, 'Continuar')}</button>` : ''}
        </div>
      `;

      const place = (basketIdx, kind = 'repartir-place') => {
        const next = placeInBasket(state, basketIdx);
        state = next;
        emit(kind);
        render();
      };

      root.querySelectorAll('[data-tabla1-basket]').forEach((btn) => {
        btn.addEventListener('click', () => place(Number(btn.dataset.tabla1Basket)));
      });

      root.querySelectorAll('[data-tabla1-token]').forEach((token) => {
        let startX = 0; let startY = 0; let moved = false; let ghost = null; let pointerHandled = false;
        token.addEventListener('click', () => {
          if (pointerHandled) { pointerHandled = false; return; }
          place(-1);
        });
        token.addEventListener('pointerdown', (e) => {
          if (state.repartir.completed) return;
          startX = e.clientX; startY = e.clientY; moved = false; pointerHandled = false;
          const onMove = (ev) => {
            if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 8) {
              moved = true;
              ghost = token.cloneNode(true);
              ghost.classList.add('is-dragging');
              ghost.style.left = `${ev.clientX - 30}px`;
              ghost.style.top = `${ev.clientY - 30}px`;
              root.appendChild(ghost);
              token.style.opacity = '0.25';
            } else if (moved && ghost) {
              ghost.style.left = `${ev.clientX - 30}px`;
              ghost.style.top = `${ev.clientY - 30}px`;
            }
          };
          const cleanup = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onCancel);
            token.style.opacity = '1';
            if (ghost) { ghost.remove(); ghost = null; }
          };
          const onCancel = () => {
            cleanup();
            pointerHandled = false;
            render();
          };
          const onUp = (ev) => {
            cleanup();
            pointerHandled = true;
            if (!moved) { place(-1); return; }
            const el = document.elementFromPoint(ev.clientX, ev.clientY);
            const slot = el?.closest?.('[data-tabla1-basket]');
            if (slot) place(Number(slot.dataset.tabla1Basket));
            else render();
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
          window.addEventListener('pointercancel', onCancel);
        });
      });

      document.getElementById('tabla1-next-elegir')?.addEventListener('click', () => {
        state = advanceFromRepartir(state);
        emit('repartir-advance');
        render();
      });
    } else if (state.phase === 'elegir') {
      const selectedSet = new Set(state.elegir.selected);
      const count = selectedSet.size;
      const missingOne = state.elegir.status === 'under';
      const extraOne = state.elegir.status === 'over';
      const done = state.elegir.completed;
      const feedbackFallback = {
        'adventure.tabla1.elegir.missingone': 'Falta una canasta por llenar.',
        'adventure.tabla1.elegir.missingmany': `Faltan ${5 - count} manzanas.`,
        'adventure.tabla1.elegir.extraone': 'Sobra 1 manzana.',
        'adventure.tabla1.elegir.extramany': `Sobran ${count - 5} manzanas.`,
        'adventure.tabla1.elegir.correct': '¡Exacto! 5 manzanas para 5 canastas.'
      }[state.elegir.feedbackKey] || '';
      const feedbackText = state.elegir.feedbackKey
        ? t(state.elegir.feedbackKey, { missing: Math.max(0, 5 - count), extra: Math.max(0, count - 5) }, feedbackFallback)
        : '';

      root.innerHTML = `
        ${headerHtml(t('adventure.tabla1.elegir.title', {}, '¿Cuántas manzanas necesitas?'), true)}
        <p class="tabla1-feedback ${done ? 'is-success' : ''}" id="tabla1-feedback" aria-live="polite">${feedbackText}</p>
        <div class="tabla1-body">
          <div class="tabla1-baskets-5" id="tabla1-baskets-5">
            ${Array.from({ length: 5 }, (_, i) => {
              const showApple = done || (missingOne && i < count);
              const isMissing = missingOne && i >= count;
              return `<div class="tabla1-basket-card ${isMissing ? 'is-missing' : ''}">
                ${showApple ? '<img class="tabla1-mini-apple" src="assets/objects/manzana.svg" alt="" />' : ''}
                ${BASKET_SVG}
              </div>`;
            }).join('')}
          </div>
          ${done
            ? '<div class="tabla1-equation" id="tabla1-elegir-eq">5 × 1 = 5</div>'
            : `<div class="tabla1-apples-8" id="tabla1-apples-8">
                ${Array.from({ length: 8 }, (_, i) => {
                  const isSel = selectedSet.has(i);
                  const markExtra = extraOne && isSel && i === state.elegir.selected[state.elegir.selected.length - 1];
                  return `<button type="button" class="tabla1-apple-choice ${markExtra ? 'is-extra' : ''}" data-tabla1-choice="${i}" aria-pressed="${isSel ? 'true' : 'false'}" aria-label="${t('adventure.tabla1.apple.choice', { index: i + 1 }, `Manzana ${i + 1}`)}">
                    <span class="tabla1-check-badge" aria-hidden="true">✓</span>
                    <img src="assets/objects/manzana.svg" alt="" />
                  </button>`;
                }).join('')}
              </div>`
          }
        </div>
        <div class="tabla1-footer">
          <button type="button" class="tabla1-primary-btn" id="tabla1-elegir-submit">
            ${done ? t('adventure.continue', {}, 'Continuar') : t('adventure.tabla1.elegir.ready', {}, 'Listo')}
          </button>
        </div>
      `;

      root.querySelectorAll('[data-tabla1-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state = toggleElegirApple(state, Number(btn.dataset.tabla1Choice));
          emit('elegir-toggle');
          render();
        });
      });

      document.getElementById('tabla1-elegir-submit')?.addEventListener('click', () => {
        if (state.elegir.completed) {
          state = advanceFromElegir(state);
          emit('elegir-advance');
        } else {
          state = submitElegir(state);
          emit('elegir-submit');
        }
        render();
      });
    } else if (state.phase === 'conectar') {
      const feedbackText = state.conectar.feedbackKey
        ? t(state.conectar.feedbackKey, {}, 'Cuenta los platos: hay una manzana en cada plato.')
        : '';

      root.innerHTML = `
        ${headerHtml(t('adventure.tabla1.conectar.title', {}, 'Une con la operación'), true)}
        <p class="tabla1-feedback" id="tabla1-feedback" aria-live="polite">${feedbackText}</p>
        <div class="tabla1-body">
          <div class="tabla1-plates-4" id="tabla1-plates-4">
            ${Array.from({ length: 4 }, (_, i) => `
              <div class="tabla1-plate" aria-label="${t('adventure.tabla1.plate.aria', { index: i + 1 }, `Plato ${i + 1} con 1 manzana`)}">
                <div class="tabla1-plate-inner"><img src="assets/objects/manzana.svg" alt="" /></div>
                ${state.conectar.showCountHelper ? `<span class="tabla1-plate-badge">${i + 1}</span>` : ''}
              </div>
            `).join('')}
          </div>
          <div class="tabla1-connect-anchor">
            <button type="button" class="tabla1-connect-dot" id="tabla1-connect-dot" aria-pressed="false" aria-label="${t('adventure.tabla1.conectar.dot', {}, 'Punto para conectar con la operación')}"></button>
            <svg width="68" height="40" viewBox="0 0 68 40" aria-hidden="true" style="margin-top:-4px;">
              <path d="M34 4 Q32 22 16 34" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round"/>
              <path d="M23 35 L14 36 L17 27" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="tabla1-options-3" id="tabla1-options-3">
            ${state.config.conectar.options.map((op) => `
              <button type="button" class="tabla1-op-btn ${state.conectar.wrongOption === op ? 'is-wrong' : ''}" data-tabla1-op="${op}">${op}</button>
            `).join('')}
          </div>
        </div>
        <div class="tabla1-footer" style="align-items:center;">
          <button type="button" class="tabla1-helper-link" id="tabla1-helper-repartir">
            ${state.conectar.showCountHelper ? t('adventure.tabla1.conectar.hidehelper', {}, 'Ocultar conteo de platos') : t('adventure.tabla1.conectar.helper', {}, 'Repartir para comprobar')}
          </button>
        </div>
      `;

      const chooseOp = (op) => {
        state = submitConectarOption(state, op);
        emit(state.phase === 'celebrar' ? 'conectar-correct' : 'conectar-retry');
        render();
      };

      root.querySelectorAll('[data-tabla1-op]').forEach((btn) => {
        btn.addEventListener('click', () => chooseOp(btn.dataset.tabla1Op));
      });

      document.getElementById('tabla1-helper-repartir')?.addEventListener('click', () => {
        state = toggleConectarHelper(state);
        emit('conectar-helper');
        render();
      });

      const dot = document.getElementById('tabla1-connect-dot');
      let armed = false;
      dot?.addEventListener('click', () => {
        armed = !armed;
        dot.setAttribute('aria-pressed', armed ? 'true' : 'false');
      });

      dot?.addEventListener('pointerdown', (e) => {
        const rect = dot.getBoundingClientRect();
        const originX = rect.left + rect.width / 2;
        const originY = rect.top + rect.height / 2;
        let dragging = false;
        try { dot.setPointerCapture(e.pointerId); } catch {}
        const onMove = (ev) => {
          if (Math.hypot(ev.clientX - originX, ev.clientY - originY) > 6) {
            dragging = true;
            svgOverlay.innerHTML = `<line x1="${originX}" y1="${originY}" x2="${ev.clientX}" y2="${ev.clientY}" stroke="#1d4ed8" stroke-width="3.5" stroke-dasharray="6 5" stroke-linecap="round"/><circle cx="${ev.clientX}" cy="${ev.clientY}" r="5" fill="#1d4ed8"/>`;
          }
        };
        const cleanup = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onCancel);
          svgOverlay.innerHTML = '';
        };
        const onCancel = () => {
          cleanup();
        };
        const onUp = (ev) => {
          cleanup();
          if (!dragging) return;
          const el = document.elementFromPoint(ev.clientX, ev.clientY);
          const opt = el?.closest?.('[data-tabla1-op]');
          if (opt) chooseOp(opt.dataset.tabla1Op);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
      });
    } else {
      root.innerHTML = `
        ${headerHtml(t('adventure.tabla1.celebrar.title', {}, '¡Una para cada plato!'), false)}
        <p class="tabla1-celebrate-subtitle">${t('adventure.tabla1.celebrar.subtitle', {}, 'Pusiste una manzana en cada plato · 4 grupos de 1')}</p>
        <div class="tabla1-body">
          <div class="tabla1-plates-4">
            ${Array.from({ length: 4 }, (_, i) => `
              <div class="tabla1-plate" aria-label="${t('adventure.tabla1.plate.aria', { index: i + 1 }, `Plato ${i + 1} con 1 manzana`)}">
                ${i === 1 ? '<img class="tabla1-celebrate-fola" src="assets/mascot/celebrando.svg" alt="Fola" />' : ''}
                <div class="tabla1-plate-inner"><img src="assets/objects/manzana.svg" alt="" /></div>
              </div>
            `).join('')}
          </div>
          <div class="tabla1-equation" id="tabla1-celebrate-eq">4 × 1 = 4</div>
        </div>
        <div class="tabla1-footer">
          <button type="button" class="tabla1-primary-btn" id="tabla1-finish">${t('adventure.tabla1.celebrar.keepplaying', {}, 'Seguir jugando')}</button>
        </div>
      `;

      document.getElementById('tabla1-finish')?.addEventListener('click', () => {
        onFinish(serializeTabla1SceneState(state));
      });
    }

    document.getElementById('tabla1-close')?.addEventListener('click', () => onExit(serializeTabla1SceneState(state)));
  }

  render();
  return { getState: () => serializeTabla1SceneState(state) };
}
