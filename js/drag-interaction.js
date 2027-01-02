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
    if (gesture.active || event.isPrimary === false || (event.button !== undefined && event.button !== 0)) return;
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
  const onPointerCancel = (event) => { if (gesture.active && (pointerId === null || event.pointerId === pointerId)) clear(true); };
  root.addEventListener('pointerdown', onPointerDown);
  root.addEventListener('pointermove', onPointerMove);
  root.addEventListener('pointerup', onPointerUp);
  root.addEventListener('pointercancel', onPointerCancel);
  root.addEventListener('lostpointercapture', onPointerCancel);
  return () => {
    root.removeEventListener('pointerdown', onPointerDown);
    root.removeEventListener('pointermove', onPointerMove);
    root.removeEventListener('pointerup', onPointerUp);
    root.removeEventListener('pointercancel', onPointerCancel);
    root.removeEventListener('lostpointercapture', onPointerCancel);
    clear();
  };
}

/** Touch browsers do not consistently implement native HTML drag-and-drop. */
export function bindTouchDrop(source, { root, targetSelector, onDrop }) {
  let active = null;
  let suppressClick = false;
  const down = event => {
    if (!event.isPrimary || !['touch', 'pen'].includes(event.pointerType) || event.button !== 0) return;
    suppressClick = false;
    active = { id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null };
    source.setPointerCapture?.(event.pointerId);
  };
  const move = event => {
    if (active?.id !== event.pointerId) return;
    if (!active.ghost && Math.hypot(event.clientX-active.x,event.clientY-active.y)>7) {
      active.ghost = source.querySelector('svg')?.cloneNode(true) ?? document.createElement('span');
      active.ghost.classList.add('mm-drag-ghost');
      active.ghost.setAttribute('aria-hidden','true');
      document.body.append(active.ghost);
      suppressClick = true;
    }
    if (active.ghost) {
      active.ghost.style.left = event.clientX+'px';
      active.ghost.style.top = event.clientY+'px';
    }
  };
  const finish = (event, cancel) => {
    if (active?.id !== event.pointerId) return;
    const dragged = Boolean(active.ghost);
    active.ghost?.remove();active = null;
    if (cancel || !dragged) return;
    const target = document.elementFromPoint(event.clientX,event.clientY)?.closest(targetSelector);
    if (target && root.contains(target)) onDrop(target);
  };
  // A pen can also initiate native HTML dragging, which steals pointerup.
  // Keep ownership with the active touch/pen gesture; mouse dragging is native.
  source.addEventListener('dragstart',event=>{if(active)event.preventDefault();});
  source.addEventListener('pointerdown',down);
  source.addEventListener('pointermove',move);
  source.addEventListener('pointerup',event=>finish(event,false));
  source.addEventListener('pointercancel',event=>finish(event,true));
  source.addEventListener('lostpointercapture',event=>finish(event,true));
  source.addEventListener('click',event=>{
    if(!suppressClick||event.detail===0)return;
    suppressClick=false;event.preventDefault();event.stopImmediatePropagation();
  },true);
  return () => {
    if(!active)return;
    const {id,ghost}=active;active=null;ghost?.remove();
    if(source.hasPointerCapture?.(id))source.releasePointerCapture?.(id);
  };
}
