import {createAdventurePrompt} from './adventure-prompt-view.js';

// The world supplies an evaluation; this module owns question/retry/correct
// presentation and the shared phase gates. Scene objects never draw these controls.
export function learningMoment(kind, status = 'pending', visualReady = false) {
  const correct = status === 'correct';
  const retry = status === 'error' || status === 'retry';
  return {
    kind, status: correct ? 'correct' : retry ? 'retry' : 'question',
    canChoose: kind === 'answer' && !correct,
    // Build Continue submits the arrangement; it never bypasses validation.
    canContinue: kind === 'answer' ? correct : kind === 'explain' ? visualReady : kind === 'build',
  };
}

export function resolveLearningEvent(moment, event, evaluate) {
  if (event?.type === 'continue') {
    if (!moment.canContinue) return null;
    return { type: moment.kind === 'build' ? 'check-arrangement' : 'advance' };
  }
  if (event?.type !== 'choose-answer' || !moment.canChoose) return null;
  return { type: 'answer-evaluated', value: event.value,
    status: evaluate(event.value) ? 'correct' : 'retry' };
}

export function renderLearningOptions({ values, moment, label, dataKey, onChoose, container }) {
  const group = container ?? document.createElement('div');
  group.classList.add('options-grid', 'adventure-options', 'learning-options');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  for (const value of values) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn-option';
    button.dataset[dataKey] = String(value);
    button.textContent = String(value);
    button.disabled = !moment.canChoose;
    button.addEventListener('click', () => {
      if (button.isConnected && moment.canChoose) onChoose(value);
    });
    group.append(button);
  }
  return group;
}

export function renderLearningFeedback(moment, { correct, retry, question = '' }) {
  const element = document.createElement('div');
  element.className = 'adventure-feedback';
  element.setAttribute('role', 'status');
  element.setAttribute('aria-live', 'polite');
  if (moment.status !== 'question') element.classList.add(moment.status === 'correct' ? 'feedback-success' : 'feedback-retry');
  element.textContent = { correct, retry, question }[moment.status];
  return element;
}

/** A stale activity never unlocks a newer one. Visual progression still works
 * when narration is disabled, unavailable or never resolves. */
export function waitForLearningMedia(start, {isCurrent, settle, timeout}) {
  let complete = false;
  const finish = () => {
    if (complete) return;
    complete = true;
    clearTimeout(watch);
    if (isCurrent()) settle();
  };
  let watch = setTimeout(finish, timeout);
  const follow = media => {
    if (complete || !media || !Number.isFinite(media.duration)) return;
    const remaining = (media.duration-(media.currentTime||0))/Math.max(0.1, Number(media.playbackRate)||1);
    clearTimeout(watch);
    watch=setTimeout(finish,Math.min(30000,Math.max(500,remaining*1000+900)));
  };
  try {
    const media = start(finish, follow);
    if (media?.then) media.then(result => { if (!result) finish(); }, finish);
    else if (!media) finish();
  } catch { finish(); }
}

export function renderLearningPrompt(moment, text, options = {}) {
  return createAdventurePrompt(text, {
    ...options,
    celebrating: moment.status === 'correct',
    thinking: moment.status === 'retry',
  });
}

export function setLearningContinue(button, moment) {
  button.disabled = !moment.canContinue;
  button.hidden = !moment.canContinue;
  return button;
}

export function renderLearningContinue({label, moment, onContinue, data = {}}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-primary btn-large learning-continue';
  button.textContent = label;
  Object.assign(button.dataset, data);
  button.addEventListener('click', () => {
    if (!button.isConnected) return;
    const event = resolveLearningEvent(moment, {type:'continue'});
    if (event) onContinue(event);
  });
  return setLearningContinue(button, moment);
}

export function renderLearningExit({label, onExit, data = {}}) {
  const link = document.createElement('a');
  link.className = 'btn btn-link learning-exit';
  link.href = '#mapa';
  link.textContent = label;
  Object.assign(link.dataset, data);
  link.addEventListener('click', event => {
    event.preventDefault();
    if (link.isConnected) onExit();
  });
  return link;
}

/** World supplies visual steps and recorded clips. The cadence, start signal,
 * and missing-audio pacing are the same for every automatically counted scene. */
export function runLearningCount({steps, getIndex, isCurrent, play, highlight, done}) {
  const next = () => {
    if (!isCurrent()) return;
    const step = steps[getIndex()];
    if (!step) { done(); return; }
    let painted = false;
    const show = () => {
      if (painted || !isCurrent()) return;
      painted = true;
      highlight(step);
    };
    waitForLearningMedia(onComplete => play(step, show, onComplete), {
      isCurrent, timeout: 3500,
      settle() {
        const audioStarted = painted;
        show();
        setTimeout(next, audioStarted ? 135 : 550);
      },
    });
  };
  next();
}
