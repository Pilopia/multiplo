export const ROUND_PHASES = Object.freeze(['instruction', 'repeat', 'interaction', 'correction', 'explanation', 'count', 'question', 'feedback']);

export class RoundEngine {
  constructor(operation, { audio = null } = {}) {
    this.operation = operation;
    this.audio = audio;
    this.phaseIndex = 0;
    this.state = operation.initialState();
    this.continueEnabled = true;
    this.lastSignal = null;
    this.listeners = new Set();
  }
  get phase() { return ROUND_PHASES[this.phaseIndex]; }
  get snapshot() { return Object.freeze({ phase: this.phase, phaseIndex: this.phaseIndex, state: this.state, continueEnabled: this.continueEnabled, lastSignal: this.lastSignal }); }
  subscribe(listener) { this.listeners.add(listener); listener(this.snapshot); return () => this.listeners.delete(listener); }
  emit() { for (const listener of this.listeners) listener(this.snapshot); }
  signal(signal) {
    this.lastSignal = signal;
    if (signal.type === 'edit') {
      this.state = { ...this.state, ...signal.patch, status: 'editing' };
      this.continueEnabled = false;
    }
    if (signal.type === 'incorrect') {
      this.state = { ...this.state, status: 'error' };
      this.continueEnabled = false;
    }
    if (signal.type === 'correct') {
      const expected = this.operation.expectedState?.(this.phase, this.state) ?? true;
      if (!expected) {
        this.state = { ...this.state, status: 'error' };
        this.continueEnabled = false;
      } else {
        this.state = { ...this.state, ...signal.patch, status: 'correct' };
        this.continueEnabled = true;
      }
    }
    if (signal.type === 'visual-complete') this.continueEnabled = true;
    this.emit();
  }
  async advance() {
    if (!this.continueEnabled) return false;
    if (this.phase === 'count' && this.state.count < this.state.apples) {
      this.state = { ...this.state, count: this.state.count + 1 };
      this.lastSignal = { type: 'count-step', count: this.state.count };
      this.emit();
      return true;
    }
    this.audio?.cancel();
    if (this.phaseIndex >= ROUND_PHASES.length - 1) return false;
    this.phaseIndex += 1;
    this.continueEnabled = !['interaction', 'question'].includes(this.phase);
    this.lastSignal = { type: 'phase', phase: this.phase };
    this.emit();
    this.audio?.play(this.operation.audioFor(this.phase), this.operation.textFor(this.phase));
    return true;
  }
}
