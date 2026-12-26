// Procedural Web Audio sound effects (completely offline, safe in headless Chrome).
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try {
          ctx = new AC();
        } catch {
          return null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freqStart, freqEnd, duration, type, gainPeak, delay = 0) {
    const ac = ensureContext();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function noiseBurst(duration, gainPeak, filterHz) {
    const ac = ensureContext();
    if (!ac) return;
    const len = Math.max(128, Math.floor(ac.sampleRate * duration));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterHz;
    filter.Q.value = 1.2;
    const gain = ac.createGain();
    gain.gain.value = gainPeak;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start();
  }

  return {
    unlock() {
      ensureContext();
    },
    setMuted(next) {
      muted = !!next;
    },
    isMuted() {
      return muted;
    },
    swing(combo = 0) {
      noiseBurst(0.11, 0.09, 900 + combo * 240);
      tone(290 + combo * 55, 110, 0.11, 'triangle', 0.06);
    },
    hit(crit = false) {
      noiseBurst(0.08, crit ? 0.16 : 0.11, crit ? 1400 : 720);
      tone(crit ? 190 : 145, 48, 0.14, 'sawtooth', crit ? 0.11 : 0.08);
      if (crit) tone(660, 440, 0.18, 'triangle', 0.06, 0.02);
    },
    nova() {
      tone(160, 620, 0.18, 'sine', 0.11);
      tone(520, 140, 0.42, 'triangle', 0.12, 0.08);
      noiseBurst(0.26, 0.1, 1800);
    },
    block() {
      tone(520, 210, 0.09, 'square', 0.05);
      tone(980, 640, 0.12, 'sine', 0.05);
    },
    loot(kind = 'gold') {
      if (kind === 'relic') {
        tone(523, 784, 0.16, 'sine', 0.08);
        tone(784, 1046, 0.24, 'triangle', 0.07, 0.09);
      } else if (kind === 'key') {
        tone(880, 1320, 0.18, 'triangle', 0.08);
      } else if (kind === 'potion') {
        tone(420, 680, 0.18, 'sine', 0.08);
      } else {
        tone(960, 1420, 0.09, 'sine', 0.05);
      }
    },
    hurt() {
      tone(130, 52, 0.18, 'sawtooth', 0.12);
    },
    gateOpen() {
      tone(90, 55, 0.36, 'sawtooth', 0.09);
      noiseBurst(0.32, 0.1, 320);
    },
    heal() {
      tone(392, 587, 0.22, 'sine', 0.08);
      tone(587, 880, 0.32, 'sine', 0.07, 0.1);
    },
  };
}
