export function createSoundSystem() {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      return ctx;
    } catch {
      return null;
    }
  }

  function playTone(freq, duration, type = "sine", gainVal = 0.06, endFreq = null) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    isEnabled() {
      return enabled;
    },

    toggle() {
      enabled = !enabled;
      if (enabled) {
        this.playClick();
      }
      return enabled;
    },

    playClick() {
      playTone(520, 0.06, "triangle", 0.05, 380);
    },

    playSelect() {
      playTone(440, 0.08, "sine", 0.05, 580);
    },

    playRigging() {
      playTone(260, 0.05, "triangle", 0.03, 290);
    },

    playBallastReverse() {
      playTone(140, 0.14, "sine", 0.07, 90);
    },

    playConveyorReverse() {
      playTone(210, 0.16, "square", 0.04, 150);
    },

    playTargetReached() {
      playTone(587.33, 0.14, "sine", 0.05, 783.99);
    },

    playWin() {
      playTone(523.25, 0.14, "sine", 0.06);
      setTimeout(() => playTone(659.25, 0.14, "sine", 0.06), 110);
      setTimeout(() => playTone(783.99, 0.24, "sine", 0.07), 220);
    },

    playLose() {
      playTone(300, 0.18, "sawtooth", 0.04, 210);
      setTimeout(() => playTone(200, 0.28, "sawtooth", 0.04, 130), 160);
    }
  };
}
