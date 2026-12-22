/**
 * src/keyboard3d.js — Interactive 3D Mechanical Keyboard (Three.js),
 * DualSense-inspired hardware lighting, matte frosted keycaps with under-key LED glow,
 * engraved hotkey micro-legends, spring bounce physics, luminous shockwave rings,
 * spatial floor grid, arrow-key matrix navigation, stylized Bongo Cat easter egg,
 * singleton Web Audio synth, prefers-reduced-motion support, and shortcut guards.
 */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { KEYBOARD_SKILLS } from './data/portfolio.js';

let audioCtx = null;

const SKILL_GLOW_MAP = {
  JS: '#f59e0b',
  TS: '#38bdf8',
  HTML: '#f97316',
  CSS: '#a78bfa',
  VUE: '#10b981',
  REACT: '#38bdf8',
  NEXT: '#e2e8f0',
  TW: '#22d3ee',
  '3JS': '#a78bfa',
  LVL: '#f43f5e',
  PY: '#facc15',
  FAPI: '#10b981',
  AI: '#a855f7',
  SQL: '#38bdf8',
  SUPA: '#22c55e',
  GIT: '#fb923c',
  GH: '#c084fc',
  DCK: '#3b82f6',
  LNX: '#facc15',
  VCL: '#f8fafc',
};

function getSkillGlowHex(skill) {
  return SKILL_GLOW_MAP[skill.code] || skill.bg || '#8b5cf6';
}

function hexToRgbString(hex) {
  const color = new THREE.Color(hex);
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  return `${r}, ${g}, ${b}`;
}

/**
 * Guard for single-key shortcuts: ignores form controls, contentEditable,
 * modifier combinations (Ctrl/Meta/Alt), and any open overlay (modal/palette).
 * @param {KeyboardEvent} event
 * @returns {boolean}
 */
export function shouldIgnoreShortcut(event) {
  if (!event) return true;
  const target = event.target;
  if (target && target instanceof Element) {
    const tag = target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
      return true;
    }
  }
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return true;
  }
  if (typeof document !== 'undefined' && document.body?.dataset?.overlayOpen === 'true') {
    return true;
  }
  return false;
}

/**
 * Synthetic mechanical switch click using a singleton AudioContext.
 * Calls resume() inside try/catch; AudioContext is closed only on pagehide.
 * @param {number} pitchOffset
 * @param {boolean} isMuted
 */
export function playMechanicalClick(pitchOffset = 0, isMuted = false) {
  if (isMuted || typeof window === 'undefined') return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  try {
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      try {
        const res = audioCtx.resume();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch {
        return;
      }
    }

    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.type = 'triangle';
    const baseFreq = 185 + (pitchOffset % 5) * 14;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.042);

    oscGain.gain.setValueAtTime(0.09, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.05);

    const bufferSize = Math.floor(audioCtx.sampleRate * 0.018);
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400 + (pitchOffset % 4) * 220, now);
    filter.Q.setValueAtTime(1.4, now);

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.075, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    noise.start(now);
    noise.stop(now + 0.02);
  } catch {
    return;
  }
}

