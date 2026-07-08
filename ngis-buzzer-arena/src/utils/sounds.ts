// Real-time sound synthesis using the Web Audio API (100% offline-capable, ultra-low latency)

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === "undefined") return null;
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch (e) {
    console.warn("Web Audio API is not supported or was blocked by the browser", e);
    return null;
  }
}

export const setSoundEnabled = (enabled: boolean) => {
  soundEnabled = enabled;
};

export const playClick = () => {
  try {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch (e) {
    console.error("Error playing click sound:", e);
  }
};

export const playBuzzer = () => {
  try {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = "sawtooth";
    osc1.frequency.setValueAtTime(176, ctx.currentTime); // F3 approx
    osc1.frequency.linearRampToValueAtTime(170, ctx.currentTime + 0.5);

    osc2.type = "square";
    osc2.frequency.setValueAtTime(178, ctx.currentTime); // slightly detuned for richness
    osc2.frequency.linearRampToValueAtTime(172, ctx.currentTime + 0.5);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(700, ctx.currentTime);
    filter.Q.setValueAtTime(3, ctx.currentTime);

    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.5);
    osc2.stop(ctx.currentTime + 0.5);
  } catch (e) {
    console.error("Error playing buzzer sound:", e);
  }
};

export const playCountdown = () => {
  try {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note

    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch (e) {
    console.error("Error playing countdown sound:", e);
  }
};

export const playVictory = () => {
  try {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const playNote = (freq: number, startOffset: number, duration: number) => {
      try {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = "triangle";
        osc1.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

        osc2.type = "sine";
        osc2.frequency.setValueAtTime(freq * 1.005, ctx.currentTime + startOffset); // chorus effect

        gain.gain.setValueAtTime(0, ctx.currentTime + startOffset);
        gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + startOffset + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(ctx.currentTime + startOffset);
        osc2.start(ctx.currentTime + startOffset);
        osc1.stop(ctx.currentTime + startOffset + duration);
        osc2.stop(ctx.currentTime + startOffset + duration);
      } catch (err) {}
    };

    // Play a beautiful ascending Google-ish major arpeggio
    const now = 0;
    playNote(261.63, now, 0.35); // C4
    playNote(329.63, now + 0.1, 0.35); // E4
    playNote(392.00, now + 0.2, 0.35); // G4
    playNote(523.25, now + 0.3, 0.6); // C5
    playNote(659.25, now + 0.4, 0.7); // E5
  } catch (e) {
    console.error("Error playing victory sound:", e);
  }
};
