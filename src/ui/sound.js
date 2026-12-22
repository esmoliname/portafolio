/**
 * src/ui/sound.js — Global singleton Web Audio synthesizer (PS5 / DualSense aesthetic).
 * Shares a single AudioContext across the 3D mechanical keyboard and global UI SFX,
 * with safe resume() inside try/catch, pagehide-only teardown, rate-limiting,
 * and synchronized mute state across navbar, keyboard HUD, and command palette.
 */

let audioCtx = null;
let isMuted = false;
let lifecycleBound = false;
const listeners = new Set();

const lastPlayedAt = {
  tick: 0,
  whoosh: 0,
  chime: 0,
  click: 0,
};

function bindLifecycle() {
  if (lifecycleBound || typeof window === 'undefined') return;
  lifecycleBound = true;
  window.addEventListener('pagehide', () => {
    if (audioCtx && typeof audioCtx.close === 'function') {
      try {
        audioCtx.close();
      } catch {
        void 0;
      }
      audioCtx = null;
    }
  });
}

function getAudioContext() {
  if (isMuted || typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  bindLifecycle();

  try {
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      try {
        const res = audioCtx.resume();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch {
        return null;
      }
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function canPlay(channel, minGapMs) {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - lastPlayedAt[channel] < minGapMs) return false;
  lastPlayedAt[channel] = now;
  return true;
}

function notifyListeners() {
  for (const fn of listeners) {
    try {
      fn(isMuted);
    } catch {
      void 0;
    }
  }
}

/**
 * Subscribe to mute state changes. Returns an unsubscribe function.
 * @param {(muted: boolean) => void} listener
 * @returns {() => void}
 */
export function onSoundStateChange(listener) {
  if (typeof listener !== 'function') return () => {};
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * @returns {boolean}
 */
export function isSoundMuted() {
  return isMuted;
}

/**
 * @param {boolean} muted
 */
export function setSoundMuted(muted) {
  const next = Boolean(muted);
  if (next === isMuted) return isMuted;
  isMuted = next;
  notifyListeners();
  return isMuted;
}

/**
 * Toggle global mute state and play a soft confirmation tick when unmuting.
 * @returns {boolean} New muted state
 */
export function toggleSoundMute() {
  isMuted = !isMuted;
  notifyListeners();
  if (!isMuted) {
    playTick(2);
  }
  return isMuted;
}

/**
 * Tactile mechanical switch click (used by the 3D keyboard).
 * @param {number} pitchOffset
 * @param {boolean} [forceMuted]
 */
export function playMechanicalClick(pitchOffset = 0, forceMuted = false) {
  if (forceMuted || isMuted) return;
  if (!canPlay('click', 32)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 185 + (Math.abs(pitchOffset) % 5) * 14;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.042);

    oscGain.gain.setValueAtTime(0.085, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);

    const bufferSize = Math.floor(ctx.sampleRate * 0.018);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400 + (Math.abs(pitchOffset) % 4) * 220, now);
    filter.Q.setValueAtTime(1.4, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.07, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.02);
  } catch {
    return;
  }
}

/**
 * Crystalline PS5-inspired UI focus/filter tick (rate-limited, ultra-subtle).
 * @param {number} [pitchOffset]
 */
export function playTick(pitchOffset = 0) {
  if (isMuted || !canPlay('tick', 68)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const startFreq = 1320 + (Math.abs(pitchOffset) % 6) * 55;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 0.78, now + 0.028);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.034);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.038);
  } catch {
    return;
  }
}

/**
 * Soft filtered air-whoosh for opening/closing overlays (⌘K palette, modals).
 * @param {'open'|'close'} [direction]
 */
export function playWhoosh(direction = 'open') {
  if (isMuted || !canPlay('whoosh', 110)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const duration = direction === 'open' ? 0.13 : 0.1;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.2, now);
    if (direction === 'open') {
      filter.frequency.setValueAtTime(340, now);
      filter.frequency.exponentialRampToValueAtTime(1260, now + duration);
    } else {
      filter.frequency.setValueAtTime(1080, now);
      filter.frequency.exponentialRampToValueAtTime(290, now + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.036, now + duration * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.01);
  } catch {
    return;
  }
}

/**
 * Clean two-tone crystalline confirmation chime (copy email, contact submit, gamepad connect).
 */
export function playChime() {
  if (isMuted || !canPlay('chime', 220)) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [
      { freq: 880, offset: 0, dur: 0.12 },
      { freq: 1318.5, offset: 0.055, dur: 0.16 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + note.offset;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.038, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + note.dur + 0.01);
    }
  } catch {
    return;
  }
}
