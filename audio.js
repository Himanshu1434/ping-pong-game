/**
 * audio.js — Web Audio API sound manager for Brick Breaker Jungle
 * No external assets needed; all sounds generated via oscillators/noise.
 */
const audio = (() => {
  let ctx = null;
  let bgmGain = null;
  let bgmPlaying = false;
  let bgmTimer  = null;
  let melodyPos = 0;

  const state = {
    bgmEnabled: localStorage.getItem("bbBgmEnabled") !== "false",
    sfxEnabled: localStorage.getItem("bbSfxEnabled") !== "false",
    bgmVolume:  parseFloat(localStorage.getItem("bbBgmVolume") || "0.28"),
    sfxVolume:  parseFloat(localStorage.getItem("bbSfxVolume") || "0.55"),
  };

  function saveState() {
      localStorage.setItem("bbBgmEnabled", state.bgmEnabled);
      localStorage.setItem("bbSfxEnabled", state.sfxEnabled);
      localStorage.setItem("bbBgmVolume", state.bgmVolume);
      localStorage.setItem("bbSfxVolume", state.sfxVolume);
  }

  // ── Init (call on first user gesture) ────────────────────────────
  function init() {
    if (ctx) { ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }

  // ── BGM: Randomized Lofi / Soothing Nature Engines ─────────────────────
  const MOODS = [
      // Soothing Pentatonic (G3, A3, C4, D4, E4, G4...)
      { seq: [196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 329.63, 293.66], beat: 600, type: 'sine' },
      // Lofi Dorian (D3, F3, G3, A3, B3, C4...)
      { seq: [146.83, 174.61, 196.00, 220.00, 246.94, 261.63, 220.00, 174.61], beat: 750, type: 'triangle' },
      // Ambient Lydian (F3, G3, A3, B3, C4, D4...)
      { seq: [174.61, 196.00, 220.00, 246.94, 261.63, 293.66, 261.63, 196.00], beat: 850, type: 'sine' }
  ];
  let currentMood = MOODS[0];

  function playBGM() {
    if (!ctx || !state.bgmEnabled || document.hidden) return;
    stopBGM();
    currentMood = MOODS[Math.floor(Math.random() * MOODS.length)];
    bgmGain = ctx.createGain();
    bgmGain.gain.value = state.bgmVolume;
    bgmGain.connect(ctx.destination);
    bgmPlaying = true;
    tick();
  }

  function tick() {
    if (!bgmPlaying || document.hidden) return;
    const freq = currentMood.seq[melodyPos++ % currentMood.seq.length];
    const t    = ctx.currentTime;
    const dur  = currentMood.beat / 1000;

    // Soft melody (flute/EPiano vibe)
    const osc = ctx.createOscillator(), env = ctx.createGain();
    osc.type = currentMood.type; osc.frequency.value = freq;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.35, t + 0.1);
    env.gain.exponentialRampToValueAtTime(0.01, t + dur * 1.5);
    osc.connect(env); env.connect(bgmGain);
    osc.start(t); osc.stop(t + dur * 1.5);

    // Deep resonant lofi bass pad every 4 notes
    if (melodyPos % 4 === 0) {
      const b = ctx.createOscillator(), be = ctx.createGain();
      b.type = 'sine'; b.frequency.value = freq / 2;
      be.gain.setValueAtTime(0, t);
      be.gain.linearRampToValueAtTime(0.3, t + 0.8);
      be.gain.linearRampToValueAtTime(0, t + dur * 4);
      b.connect(be); be.connect(bgmGain);
      b.start(t); b.stop(t + dur * 4);
      
      // Lofi vinyl crackle / kick
      noise(0.1, 400, 0.4, bgmGain);
    }
    
    // Soft ambient wind noise randomly
    if (Math.random() < 0.3) {
      noise(3.0, 300, 0.1, bgmGain);
    }
    
    bgmTimer = setTimeout(tick, currentMood.beat);
  }

  function stopBGM() {
    bgmPlaying = false;
    clearTimeout(bgmTimer);
    if (bgmGain) { try { bgmGain.disconnect(); } catch(_) {} bgmGain = null; }
  }

  // ── SFX helpers ───────────────────────────────────────────────────
  function tone(freq, dur, type = 'sine', vol = 0.4, a = 0.01, d = 0.1) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * state.sfxVolume, t + a);
    g.gain.linearRampToValueAtTime(0, t + a + d);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur);
  }

  function noise(dur, filterHz = 1200, vol = 0.45, dest = null) {
    if (!ctx) return;
    const t    = ctx.currentTime;
    const rate = ctx.sampleRate;
    const buf  = ctx.createBuffer(1, rate * dur, rate);
    const d    = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++)
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 1.5);
    const src  = ctx.createBufferSource();
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = filterHz; filt.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.value = vol * state.sfxVolume;
    src.buffer = buf; src.connect(filt); filt.connect(g); g.connect(dest || ctx.destination);
    src.start(t);
  }

  // ── SFX library ───────────────────────────────────────────────────
  const sfx = {
    click()        { tone(700, 0.08, 'square',   0.22, 0.005, 0.07); },
    wallHit()      { tone(200, 0.07, 'sine',     0.18, 0.005, 0.06); },
    paddleHit()    { tone(320, 0.10, 'triangle', 0.35, 0.005, 0.09);
                     tone(460, 0.08, 'sine',     0.12, 0.010, 0.07); },
    brickBreak()   { noise(0.18, 1100, 0.5);
                     tone(190, 0.12, 'triangle', 0.28, 0.005, 0.10); },
    powerUp()      { [523,659,784,1047].forEach((f,i) =>
                       setTimeout(() => tone(f, 0.15, 'triangle', 0.28, 0.005, 0.12), i * 75)); },
    boom()         { noise(0.5,  120, 0.85);
                     tone(65,  0.45, 'sine',    0.5,  0.005, 0.40); },
    levelComplete(){ [523,659,784,1047].forEach((f,i) =>
                       setTimeout(() => tone(f, 0.20, 'square', 0.22, 0.01, 0.17), i * 110)); },
    win()          { [523,659,784,659,784,1047,1319].forEach((f,i) =>
                       setTimeout(() => tone(f, 0.25, 'triangle', 0.28, 0.01, 0.22), i * 140)); },
    gameOver()     { [392,349,330,262].forEach((f,i) =>
                       setTimeout(() => tone(f, 0.30, 'sawtooth', 0.20, 0.01, 0.25), i * 190)); },
  };

  function play(name) {
    if (!ctx || !state.sfxEnabled) return;
    try { (sfx[name] || (() => {}))(); } catch (_) {}
  }

  // ── Public API ────────────────────────────────────────────────────
  return {
    init, play, playBGM, stopBGM,

    get bgmEnabled()  { return state.bgmEnabled; },
    set bgmEnabled(v) { state.bgmEnabled = v; saveState(); if (!v) stopBGM(); else if (ctx) playBGM(); },

    get sfxEnabled()  { return state.sfxEnabled; },
    set sfxEnabled(v) { state.sfxEnabled = v; saveState(); },

    get bgmVolume()   { return state.bgmVolume; },
    set bgmVolume(v)  { state.bgmVolume = v; saveState(); if (bgmGain) bgmGain.gain.value = v; },

    get sfxVolume()   { return state.sfxVolume; },
    set sfxVolume(v)  { state.sfxVolume = v; saveState(); },
  };
})();

// Pause BGM automatically on tab switch or minimize
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        audio.stopBGM();
    } else {
        if (audio.bgmEnabled) audio.playBGM();
    }
});