function createStageFloorTexture(maxAnisotropy) {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Subtle dark obsidian sheen
  const baseGrad = ctx.createRadialGradient(half, half, 40, half, half, half);
  baseGrad.addColorStop(0, 'rgba(26, 30, 48, 0.55)');
  baseGrad.addColorStop(0.45, 'rgba(13, 15, 24, 0.34)');
  baseGrad.addColorStop(1, 'rgba(5, 5, 7, 0)');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // DualSense dual-tone floor reflection (electric blue left, violet right)
  const blueWash = ctx.createRadialGradient(size * 0.3, size * 0.45, 16, size * 0.3, size * 0.45, size * 0.36);
  blueWash.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
  blueWash.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = blueWash;
  ctx.fillRect(0, 0, size, size);

  const violetWash = ctx.createRadialGradient(size * 0.72, size * 0.52, 16, size * 0.72, size * 0.52, size * 0.38);
  violetWash.addColorStop(0, 'rgba(139, 92, 246, 0.14)');
  violetWash.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = violetWash;
  ctx.fillRect(0, 0, size, size);

  // Crisp spatial micro-grid
  const step = 48;
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
  ctx.beginPath();
  for (let i = 0; i <= size; i += step) {
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
  }
  ctx.stroke();

  // Accent crosshairs through center
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.18)';
  ctx.beginPath();
  ctx.moveTo(half, 0);
  ctx.lineTo(half, size);
  ctx.moveTo(0, half);
  ctx.lineTo(size, half);
  ctx.stroke();

  // Radial vignette alpha mask so plane never shows hard outer borders
  ctx.globalCompositeOperation = 'destination-in';
  const maskGrad = ctx.createRadialGradient(half, half, size * 0.1, half, half, half);
  maskGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  maskGrad.addColorStop(0.54, 'rgba(255, 255, 255, 0.58)');
  maskGrad.addColorStop(0.84, 'rgba(255, 255, 255, 0.12)');
  maskGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = maskGrad;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = 'source-over';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 42, half, half, half);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.58, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createRadialGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 12, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.38, 'rgba(255, 255, 255, 0.62)');
  grad.addColorStop(0.72, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createKeyTexture(skill, maxAnisotropy, labelOverride) {
  const size = 512;
  const label = labelOverride || skill.code;
  const glowHex = getSkillGlowHex(skill);
  const glowRgb = hexToRgbString(glowHex);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Matte / frosted dark obsidian keycap base
  const capGrad = ctx.createRadialGradient(size * 0.34, size * 0.24, 18, size * 0.5, size * 0.54, size * 0.76);
  capGrad.addColorStop(0, '#222634');
  capGrad.addColorStop(0.45, '#151822');
  capGrad.addColorStop(1, '#0c0e15');
  ctx.fillStyle = capGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle ambient LED bleed from bottom edge of keycap
  const underTint = ctx.createRadialGradient(size * 0.5, size * 0.92, 24, size * 0.5, size * 0.84, size * 0.62);
  underTint.addColorStop(0, `rgba(${glowRgb}, 0.24)`);
  underTint.addColorStop(0.55, `rgba(${glowRgb}, 0.08)`);
  underTint.addColorStop(1, `rgba(${glowRgb}, 0)`);
  ctx.fillStyle = underTint;
  ctx.fillRect(0, 0, size, size);

  // Subtle recessed dish + hairline bevel rim
  ctx.strokeStyle = `rgba(${glowRgb}, 0.24)`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(24, 24, size - 48, size - 48, 56);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(30, 30, size - 60, size - 60, 50);
  ctx.stroke();

  // Laser-etched physical hotkey micro-legend in top-left safe area
  ctx.save();
  ctx.font = '600 42px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(226, 232, 240, 0.56)';
  ctx.fillText(skill.hotkey.toUpperCase(), 62, 74);

  // Micro LED status pip in top-right safe corner
  ctx.fillStyle = `rgba(${glowRgb}, 0.85)`;
  ctx.shadowColor = glowHex;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(size - 74, 72, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp centered technology icon / logo
  const darkCutout = '#141722';
  const cx = size / 2;
  const cy = size / 2 + 16;

  ctx.save();
  ctx.fillStyle = glowHex;
  ctx.strokeStyle = glowHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = `rgba(${glowRgb}, 0.35)`;
  ctx.shadowBlur = 18;

  switch (skill.icon) {
    case 'vue': {
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.moveTo(cx - 118, cy - 88);
      ctx.lineTo(cx, cy + 114);
      ctx.lineTo(cx + 118, cy - 88);
      ctx.lineTo(cx + 68, cy - 88);
      ctx.lineTo(cx, cy + 32);
      ctx.lineTo(cx - 68, cy - 88);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#a7f3d0';
      ctx.beginPath();
      ctx.moveTo(cx - 68, cy - 88);
      ctx.lineTo(cx, cy + 32);
      ctx.lineTo(cx + 68, cy - 88);
      ctx.lineTo(cx + 34, cy - 88);
      ctx.lineTo(cx, cy - 28);
      ctx.lineTo(cx - 34, cy - 88);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'react': {
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = '#38bdf8';
      ctx.lineWidth = 15;
      for (let i = 0; i < 3; i += 1) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, 134, 50, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 23, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'next': {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(cx, cy, 120, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 48, cy + 58);
      ctx.lineTo(cx - 48, cy - 58);
      ctx.lineTo(cx + 64, cy + 78);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 48, cy + 16);
      ctx.lineTo(cx + 48, cy - 58);
      ctx.stroke();
      break;
    }
    case 'tailwind': {
      ctx.fillStyle = '#38bdf8';
      const drawWave = (ox, oy) => {
        ctx.beginPath();
        ctx.moveTo(ox - 104, oy + 10);
        ctx.bezierCurveTo(ox - 70, oy - 50, ox - 18, oy - 50, ox + 10, oy - 7);
        ctx.bezierCurveTo(ox + 36, oy + 36, ox + 82, oy + 36, ox + 106, oy - 16);
        ctx.bezierCurveTo(ox + 72, oy + 50, ox + 20, oy + 50, ox - 8, oy + 7);
        ctx.bezierCurveTo(ox - 34, oy - 36, ox - 80, oy - 36, ox - 104, oy + 10);
        ctx.closePath();
        ctx.fill();
      };
      drawWave(cx, cy - 36);
      drawWave(cx, cy + 38);
      break;
    }
    case 'threejs': {
      ctx.strokeStyle = '#e2e8f0';
      ctx.fillStyle = '#c4b5fd';
      ctx.lineWidth = 13;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 118);
      ctx.lineTo(cx + 112, cy + 80);
      ctx.lineTo(cx - 112, cy + 80);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 56, cy - 18);
      ctx.lineTo(cx + 56, cy - 18);
      ctx.lineTo(cx, cy + 80);
      ctx.closePath();
      ctx.stroke();
      ctx.font = '800 50px Inter, system-ui, sans-serif';
      ctx.fillText('3JS', cx, cy + 132);
      break;
    }
    case 'laravel': {
      ctx.strokeStyle = '#fb7185';
      ctx.fillStyle = '#fda4af';
      ctx.lineWidth = 14;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 94, cy - 96);
      ctx.lineTo(cx - 94, cy + 56);
      ctx.lineTo(cx + 10, cy + 110);
      ctx.lineTo(cx + 98, cy + 56);
      ctx.lineTo(cx + 98, cy - 22);
      ctx.lineTo(cx + 10, cy - 64);
      ctx.lineTo(cx - 42, cy - 36);
      ctx.stroke();
      ctx.font = '900 62px Inter, system-ui, sans-serif';
      ctx.fillText('LVL', cx - 6, cy + 14);
      break;
    }
    case 'python': {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(cx - 64, cy - 110, 128, 96, 40);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(cx - 64, cy - 2, 128, 96, 40);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = darkCutout;
      ctx.beginPath();
      ctx.arc(cx - 24, cy - 80, 11, 0, Math.PI * 2);
      ctx.arc(cx + 24, cy + 64, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = '900 48px Inter, system-ui, sans-serif';
      ctx.fillText('PY', cx, cy + 134);
      break;
    }
    case 'fastapi': {
      ctx.strokeStyle = '#34d399';
      ctx.fillStyle = '#34d399';
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.arc(cx, cy - 16, 98, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 16, cy - 82);
      ctx.lineTo(cx - 38, cy - 10);
      ctx.lineTo(cx + 5, cy - 10);
      ctx.lineTo(cx - 16, cy + 54);
      ctx.lineTo(cx + 40, cy - 20);
      ctx.lineTo(cx - 4, cy - 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#a7f3d0';
      ctx.font = '900 52px Inter, system-ui, sans-serif';
      ctx.fillText('FAPI', cx, cy + 126);
      break;
    }
    case 'ai': {
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 116);
      ctx.quadraticCurveTo(cx + 15, cy - 28, cx + 102, cy - 14);
      ctx.quadraticCurveTo(cx + 15, cy, cx, cy + 88);
      ctx.quadraticCurveTo(cx - 15, cy, cx - 102, cy - 14);
      ctx.quadraticCurveTo(cx - 15, cy - 28, cx, cy - 116);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f3e8ff';
      ctx.font = '900 62px Inter, system-ui, sans-serif';
      ctx.fillText(label, cx, cy + 128);
      break;
    }
    case 'sql': {
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = '#bae6fd';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 72, 86, 28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 86, cy - 72);
      ctx.lineTo(cx - 86, cy + 62);
      ctx.ellipse(cx, cy + 62, 86, 28, 0, Math.PI, 0, true);
      ctx.lineTo(cx + 86, cy - 72);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy - 6, 86, 28, 0, 0, Math.PI);
      ctx.stroke();
      ctx.font = '900 60px Inter, system-ui, sans-serif';
      ctx.fillText('SQL', cx, cy + 128);
      break;
    }
    case 'supabase': {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(cx + 10, cy - 112);
      ctx.lineTo(cx - 84, cy + 8);
      ctx.lineTo(cx - 5, cy + 8);
      ctx.lineTo(cx - 18, cy + 86);
      ctx.lineTo(cx + 84, cy - 26);
      ctx.lineTo(cx + 5, cy - 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#bbf7d0';
      ctx.font = '900 50px Inter, system-ui, sans-serif';
      ctx.fillText('SUPA', cx, cy + 130);
      break;
    }
    case 'git': {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.roundRect(-96, -96, 192, 192, 28);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = darkCutout;
      ctx.fillStyle = darkCutout;
      ctx.lineWidth = 19;
      ctx.beginPath();
      ctx.moveTo(-38, -96);
      ctx.lineTo(-38, 48);
      ctx.moveTo(-38, -24);
      ctx.lineTo(36, 46);
      ctx.stroke();
      [
        [-38, -24],
        [-38, 48],
        [36, 46],
      ].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 20, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      break;
    }
    case 'github': {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(cx, cy + 4, 108, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = darkCutout;
      ctx.beginPath();
      ctx.arc(cx, cy + 14, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 54, cy - 18);
      ctx.lineTo(cx - 60, cy - 68);
      ctx.lineTo(cx - 20, cy - 38);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 54, cy - 18);
      ctx.lineTo(cx + 60, cy - 68);
      ctx.lineTo(cx + 20, cy - 38);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 22, cy + 54, 44, 64);
      break;
    }
    case 'docker': {
      ctx.fillStyle = '#38bdf8';
      const box = 34;
      const gap = 7;
      const sx = cx - 82;
      const sy = cy - 58;
      [
        [1, 0],
        [2, 0],
        [0, 1],
        [1, 1],
        [2, 1],
        [3, 1],
      ].forEach(([gx, gy]) => {
        ctx.fillRect(sx + gx * (box + gap), sy + gy * (box + gap), box, box);
      });
      ctx.beginPath();
      ctx.moveTo(cx - 116, cy + 24);
      ctx.lineTo(cx + 82, cy + 24);
      ctx.quadraticCurveTo(cx + 110, cy + 24, cx + 128, cy - 6);
      ctx.quadraticCurveTo(cx + 142, cy + 28, cx + 114, cy + 58);
      ctx.quadraticCurveTo(cx + 66, cy + 108, cx - 18, cy + 108);
      ctx.quadraticCurveTo(cx - 114, cy + 108, cx - 116, cy + 24);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = darkCutout;
      ctx.beginPath();
      ctx.arc(cx - 62, cy + 56, 9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'linux': {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 22, 74, 96, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(cx, cy - 66, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(cx - 19, cy - 72, 14, 19, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 19, cy - 72, 14, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(cx - 17, cy - 70, 6, 0, Math.PI * 2);
      ctx.arc(cx + 17, cy - 70, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 50);
      ctx.lineTo(cx + 24, cy - 50);
      ctx.lineTo(cx, cy - 26);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - 48, cy + 114, 30, 15, -0.2, 0, Math.PI * 2);
      ctx.ellipse(cx + 48, cy + 114, 30, 15, 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'vercel': {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 104);
      ctx.lineTo(cx + 116, cy + 74);
      ctx.lineTo(cx - 116, cy + 74);
      ctx.closePath();
      ctx.fill();
      ctx.font = '900 50px Inter, system-ui, sans-serif';
      ctx.fillText('VCL', cx, cy + 126);
      break;
    }
    default: {
      const fontSize = label.length >= 4 ? 108 : label.length === 3 ? 132 : 162;
      ctx.fillStyle = glowHex;
      ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.fillText(label, cx, cy + 6);
      break;
    }
  }

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createBongoCatTexture() {
  const w = 512;
  const h = 360;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Soft shaded pearl-silver fur gradient so it blends under studio/rim lights
  const furGrad = ctx.createLinearGradient(0, 62, 0, 344);
  furGrad.addColorStop(0, '#eef2f8');
  furGrad.addColorStop(0.68, '#d8dfec');
  furGrad.addColorStop(1, '#b6c0d4');

  ctx.fillStyle = furGrad;
  ctx.strokeStyle = '#1f2333';
  ctx.lineWidth = 10;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(116, 198);
  ctx.lineTo(138, 68);
  ctx.lineTo(208, 136);
  ctx.quadraticCurveTo(256, 122, 304, 136);
  ctx.lineTo(374, 68);
  ctx.lineTo(396, 198);
  ctx.quadraticCurveTo(420, 276, 398, 326);
  ctx.quadraticCurveTo(256, 348, 114, 326);
  ctx.quadraticCurveTo(92, 276, 116, 198);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner ears (soft pastel rose)
  ctx.fillStyle = '#f9a8d4';
  ctx.beginPath();
  ctx.moveTo(140, 166);
  ctx.lineTo(152, 102);
  ctx.lineTo(192, 144);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(372, 166);
  ctx.lineTo(360, 102);
  ctx.lineTo(320, 144);
  ctx.closePath();
  ctx.fill();

  // Eyes with tiny specular catchlights
  ctx.fillStyle = '#141722';
  ctx.beginPath();
  ctx.arc(204, 218, 14, 0, Math.PI * 2);
  ctx.arc(308, 218, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(199, 213, 4.2, 0, Math.PI * 2);
  ctx.arc(303, 213, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = '#1f2333';
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(234, 244);
  ctx.quadraticCurveTo(245, 260, 256, 244);
  ctx.quadraticCurveTo(267, 260, 278, 244);
  ctx.stroke();

  // Whiskers
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(31, 35, 51, 0.78)';
  ctx.beginPath();
  ctx.moveTo(148, 226);
  ctx.lineTo(100, 218);
  ctx.moveTo(148, 246);
  ctx.lineTo(98, 252);
  ctx.moveTo(364, 226);
  ctx.lineTo(412, 218);
  ctx.moveTo(364, 246);
  ctx.lineTo(414, 252);
  ctx.stroke();

  // Soft bottom fade mask so the silhouette settles softly over the bezel
  ctx.globalCompositeOperation = 'destination-in';
  const fadeGrad = ctx.createLinearGradient(0, 286, 0, 344);
  fadeGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  fadeGrad.addColorStop(0.7, 'rgba(255, 255, 255, 0.72)');
  fadeGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = fadeGrad;
  ctx.fillRect(0, 286, w, 74);
  ctx.fillStyle = 'rgba(255, 255, 255, 1)';
  ctx.fillRect(0, 0, w, 286);
  ctx.globalCompositeOperation = 'source-over';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createPawTexture() {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#1f2333';
  ctx.lineWidth = 9;

  ctx.beginPath();
  ctx.ellipse(96, 102, 52, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f9a8d4';
  ctx.beginPath();
  ctx.ellipse(96, 114, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  [
    [72, 84],
    [96, 76],
    [120, 84],
  ].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 8.5, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Initialize the 3D mechanical keyboard stage and bind HUD, audio, and specialty cards.
 * @param {{
 *   stageEl: HTMLElement,
 *   canvas: HTMLCanvasElement,
 *   hudEl: HTMLElement,
 *   hudBadgeEl: HTMLElement,
 *   hudNameEl: HTMLElement,
 *   hudDescEl: HTMLElement,
 *   hudHotkeyEl: HTMLElement|null,
 *   soundToggleBtn: HTMLButtonElement,
 *   soundIconOn: Element,
 *   soundIconOff: Element,
 *   soundLabel: HTMLElement,
 *   getDict: () => Record<string, any>,
 *   onHighlightSpecialty?: (index: number|null) => void,
 *   onAudioToggle?: (muted: boolean) => void
 * }} opts
 */
export function initKeyboard3D(opts) {
  const {
    stageEl,
    canvas,
    hudEl,
    hudBadgeEl,
    hudNameEl,
    hudDescEl,
    hudHotkeyEl,
    soundToggleBtn,
    soundIconOn,
    soundIconOff,
    soundLabel,
    getDict,
    onHighlightSpecialty,
    onAudioToggle,
  } = opts;

  if (!stageEl || !canvas) {
    return {
      syncLanguage: () => {},
      toggleMute: () => false,
      isMuted: () => false,
      focusSpecialty: () => {},
    };
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;
  reducedMotionQuery.addEventListener('change', (e) => {
    prefersReducedMotion = e.matches;
    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    }
  });

  let isMuted = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 5.75, 9.95);
  camera.lookAt(0, -0.1, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  // ── Studio + DualSense Rim Lighting Rig ────────────────────────────────────
  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x07080e, 0.6));
  scene.add(new THREE.AmbientLight(0xe2e8f0, 0.24));

  const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.85);
  keyLight.position.set(3.5, 11, 7.5);
  scene.add(keyLight);

  // DualSense Electric Blue Rim Light (left contour)
  const blueRimLight = new THREE.DirectionalLight(0x38bdf8, 2.45);
  blueRimLight.position.set(-8.2, 3.8, -4.6);
  scene.add(blueRimLight);

  const blueEdgeSpot = new THREE.PointLight(0x3b82f6, 3.2, 14, 1.5);
  blueEdgeSpot.position.set(-4.3, 0.9, 1.5);
  scene.add(blueEdgeSpot);

  // DualSense Violet Rim Light (right contour)
  const violetRimLight = new THREE.DirectionalLight(0x8b5cf6, 2.45);
  violetRimLight.position.set(8.2, 4.1, -4.6);
  scene.add(violetRimLight);

  const violetEdgeSpot = new THREE.PointLight(0x8b5cf6, 3.0, 14, 1.5);
  violetEdgeSpot.position.set(4.3, 0.9, -1.2);
  scene.add(violetEdgeSpot);

  // ── Spatial Floor Grid (Anchors Keyboard Without Hard Box Borders) ─────────
  const floorTex = createStageFloorTexture(maxAnisotropy);
  const floorGeometry = new THREE.PlaneGeometry(18.5, 13.5);
  const floorMaterial = new THREE.MeshStandardMaterial({
    map: floorTex,
    transparent: true,
    roughness: 0.34,
    metalness: 0.55,
    depthWrite: false,
  });
  const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, -1.04, 0.2);
  scene.add(floorMesh);

  // ── Keyboard Hardware Assembly ─────────────────────────────────────────────
  const keyboardGroup = new THREE.Group();
  keyboardGroup.position.set(0, -0.32, 0);
  keyboardGroup.rotation.set(0.24, -0.24, -0.045);
  scene.add(keyboardGroup);

  // Soft contact shadow grounded below the anodized chassis
  const shadowTex = createContactShadowTexture();
  const shadowGeometry = new THREE.PlaneGeometry(7.8, 6.4);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeometry, shadowMaterial);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, -0.33, 0.05);
  keyboardGroup.add(shadowMesh);

  // Dynamic accent light that tracks the active key
  const activeAccentLight = new THREE.PointLight(0x38bdf8, 1.5, 9.5, 1.6);
  activeAccentLight.position.set(0, 1.35, 0);
  keyboardGroup.add(activeAccentLight);

  // Anodized DualSense obsidian chassis
  const baseGeometry = new RoundedBoxGeometry(6.28, 0.52, 5.06, 5, 0.19);
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: 0x0f121a,
    roughness: 0.27,
    metalness: 0.64,
  });
  const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial);
  keyboardGroup.add(baseMesh);

  // Recessed matte switch plate so under-key LEDs read cleanly
  const plateGeometry = new RoundedBoxGeometry(5.86, 0.06, 4.66, 3, 0.03);
  const plateMaterial = new THREE.MeshStandardMaterial({
    color: 0x07080d,
    roughness: 0.72,
    metalness: 0.28,
  });
  const plateMesh = new THREE.Mesh(plateGeometry, plateMaterial);
  plateMesh.position.set(0, 0.24, 0);
  keyboardGroup.add(plateMesh);

  // Subtle DualSense side light-bar accent strips (electric blue left, violet right)
  const stripGeometry = new THREE.BoxGeometry(0.05, 0.055, 4.05);
  const leftStripMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.78,
  });
  const rightStripMat = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.78,
  });
  const leftStrip = new THREE.Mesh(stripGeometry, leftStripMat);
  leftStrip.position.set(-3.13, 0.08, 0);
  keyboardGroup.add(leftStrip);

  const rightStrip = new THREE.Mesh(stripGeometry, rightStripMat);
  rightStrip.position.set(3.13, 0.08, 0);
  keyboardGroup.add(rightStrip);

  // ── 20 Frosted Matte Keycaps + Under-Key LED Glow Diffusers ────────────────
  const keyGeometry = new RoundedBoxGeometry(1.0, 0.6, 1.0, 6, 0.15);
  const underGlowTex = createRadialGlowTexture();
  const underGlowGeo = new THREE.PlaneGeometry(1.26, 1.26);
  const baseKeyY = 0.42;
  const spacing = 1.16;

  const keys = [];
  const keyMeshMap = new Map();
  const hotkeyMap = new Map();

  KEYBOARD_SKILLS.forEach((skill, index) => {
    const col = index % 5;
    const row = Math.floor(index / 5);
    const x = (col - 2) * spacing;
    const z = (row - 1.5) * spacing;
    const glowHex = getSkillGlowHex(skill);
    const glowColor = new THREE.Color(glowHex);
    const glowRgb = hexToRgbString(glowHex);

    const sideMat = new THREE.MeshStandardMaterial({
      color: 0x161923,
      roughness: 0.48,
      metalness: 0.24,
      emissive: glowColor.clone(),
      emissiveIntensity: 0.08,
    });
    const initialLabel = getDict().skills.keyLabels?.[skill.code] || skill.code;
    const topMat = new THREE.MeshStandardMaterial({
      map: createKeyTexture(skill, maxAnisotropy, initialLabel),
      roughness: 0.42,
      metalness: 0.14,
      emissive: glowColor.clone(),
      emissiveIntensity: 0.03,
    });

    const mesh = new THREE.Mesh(keyGeometry, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
    mesh.position.set(x, baseKeyY, z);
    keyboardGroup.add(mesh);

    // Under-key LED glow plane
    const underGlowMat = new THREE.MeshBasicMaterial({
      map: underGlowTex,
      color: glowColor.clone(),
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const underGlowMesh = new THREE.Mesh(underGlowGeo, underGlowMat);
    underGlowMesh.rotation.x = -Math.PI / 2;
    underGlowMesh.position.set(x, 0.275, z);
    keyboardGroup.add(underGlowMesh);

    const entry = {
      skill,
      index,
      row,
      col,
      x,
      z,
      glowHex,
      glowColor,
      glowRgb,
      mesh,
      topMat,
      sideMat,
      underGlowMesh,
      underGlowMat,
      baseY: baseKeyY,
      offsetY: 0,
      velocityY: 0,
      pressFlash: 0,
      renderedLabel: initialLabel,
    };
    keys.push(entry);
    keyMeshMap.set(mesh, entry);
    hotkeyMap.set(skill.hotkey, entry);
  });

  // ── Expanding Luminous Shockwave Ring Pool ─────────────────────────────────
  const shockwaveGeo = new THREE.RingGeometry(0.36, 0.48, 40);
  const shockwaves = [];
  for (let i = 0; i < 6; i += 1) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(shockwaveGeo, mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.282, 0);
    ring.visible = false;
    keyboardGroup.add(ring);
    shockwaves.push({ mesh: ring, mat, active: false, age: 0, duration: 0.56 });
  }
  let nextShockwaveIdx = 0;

  function spawnShockwave(entry) {
    if (prefersReducedMotion || !entry) return;
    const sw = shockwaves[nextShockwaveIdx];
    nextShockwaveIdx = (nextShockwaveIdx + 1) % shockwaves.length;
    sw.active = true;
    sw.age = 0;
    sw.mat.color.copy(entry.glowColor);
    sw.mat.opacity = 0.82;
    sw.mesh.position.set(entry.x, 0.282, entry.z);
    sw.mesh.scale.setScalar(0.55);
    sw.mesh.visible = true;
  }

  // ── Stylized Scene-Lit Bongo Cat Easter Egg (Tucked Cleanly Behind Bezel) ──
  const bongoGroup = new THREE.Group();
  bongoGroup.position.set(0, 0.34, -2.74);
  bongoGroup.rotation.x = -0.12;
  keyboardGroup.add(bongoGroup);

  const catHeadMat = new THREE.MeshStandardMaterial({
    map: createBongoCatTexture(),
    transparent: true,
    opacity: 0.96,
    roughness: 0.62,
    metalness: 0.08,
    emissive: new THREE.Color(0x1e1b4b),
    emissiveIntensity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
    alphaTest: 0.02,
  });
  const catHead = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 1.18), catHeadMat);
  catHead.position.set(0, 0.64, -0.06);
  bongoGroup.add(catHead);

  const pawTex = createPawTexture();
  const leftPawMat = new THREE.MeshStandardMaterial({
    map: pawTex,
    transparent: true,
    opacity: 0.96,
    roughness: 0.58,
    metalness: 0.08,
    emissive: new THREE.Color(0x1e1b4b),
    emissiveIntensity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
    alphaTest: 0.02,
  });
  const rightPawMat = new THREE.MeshStandardMaterial({
    map: pawTex,
    transparent: true,
    opacity: 0.96,
    roughness: 0.58,
    metalness: 0.08,
    emissive: new THREE.Color(0x1e1b4b),
    emissiveIntensity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
    alphaTest: 0.02,
  });

  const pawGeo = new THREE.PlaneGeometry(0.48, 0.48);
  const leftPaw = new THREE.Mesh(pawGeo, leftPawMat);
  leftPaw.position.set(-0.62, 0.24, 0.28);
  leftPaw.rotation.x = -Math.PI / 2.6;
  bongoGroup.add(leftPaw);

  const rightPaw = new THREE.Mesh(pawGeo, rightPawMat);
  rightPaw.position.set(0.62, 0.24, 0.28);
  rightPaw.rotation.x = -Math.PI / 2.6;
  bongoGroup.add(rightPaw);

  // ── Interaction State ──────────────────────────────────────────────────────
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(99, 99);
  const mouseTilt = new THREE.Vector2(0, 0);
  const keyMeshes = keys.map((k) => k.mesh);
  const targetAccentColor = new THREE.Color(0x38bdf8);
  const targetAccentPos = new THREE.Vector3(0, 1.35, 0);

  let currentHudEntry = keys[0] || null;
  let hoveredEntry = null;
  let clickedEntry = null;
  let clickTimer = 0;
  let stickyEntry = null;
  let stickyTimer = 0;
  const pressedHotkeys = new Set();
  let pawSide = 0;
  let pawTapTimer = 0;
  let stageFitScale = 1;
  let rafId = null;
  let isStageVisible = false;
  let isStageInteractive = false;

  function updateHud(entry, shouldHighlightCard = false) {
    const active = entry || keys[0];
    currentHudEntry = active;
    const dict = getDict();
    if (!active) return;

    const localizedCode = dict.skills.keyLabels?.[active.skill.code] || active.skill.code;
    hudBadgeEl.textContent = localizedCode;
    hudBadgeEl.style.background = `rgba(${active.glowRgb}, 0.18)`;
    hudBadgeEl.style.color = active.glowHex;
    hudBadgeEl.style.borderColor = `rgba(${active.glowRgb}, 0.48)`;

    hudNameEl.textContent = active.skill.name;
    hudDescEl.textContent = dict.skills.keyDescriptions?.[active.skill.code] || '';
    if (hudHotkeyEl) {
      hudHotkeyEl.textContent = `${dict.skills.hotkeyPrefix} ${active.skill.hotkey.toUpperCase()}`;
    }

    hudEl.style.borderColor = entry ? `rgba(${active.glowRgb}, 0.5)` : 'rgba(255, 255, 255, 0.1)';
    stageEl.style.setProperty('--stage-glow', active.glowRgb);

    if (typeof onHighlightSpecialty === 'function') {
      onHighlightSpecialty(shouldHighlightCard && entry ? entry.skill.specialtyIndex : null);
    }
  }

  function triggerKeyPress(entry, { playSound = true } = {}) {
    if (!entry) return;
    clickedEntry = entry;
    clickTimer = 0.24;
    stickyEntry = entry;
    stickyTimer = 4.2;
    entry.velocityY = -3.8;
    entry.pressFlash = 1;
    pawSide = 1 - pawSide;
    pawTapTimer = 0.16;
    spawnShockwave(entry);
    if (playSound) {
      playMechanicalClick(entry.index, isMuted);
    }
    updateHud(entry, true);

    if (prefersReducedMotion) {
      activeAccentLight.color.copy(entry.glowColor);
      activeAccentLight.position.set(entry.x, 1.35, entry.z);
      renderer.render(scene, camera);
    }
  }

  function updateSoundUi() {
    const dict = getDict();
    soundToggleBtn.classList.toggle('is-muted', isMuted);
    soundToggleBtn.setAttribute('aria-pressed', String(isMuted));
    soundToggleBtn.setAttribute('aria-label', isMuted ? dict.skills.soundOffAria : dict.skills.soundOnAria);
    soundToggleBtn.title = isMuted ? dict.skills.soundOffLabel : dict.skills.soundOnLabel;
    soundIconOn.classList.toggle('is-hidden', isMuted);
    soundIconOff.classList.toggle('is-hidden', !isMuted);
    soundLabel.textContent = isMuted ? dict.skills.soundOffLabel : dict.skills.soundOnLabel;
  }

  function syncKeyTextures() {
    const keyLabels = getDict().skills.keyLabels || {};
    for (const entry of keys) {
      const nextLabel = keyLabels[entry.skill.code] || entry.skill.code;
      if (entry.renderedLabel === nextLabel) continue;
      const prevTexture = entry.topMat.map;
      const nextTexture = createKeyTexture(entry.skill, maxAnisotropy, nextLabel);
      if (prevTexture) prevTexture.dispose();
      entry.topMat.map = nextTexture;
      entry.topMat.needsUpdate = true;
      entry.renderedLabel = nextLabel;
    }
  }

  function getActiveHotkeyEntry() {
    for (const code of pressedHotkeys) {
      const entry = hotkeyMap.get(code);
      if (entry) return entry;
    }
    return null;
  }

  function resizeStage() {
    const width = Math.max(1, stageEl.clientWidth);
    const height = Math.max(1, stageEl.clientHeight);
    const aspect = width / height;

    camera.aspect = aspect;
    camera.position.set(0, 5.75, 9.95);
    camera.lookAt(0, -0.1, 0);
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    const dist = camera.position.distanceTo(new THREE.Vector3(0, -0.1, 0));
    const visibleHeight = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    const visibleWidth = visibleHeight * aspect;
    stageFitScale = Math.min(1, (visibleWidth * 0.84) / 7.2, (visibleHeight * 0.84) / 5.1);

    if (prefersReducedMotion) {
      keyboardGroup.scale.setScalar(stageFitScale);
      renderer.render(scene, camera);
    }
  }

  const stageObserver = new ResizeObserver(resizeStage);
  stageObserver.observe(stageEl);
  resizeStage();

  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      mouseTilt.set(pointerNdc.x, pointerNdc.y);
    },
    { passive: true }
  );

  canvas.addEventListener(
    'pointerdown',
    (event) => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(keyMeshes, false);
      if (hits.length > 0) {
        const entry = keyMeshMap.get(hits[0].object);
        if (entry) {
          triggerKeyPress(entry, { playSound: true });
        }
      }
    },
    { passive: true }
  );

  canvas.addEventListener('pointerleave', () => {
    pointerNdc.set(99, 99);
    mouseTilt.set(0, 0);
    hoveredEntry = null;
    canvas.style.cursor = 'default';
    const fallback = getActiveHotkeyEntry() || (stickyTimer > 0 ? stickyEntry : null);
    updateHud(fallback, Boolean(fallback));
  });

  // ── Physical Hotkeys + Arrow Matrix Navigation ─────────────────────────────
  const ARROW_DELTAS = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
  };

  window.addEventListener('keydown', (event) => {
    if (shouldIgnoreShortcut(event)) return;

    if (event.key in ARROW_DELTAS) {
      const hasStageFocus = document.activeElement === stageEl || stageEl.contains(document.activeElement);
      if (!isStageInteractive && !hasStageFocus) return;

      event.preventDefault();
      const [dRow, dCol] = ARROW_DELTAS[event.key];
      const baseEntry = currentHudEntry || keys[0];
      const baseIdx = baseEntry ? baseEntry.index : 0;
      const curRow = Math.floor(baseIdx / 5);
      const curCol = baseIdx % 5;
      const nextRow = (curRow + dRow + 4) % 4;
      const nextCol = (curCol + dCol + 5) % 5;
      const nextEntry = keys[nextRow * 5 + nextCol];
      if (nextEntry) {
        triggerKeyPress(nextEntry, { playSound: true });
      }
      return;
    }

    const key = event.key.toLowerCase();
    if (!hotkeyMap.has(key)) return;

    const entry = hotkeyMap.get(key);
    if (!pressedHotkeys.has(key)) {
      triggerKeyPress(entry, { playSound: true });
    }
    pressedHotkeys.add(key);
  });

  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if (!pressedHotkeys.has(key)) return;
    pressedHotkeys.delete(key);
    const next = hoveredEntry || getActiveHotkeyEntry() || (stickyTimer > 0 ? stickyEntry : null);
    updateHud(next, Boolean(next));
  });

  function toggleMute() {
    isMuted = !isMuted;
    updateSoundUi();
    if (!isMuted) {
      playMechanicalClick(2, false);
    }
    if (typeof onAudioToggle === 'function') {
      onAudioToggle(isMuted);
    }
    return isMuted;
  }

  soundToggleBtn.addEventListener('click', (event) => {
    event.preventDefault();
    toggleMute();
  });

  const clock = new THREE.Clock();

  function animate() {
    if (!isStageVisible || document.hidden) {
      rafId = null;
      return;
    }

    if (prefersReducedMotion) {
      rafId = null;
      keyboardGroup.rotation.set(0.24, -0.24, -0.045);
      keyboardGroup.scale.setScalar(stageFitScale);
      for (const entry of keys) {
        entry.mesh.position.y = entry.baseY;
      }
      renderer.render(scene, camera);
      return;
    }

    rafId = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.045);
    const elapsed = clock.elapsedTime;

    if (clickTimer > 0) {
      clickTimer = Math.max(0, clickTimer - delta);
      if (clickTimer === 0) clickedEntry = null;
    }

    if (stickyTimer > 0 && !hoveredEntry && pressedHotkeys.size === 0) {
      stickyTimer = Math.max(0, stickyTimer - delta);
      if (stickyTimer === 0) {
        stickyEntry = null;
        updateHud(keys[0], false);
      }
    }

    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(keyMeshes, false);
    const nextHover = hits.length > 0 ? keyMeshMap.get(hits[0].object) : null;

    if (nextHover !== hoveredEntry) {
      hoveredEntry = nextHover;
      canvas.style.cursor = hoveredEntry ? 'pointer' : 'default';
      if (hoveredEntry) {
        pawSide = 1 - pawSide;
        pawTapTimer = 0.12;
      }
      const active = hoveredEntry || getActiveHotkeyEntry() || (stickyTimer > 0 ? stickyEntry : null);
      updateHud(active, Boolean(active));
    }

    const activeFocus = hoveredEntry || clickedEntry || getActiveHotkeyEntry() || (stickyTimer > 0 ? stickyEntry : null);

    // Spring-damper keycap physics + under-key LED glow modulation
    for (const entry of keys) {
      const isPressed = entry === clickedEntry || pressedHotkeys.has(entry.skill.hotkey);
      const isHovered = entry === hoveredEntry;
      const isSelected = entry === activeFocus;

      const targetOffset = isPressed ? -0.25 : isHovered ? -0.1 : 0;
      const stiffness = 215;
      const damping = 17.5;
      const accel = (targetOffset - entry.offsetY) * stiffness - entry.velocityY * damping;
      entry.velocityY += accel * delta;
      entry.offsetY += entry.velocityY * delta;
      entry.offsetY = THREE.MathUtils.clamp(entry.offsetY, -0.32, 0.08);
      entry.mesh.position.y = entry.baseY + entry.offsetY;

      if (entry.pressFlash > 0) {
        entry.pressFlash = Math.max(0, entry.pressFlash - delta * 3.1);
      }

      const targetUnderOpacity = isPressed
        ? 0.98
        : isHovered || isSelected
          ? 0.66
          : 0.15;
      entry.underGlowMat.opacity = THREE.MathUtils.lerp(
        entry.underGlowMat.opacity,
        Math.min(1, targetUnderOpacity + entry.pressFlash * 0.35),
        0.2
      );

      const targetGlowScale = isPressed ? 1.18 : isHovered || isSelected ? 1.08 : 0.96;
      const nextGlowScale = THREE.MathUtils.lerp(entry.underGlowMesh.scale.x, targetGlowScale, 0.2);
      entry.underGlowMesh.scale.setScalar(nextGlowScale);

      const targetSideEmissive = isPressed
        ? 0.72
        : isHovered || isSelected
          ? 0.36
          : 0.07;
      entry.sideMat.emissiveIntensity = THREE.MathUtils.lerp(
        entry.sideMat.emissiveIntensity,
        targetSideEmissive + entry.pressFlash * 0.35,
        0.2
      );

      const targetTopEmissive = isPressed ? 0.24 : isHovered || isSelected ? 0.1 : 0.025;
      entry.topMat.emissiveIntensity = THREE.MathUtils.lerp(
        entry.topMat.emissiveIntensity,
        targetTopEmissive + entry.pressFlash * 0.14,
        0.2
      );
    }

    // Expanding luminous shockwave rings on the deck surface
    for (const sw of shockwaves) {
      if (!sw.active) continue;
      sw.age += delta;
      const progress = sw.age / sw.duration;
      if (progress >= 1) {
        sw.active = false;
        sw.mesh.visible = false;
        sw.mat.opacity = 0;
        continue;
      }
      const easeOut = 1 - Math.pow(1 - progress, 3);
      sw.mesh.scale.setScalar(0.55 + easeOut * 3.15);
      sw.mat.opacity = Math.pow(1 - progress, 1.8) * 0.8;
    }

    // Smooth ambient active accent light tracking
    if (activeFocus) {
      targetAccentColor.copy(activeFocus.glowColor);
      targetAccentPos.set(activeFocus.x, 1.38, activeFocus.z);
    } else {
      targetAccentColor.setHex(0x38bdf8);
      targetAccentPos.set(0, 1.5, 0);
    }
    activeAccentLight.color.lerp(targetAccentColor, 0.1);
    activeAccentLight.position.lerp(targetAccentPos, 0.12);
    const targetLightIntensity = clickedEntry || pressedHotkeys.size > 0 ? 4.8 : activeFocus ? 2.8 : 1.3;
    activeAccentLight.intensity = THREE.MathUtils.lerp(activeAccentLight.intensity, targetLightIntensity, 0.14);

    // Subtle spatial parallax tilt & breathing
    const targetRotX = 0.24 - mouseTilt.y * 0.075;
    const targetRotY = -0.24 + mouseTilt.x * 0.095 + Math.sin(elapsed * 0.5) * 0.035;
    keyboardGroup.rotation.x = THREE.MathUtils.lerp(keyboardGroup.rotation.x, targetRotX, 0.1);
    keyboardGroup.rotation.y = THREE.MathUtils.lerp(keyboardGroup.rotation.y, targetRotY, 0.1);
    keyboardGroup.rotation.z = THREE.MathUtils.lerp(keyboardGroup.rotation.z, -0.045, 0.1);

    const nextScale = THREE.MathUtils.lerp(keyboardGroup.scale.x, stageFitScale, 0.14);
    keyboardGroup.scale.setScalar(nextScale);

    // Subtle Bongo Cat idle bob + paw tap
    catHead.position.y = 0.64 + Math.sin(elapsed * 2.6) * 0.022;

    if (pawTapTimer > 0) pawTapTimer = Math.max(0, pawTapTimer - delta);
    const tapOffset = pawTapTimer > 0 ? 0.11 : 0;
    leftPaw.position.y = 0.24 - (pawSide === 0 ? tapOffset : 0);
    rightPaw.position.y = 0.24 - (pawSide === 1 ? tapOffset : 0);

    renderer.render(scene, camera);
  }

  function startRenderLoop() {
    if (rafId !== null || !isStageVisible || document.hidden) return;
    clock.getDelta();
    rafId = requestAnimationFrame(animate);
  }

  function stopRenderLoop() {
    if (rafId === null) return;
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  const stageVisibilityObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target !== stageEl) continue;
        isStageVisible = entry.isIntersecting;
        isStageInteractive = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        if (isStageVisible) {
          startRenderLoop();
        } else {
          stopRenderLoop();
        }
      }
    },
    { threshold: [0.01, 0.35] }
  );
  stageVisibilityObserver.observe(stageEl);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopRenderLoop();
    } else if (isStageVisible) {
      startRenderLoop();
    }
  });

  window.addEventListener('pagehide', () => {
    stopRenderLoop();
    stageVisibilityObserver.disconnect();
    stageObserver.disconnect();
    if (audioCtx && typeof audioCtx.close === 'function') {
      try {
        audioCtx.close();
      } catch {
        void 0;
      }
      audioCtx = null;
    }
    for (const entry of keys) {
      entry.topMat.map?.dispose();
      entry.topMat.dispose();
      entry.sideMat.dispose();
      entry.underGlowMat.dispose();
    }
    for (const sw of shockwaves) {
      sw.mat.dispose();
    }
    shockwaveGeo.dispose();
    underGlowTex.dispose();
    underGlowGeo.dispose();
    floorTex.dispose();
    floorGeometry.dispose();
    floorMaterial.dispose();
    shadowTex.dispose();
    shadowGeometry.dispose();
    shadowMaterial.dispose();
    plateGeometry.dispose();
    plateMaterial.dispose();
    stripGeometry.dispose();
    leftStripMat.dispose();
    rightStripMat.dispose();
    catHead.geometry.dispose();
    catHeadMat.map?.dispose();
    catHeadMat.dispose();
    pawGeo.dispose();
    pawTex.dispose();
    leftPawMat.dispose();
    rightPawMat.dispose();
    baseGeometry.dispose();
    baseMaterial.dispose();
    keyGeometry.dispose();
    renderer.dispose();
  });

  updateSoundUi();
  updateHud(keys[0], false);
  keyboardGroup.scale.setScalar(stageFitScale);
  renderer.render(scene, camera);

  return {
    syncLanguage() {
      syncKeyTextures();
      updateSoundUi();
      updateHud(currentHudEntry, Boolean(hoveredEntry || stickyEntry));
    },
    toggleMute,
    isMuted: () => isMuted,
    focusSpecialty(specialtyIndex) {
      const match = keys.find((entry) => entry.skill.specialtyIndex === specialtyIndex);
      if (match) {
        triggerKeyPress(match, { playSound: false });
      }
    },
  };
}
