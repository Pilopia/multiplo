export function renderFrame(root, { title, operation, engine, onBack, onContinue, onSignal }) {
  root.innerHTML = `<main class="pilot-shell" data-scroll-mode="${operation.scrollMode}"><header class="pilot-header"><a href="#" class="back-link" data-action="back">${title.back}</a><span class="brand">Pilopia</span></header><section class="pilot-content" data-content-panel tabindex="0"><div class="phase" data-phase></div></section><div class="scroll-hint" data-scroll-hint aria-hidden="true">↕ ${title.scroll}</div><div class="continue-row"><button type="button" class="continue" data-action="continue" disabled>${title.continue}</button></div></main>`;
  const phase = root.querySelector('[data-phase]');
  const continueButton = root.querySelector('[data-action="continue"]');
  root.querySelector('[data-action="back"]').addEventListener('click', (event) => { event.preventDefault(); onBack?.(); });
  continueButton.addEventListener('click', () => onContinue?.());
  root.querySelector('[data-content-panel]').addEventListener('scroll', (event) => { root.querySelector('[data-scroll-hint]').hidden = event.target.scrollTop + event.target.clientHeight >= event.target.scrollHeight - 2; });
  engine.subscribe((snapshot) => {
    phase.innerHTML = '';
    const content = operation.textFor(snapshot.phase);
    const heading = document.createElement('h1'); heading.textContent = content; phase.append(heading);
    const art = document.createElement('img'); art.src = operation.assets.pig; art.alt = title.pig; art.className = 'pig'; phase.append(art);
    if (snapshot.phase === 'interaction' || snapshot.phase === 'correction') renderInteraction(phase, snapshot, onSignal, title);
    if (snapshot.phase === 'explanation' || snapshot.phase === 'count') renderApples(phase, snapshot, operation.assets.apple);
    if (snapshot.phase === 'question') renderQuestion(phase, snapshot, onSignal, title);
    if (snapshot.phase === 'feedback') phase.dataset.feedback = snapshot.state.status;
    continueButton.disabled = !snapshot.continueEnabled;
    continueButton.hidden = !['question', 'feedback'].includes(snapshot.phase) && !snapshot.continueEnabled;
    root.querySelector('[data-scroll-hint]').hidden = operation.scrollMode === 'none';
    root.dataset.phase = snapshot.phase;
    root.querySelector('.pilot-shell').dataset.phase = snapshot.phase;
    root.querySelector('.pilot-shell').dataset.apples = String(snapshot.state.apples ?? 0);
  });
}
function renderApples(parent, snapshot, src) { const row = document.createElement('div'); row.className = 'apples'; for (let i = 0; i < 4; i += 1) { const apple = document.createElement('img'); apple.src = src; apple.alt = ''; apple.dataset.count = String(i + 1); apple.classList.toggle('counted', snapshot.phase === 'count' && i < snapshot.state.count); row.append(apple); } parent.append(row); }
function renderInteraction(parent, snapshot, onSignal, title) {
  const row = document.createElement('div'); row.className = 'interaction';
  for (let i = 0; i < 4; i += 1) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'apple-token'; button.dataset.apple = String(i + 1);
    const selected = i < snapshot.state.apples; button.textContent = selected ? '🍎' : '＋'; button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', `${title.apple} ${i + 1}${selected ? ' (colocada)' : ''}`);
    button.disabled = snapshot.state.status === 'correct';
    button.addEventListener('click', () => {
      const next = selected ? snapshot.state.apples - 1 : Math.max(snapshot.state.apples, i + 1);
      onSignal({ type: 'edit', patch: { apples: Math.max(0, Math.min(4, next)), count: 0 } });
    }); row.append(button);
  }
  const check = document.createElement('button'); check.type = 'button'; check.dataset.action = 'check'; check.textContent = title.check;
  check.addEventListener('click', () => onSignal({ type: 'correct' })); row.append(check);
  if (snapshot.state.status === 'error') { const retry = document.createElement('p'); retry.className = 'feedback-error'; retry.textContent = title.retry; parent.append(retry); }
  parent.append(row);
}
function renderQuestion(parent, snapshot, onSignal, title) { const options = document.createElement('div'); options.className = 'answers'; for (const value of [3, 4, 5]) { const button = document.createElement('button'); button.type = 'button'; button.dataset.answer = String(value); button.textContent = String(value); button.addEventListener('click', () => onSignal(value === 4 ? { type: 'correct' } : { type: 'incorrect' })); options.append(button); } if (snapshot.state.status === 'error') { const retry = document.createElement('p'); retry.className = 'feedback-error'; retry.textContent = title.retry; parent.append(retry); } parent.append(options); }
