/**
 * Shared Angular control boundary. Legacy scene modules use this only as a
 * presentation port; the Angular service supplies the implementation and the
 * non-Angular server keeps the same semantic fallback for reference captures.
 */
export function sharedAction(label, onActivate, options = {}) {
  const factory = globalThis.__multiploAngularSharedControls?.action;
  if (document.documentElement.dataset.angularCandidate === 'true' && typeof factory !== 'function') throw new Error('Angular shared action registry is not available');
  if (typeof factory === 'function') return factory(label, onActivate, options);
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  if (options.className) button.className = options.className;
  if (options.ariaLabel) button.setAttribute('aria-label', options.ariaLabel);
  if (options.data) Object.assign(button.dataset, options.data);
  button.disabled = Boolean(options.disabled);
  button.addEventListener('click', onActivate);
  return button;
}

export function sharedInstruction(text, options = {}) {
  const factory = globalThis.__multiploAngularSharedControls?.instruction;
  if (document.documentElement.dataset.angularCandidate === 'true' && typeof factory !== 'function') throw new Error('Angular shared instruction registry is not available');
  if (typeof factory === 'function') return factory(text, options);
  const p = document.createElement('p'); p.textContent = text; if (options.className) p.className = options.className; if (options.elementId) p.id = options.elementId; return p;
}

export function sharedAnswer(value, label, onChoose, options = {}) {
  const factory = globalThis.__multiploAngularSharedControls?.answer;
  if (document.documentElement.dataset.angularCandidate === 'true' && typeof factory !== 'function') throw new Error('Angular shared answer registry is not available');
  if (typeof factory === 'function') return factory(value, label, onChoose, options);
  const button = sharedAction(label, () => onChoose(value), options); button.dataset.answer = String(value); return button;
}

export function sharedFeedback(message, state = 'idle', options = {}) {
  const factory = globalThis.__multiploAngularSharedControls?.feedback;
  if (document.documentElement.dataset.angularCandidate === 'true' && typeof factory !== 'function') throw new Error('Angular shared feedback registry is not available');
  if (typeof factory === 'function') return factory(message, state, options);
  const p = document.createElement('p'); p.textContent = message; if (options.className) p.className = options.className; return p;
}

export function sharedWorld(world) {
  const root = document.documentElement;
  const worlds = root.dataset.angularSharedWorlds ? root.dataset.angularSharedWorlds.split(',') : [];
  if (!worlds.includes(world)) worlds.push(world);
  root.dataset.angularSharedWorlds = worlds.join(',');
}
