// audioSynth: every sound is synthesized with WebAudio — keypad beeps, the
// padlock clunk, oven whoosh, and the market bell. No audio files, no network.

export const audioSynth = {
  context: null,
  ensureContext() {
    if (!this.context && typeof globalThis.AudioContext === "function") {
      this.context = new globalThis.AudioContext();
    }
    if (this.context?.state === "suspended") this.context.resume();
    return this.context;
  },
  tone(freq, seconds, type = "sine", gain = 0.08, when = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const start = ctx.currentTime + when;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(amp).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds);
  },
  keypadBeep() { this.tone(880, 0.09, "square", 0.03); },
  lockClunk() { this.tone(140, 0.18, "triangle", 0.12); this.tone(90, 0.25, "sine", 0.1, 0.05); },
  deniedBuzz() { this.tone(180, 0.22, "sawtooth", 0.05); },
  clueChime() { this.tone(660, 0.16, "sine", 0.06); this.tone(990, 0.22, "sine", 0.05, 0.1); },
  ovenWhoosh() { this.tone(220, 0.5, "triangle", 0.07); this.tone(330, 0.6, "sine", 0.05, 0.12); },
  marketBell() {
    for (let i = 0; i < 3; i += 1) {
      this.tone(523, 1.1, "sine", 0.1, i * 0.55);
      this.tone(784, 0.9, "sine", 0.05, i * 0.55);
    }
  },
};
