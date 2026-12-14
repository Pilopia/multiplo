/**
 * Adaptador pequeño para gestos de puntero. El gesto no muta el modelo: solo
 * entrega source/target cuando termina sobre un destino válido.
 */
export function createDragGestureState() {
  return { active: false, source: null, target: null };
}

export function beginDrag(state, source) {
  if (!state || !source) return state;
  return { active: true, source, target: null };
}

export function updateDrag(state, target) {
  if (!state?.active) return state;
  return { ...state, target: target || null };
}

export function cancelDrag(state) {
  return { ...(state || createDragGestureState()), active: false, source: null, target: null };
}

export function finishDrag(state) {
  if (!state?.active || !state.source || !state.target) return { state: cancelDrag(state), committed: false };
  return { state: cancelDrag(state), committed: true, source: state.source, target: state.target };
}

/** Attach a pointer drag without replacing keyboard, touch or click controls. */
export function attachPointerDrag(root, { sourceSelector, targetSelector, onDrop, onCancel } = {}) {
  if (!root || !sourceSelector || !targetSelector) return () => {};
  let gesture = createDragGestureState();
  let pointerId = null;

  const clear = (cancelled = false) => {
    if (gesture.source) gesture.source.removeAttribute('aria-grabbed');
    root.classList.remove('is-dragging');
    gesture = cancelDrag(gesture);
    pointerId = null;
    if (cancelled) onCancel?.();
  };
  const onPointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const source = event.target.closest?.(sourceSelector);
    if (!source || !root.contains(source)) return;
    pointerId = event.pointerId ?? null;
    gesture = beginDrag(gesture, source);
    source.setAttribute('aria-grabbed', 'true');
    root.classList.add('is-dragging');
    source.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (!gesture.active || (pointerId !== null && event.pointerId !== pointerId)) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest?.(targetSelector);
    gesture = updateDrag(gesture, target && root.contains(target) ? target : null);
  };
  const onPointerUp = (event) => {
    if (!gesture.active || (pointerId !== null && event.pointerId !== pointerId)) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest?.(targetSelector);
    gesture = updateDrag(gesture, target && root.contains(target) ? target : null);
    const result = finishDrag(gesture);
    const source = result.source;
    clear(false);
    if (result.committed) onDrop?.(source, result.target);
    else onCancel?.();
  };
  const onPointerCancel = () => { if (gesture.active) clear(true); };
  root.addEventListener('pointerdown', onPointerDown);
  root.addEventListener('pointermove', onPointerMove);
  root.addEventListener('pointerup', onPointerUp);
  root.addEventListener('pointercancel', onPointerCancel);
  return () => {
    root.removeEventListener('pointerdown', onPointerDown);
    root.removeEventListener('pointermove', onPointerMove);
    root.removeEventListener('pointerup', onPointerUp);
    root.removeEventListener('pointercancel', onPointerCancel);
    clear();
  };
}
