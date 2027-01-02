export class OptionalAudio {
  constructor({ enabled = true, AudioCtor = globalThis.Audio } = {}) { this.enabled = enabled; this.AudioCtor = AudioCtor; this.current = null; }
  cancel() { this.current?.pause?.(); this.current = null; }
  play(src, fallbackText = '') {
    this.cancel();
    if (!this.enabled || !src || typeof this.AudioCtor !== 'function') return { played: false, fallbackText };
    try {
      const audio = new this.AudioCtor(src); this.current = audio;
      const result = audio.play?.();
      result?.catch?.(() => { this.current = null; });
      return { played: true, fallbackText };
    } catch { this.current = null; return { played: false, fallbackText }; }
  }
}
