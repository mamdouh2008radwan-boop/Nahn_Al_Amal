(function (window) {
  'use strict';

  let audioCtx = null;
  let musicPlaying = false;
  let musicNodes = [];
  let masterMusicGain = null;
  let sfxEnabled = true;
  let musicVolume = 0.22;

  function ensureContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Synthesize gentle Alpha-wave / NEOM ambient focus pad (zero external files!)
  function startFocusMusic() {
    const ctx = ensureContext();
    if (!ctx || musicPlaying) return;

    masterMusicGain = ctx.createGain();
    masterMusicGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterMusicGain.gain.exponentialRampToValueAtTime(Math.max(0.01, musicVolume * 0.16), ctx.currentTime + 2.2);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(520, ctx.currentTime);
    lowpass.Q.setValueAtTime(1.2, ctx.currentTime);

    lowpass.connect(masterMusicGain);
    masterMusicGain.connect(ctx.destination);

    // Warm Cmaj9 ambient drone + gentle 10Hz Alpha binaural shimmer
    const freqs = [130.81, 196.0, 246.94, 293.66, 329.63];
    musicNodes = [masterMusicGain, lowpass];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f + (idx === 1 ? 0.4 : 0), ctx.currentTime);
      gain.gain.setValueAtTime(idx === 0 ? 0.28 : 0.12, ctx.currentTime);

      // Slow breathing LFO
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.09 + idx * 0.03, ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.04, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);

      osc.connect(gain);
      gain.connect(lowpass);

      osc.start();
      lfo.start();
      musicNodes.push(osc, gain, lfo, lfoGain);
    });

    musicPlaying = true;
  }

  function stopFocusMusic() {
    if (!musicPlaying || !audioCtx) return;
    try {
      if (masterMusicGain) {
        masterMusicGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterMusicGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
      }
      setTimeout(() => {
        musicNodes.forEach((n) => {
          try { if (n.stop) n.stop(); } catch (_) {}
          try { if (n.disconnect) n.disconnect(); } catch (_) {}
        });
        musicNodes = [];
        masterMusicGain = null;
      }, 550);
    } catch (_) {}
    musicPlaying = false;
  }

  function playTone(freq, duration, type = 'sine', vol = 0.12, delay = 0) {
    if (!sfxEnabled) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  const AudioEngine = {
    toggleMusic() {
      if (musicPlaying) stopFocusMusic();
      else startFocusMusic();
      return musicPlaying;
    },
    isMusicPlaying: () => musicPlaying,
    setMusicVolume(pct) {
      musicVolume = Math.max(0, Math.min(1, Number(pct) / 100));
      if (musicPlaying && masterMusicGain && audioCtx) {
        masterMusicGain.gain.setTargetAtTime(Math.max(0.001, musicVolume * 0.16), audioCtx.currentTime, 0.15);
      }
    },
    setSfxEnabled(flag) { sfxEnabled = !!flag; },
    isSfxEnabled: () => sfxEnabled,

    playClick() { playTone(540, 0.06, 'sine', 0.05); },
    playFlip() { playTone(380, 0.09, 'triangle', 0.06); playTone(560, 0.08, 'sine', 0.05, 0.04); },
    playCorrect() {
      playTone(523.25, 0.14, 'sine', 0.11, 0);
      playTone(659.25, 0.18, 'sine', 0.11, 0.08);
    },
    playWrong() {
      playTone(230, 0.18, 'triangle', 0.1, 0);
      playTone(185, 0.22, 'triangle', 0.09, 0.1);
    },
    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.28, 'sine', 0.12, i * 0.11));
    },

    speak(text, lang = 'en-GB', rate = 0.96) {
      if (!('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(String(text || ''));
        utter.lang = lang;
        utter.rate = rate;
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase().slice(0, 5)))
          || voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2)));
        if (preferred) utter.voice = preferred;
        window.speechSynthesis.speak(utter);
      } catch (_) {}
    }
  };

  window.NAHN_AUDIO = AudioEngine;
})(window);
