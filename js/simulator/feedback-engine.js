/**
 * ============================================================================
 * SMART BLIND STICK — WEB AUDIO API BUZZER & HAPTIC ENGINE
 * (js/simulator/feedback-engine.js)
 * ============================================================================
 * Implements Spec §10 & §11:
 *  - Audio only plays after explicit user interaction ("Enable Audio")
 *  - Mute & Volume controls
 *  - Distinct acoustic patterns for SAFE, WARNING, DANGER, and SENSOR ERROR
 * ============================================================================
 */
(function () {
  window.SBS = window.SBS || {};

  const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  let audioEnabled = false;
  let volume = 0.25; // Safe moderate default volume (0.0 to 1.0)
  let currentPattern = 'OFF';
  let timerId = null;
  let diagToggle = false;

  const isSupported = Boolean(AudioCtxClass);

  function initContext() {
    if (!isSupported) return false;
    if (!audioCtx) {
      audioCtx = new AudioCtxClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return true;
  }

  function playTone(freqHz, durationMs, waveType) {
    if (!audioEnabled || !initContext()) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = waveType || 'square';
      osc.frequency.setValueAtTime(freqHz, audioCtx.currentTime);

      const now = audioCtx.currentTime;
      const durSec = durationMs / 1000;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.35), now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durSec);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + durSec + 0.02);
    } catch (e) {
      console.warn('Web Audio API playTone error:', e);
    }
  }

  function scheduleLoop(pattern) {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    currentPattern = pattern;

    if (!audioEnabled || pattern === 'OFF' || pattern === 'FAILED') {
      return;
    }

    if (pattern === 'SLOW_BEEP') {
      // WARNING: Short beep (820 Hz, 110 ms) at slow 750 ms interval
      playTone(820, 110, 'triangle');
      timerId = setInterval(() => {
        if (audioEnabled && currentPattern === 'SLOW_BEEP') {
          playTone(820, 110, 'triangle');
        }
      }, 750);
    } else if (pattern === 'FAST_BEEP') {
      // DANGER: Fast consistent beep (1280 Hz, 85 ms) at 240 ms interval
      playTone(1280, 85, 'square');
      timerId = setInterval(() => {
        if (audioEnabled && currentPattern === 'FAST_BEEP') {
          playTone(1280, 85, 'square');
        }
      }, 240);
    } else if (pattern === 'DIAGNOSTIC_BEEP') {
      // SENSOR ERROR / DEGRADED: Distinct alternating low diagnostic double-tone
      playTone(440, 140, 'sawtooth');
      timerId = setInterval(() => {
        if (audioEnabled && currentPattern === 'DIAGNOSTIC_BEEP') {
          diagToggle = !diagToggle;
          playTone(diagToggle ? 330 : 440, 150, 'sawtooth');
        }
      }, 650);
    }
  }

  function setAudioEnabled(enabled) {
    if (!isSupported) {
      audioEnabled = false;
      return false;
    }
    audioEnabled = Boolean(enabled);
    if (audioEnabled) {
      initContext();
      const st = window.SBS.Store ? window.SBS.Store.getState() : null;
      const activePattern = st && st.sim && st.sim.computed ? st.sim.computed.buzzer.pattern : 'OFF';
      scheduleLoop(activePattern);
      // Play confirmation chirp if currently SAFE so user knows audio works
      if (activePattern === 'OFF') {
        playTone(960, 70, 'sine');
      }
    } else {
      scheduleLoop('OFF');
    }

    if (window.SBS.Store) {
      window.SBS.Store.recomputeAll();
    }
    return audioEnabled;
  }

  function setVolume(val) {
    volume = Math.max(0, Math.min(1, Number(val)));
  }

  // Subscribe to Store to update buzzer pattern reactively
  if (window.SBS.Store) {
    window.SBS.Store.subscribe((st) => {
      const simRunning = st.sim.running && !st.sim.restartStage;
      const desiredPattern = (st.mode === 'SIMULATED' && simRunning && st.sim.computed.buzzer.active)
        ? st.sim.computed.buzzer.pattern
        : 'OFF';

      if (desiredPattern !== currentPattern) {
        scheduleLoop(desiredPattern);
      }
    });
  }

  window.SBS.Feedback = {
    isSupported: () => isSupported,
    isAudioEnabled: () => audioEnabled,
    getVolume: () => volume,
    setAudioEnabled,
    setVolume,
    testBeep: () => {
      if (!audioEnabled) setAudioEnabled(true);
      playTone(1046, 120, 'sine');
    }
  };
})();
