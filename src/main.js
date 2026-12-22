import './style.css';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TRANSLATIONS, getStoredLanguage, resolveKey, saveLanguage } from './i18n.js';

const CONTACT_EMAIL = 'estebanmeza30259365@gmail.com'
const CONTACT_CONFIG = {
  wappNumber: null, // Set when available, e.g. '50688887777'
  timezone: 'CST · UTC-6',
  location: 'Ciudad Quesada, San Carlos, Costa Rica'
}
CONTACT_ENDPOINT = null // PENDIENTE: configurar endpoint real (Formspree/Web3Forms/etc.) cuando esté disponible;

const SKILLS = [
  {
    code: 'JS',
    name: 'JavaScript',
    desc: 'Lógica interactiva y aplicaciones web modernas.',
    bg: '#f97316',
    fg: '#ffffff',
    hotkey: '1',
    icon: 'text'
  },
  {
    code: 'TS',
    name: 'TypeScript',
    desc: 'Tipado estático escalable para interfaces robustas.',
    bg: '#0284c7',
    fg: '#ffffff',
    hotkey: '2',
    icon: 'text'
  },
  {
    code: 'HTML',
    name: 'HTML5',
    desc: 'Arquitectura semántica, accesible y optimizada para SEO.',
    bg: '#dc2626',
    fg: '#ffffff',
    hotkey: '3',
    icon: 'text'
  },
  {
    code: 'CSS',
    name: 'CSS3',
    desc: 'Sistemas Glassmorphism, diseño responsivo y animaciones fluidas.',
    bg: '#7c3aed',
    fg: '#ffffff',
    hotkey: '4',
    icon: 'text'
  },
  {
    code: 'VUE',
    name: 'Vue 3',
    desc: 'Interfaces reactivas y visualización de datos en tiempo real.',
    bg: '#10b981',
    fg: '#ffffff',
    hotkey: '5',
    icon: 'vue'
  },
  {
    code: 'REACT',
    name: 'React',
    desc: 'Arquitectura modular y SPAs de alto rendimiento.',
    bg: '#18181b',
    fg: '#38bdf8',
    hotkey: 'q',
    icon: 'react'
  },
  {
    code: 'NEXT',
    name: 'Next.js',
    desc: 'Aplicaciones full-stack, SSR y despliegue estático.',
    bg: '#111111',
    fg: '#ffffff',
    hotkey: 'w',
    icon: 'next'
  },
  {
    code: 'TW',
    name: 'Tailwind CSS',
    desc: 'Estilizado utility-first rápido y consistente.',
    bg: '#06b6d4',
    fg: '#ffffff',
    hotkey: 'e',
    icon: 'tailwind'
  },
  {
    code: '3JS',
    name: 'Three.js / WebXR',
    desc: 'Escenas 3D interactivas y recorridos virtuales en navegador.',
    bg: '#18181b',
    fg: '#ffffff',
    hotkey: 'r',
    icon: 'threejs'
  },
  {
    code: 'LVL',
    name: 'Laravel',
    desc: 'Sistemas e-commerce y backends estructurados en PHP 8.3.',
    bg: '#ef4444',
    fg: '#ffffff',
    hotkey: 't',
    icon: 'laravel'
  },
  {
    code: 'PY',
    name: 'Python',
    desc: 'Automatización, visión artificial y servicios backend.',
    bg: '#2563eb',
    fg: '#facc15',
    hotkey: 'a',
    icon: 'python'
  },
  {
    code: 'FAPI',
    name: 'FastAPI',
    desc: 'APIs REST asíncronas de baja latencia y validación estricta.',
    bg: '#059669',
    fg: '#ffffff',
    hotkey: 's',
    icon: 'fastapi'
  },
  {
    code: 'AI',
    name: 'IA & LLMs',
    desc: 'Integración con Gemini API, agentes autónomos y modelos locales.',
    bg: '#7c3aed',
    fg: '#ffffff',
    hotkey: 'd',
    icon: 'ai'
  },
  {
    code: 'SQL',
    name: 'SQL / PostgreSQL',
    desc: 'Modelado relacional con PostgreSQL, MySQL y SQLite.',
    bg: '#0369a1',
    fg: '#ffffff',
    hotkey: 'f',
    icon: 'sql'
  },
  {
    code: 'SUPA',
    name: 'Supabase',
    desc: 'Autenticación, bases de datos en la nube y almacenamiento.',
    bg: '#16a34a',
    fg: '#ffffff',
    hotkey: 'g',
    icon: 'supabase'
  },
  {
    code: 'GIT',
    name: 'Git',
    desc: 'Control de versiones y flujos de trabajo limpios.',
    bg: '#ea580c',
    fg: '#ffffff',
    hotkey: 'z',
    icon: 'git'
  },
  {
    code: 'GH',
    name: 'GitHub',
    desc: 'CI/CD, GitHub Actions y despliegue continuo.',
    bg: '#18181b',
    fg: '#ffffff',
    hotkey: 'x',
    icon: 'github'
  },
  {
    code: 'DCK',
    name: 'Docker & Podman',
    desc: 'Contenedores aislados y entornos reproducibles.',
    bg: '#2563eb',
    fg: '#ffffff',
    hotkey: 'c',
    icon: 'docker'
  },
  {
    code: 'LNX',
    name: 'Linux',
    desc: 'Administración de servidores, redes y scripting.',
    bg: '#18181b',
    fg: '#fcc624',
    hotkey: 'v',
    icon: 'linux'
  },
  {
    code: 'VCL',
    name: 'Vercel & Cloud',
    desc: 'Despliegue en producción en Vercel, Render y Hostinger.',
    bg: '#111111',
    fg: '#ffffff',
    hotkey: 'b',
    icon: 'vercel'
  }
];

function createKeyTexture(skill, maxAnisotropy, labelOverride) {
  const size = 512;
  const label = labelOverride || skill.code;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = skill.bg;
  ctx.fillRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(size * 0.35, size * 0.3, 20, size * 0.5, size * 0.5, size * 0.72);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.24)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = skill.fg;
  ctx.strokeStyle = skill.fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const cx = size / 2;
  const cy = size / 2;

  switch (skill.icon) {
    case 'vue': {
      ctx.beginPath();
      ctx.moveTo(cx - 135, cy - 105);
      ctx.lineTo(cx, cy + 125);
      ctx.lineTo(cx + 135, cy - 105);
      ctx.lineTo(cx + 78, cy - 105);
      ctx.lineTo(cx, cy + 32);
      ctx.lineTo(cx - 78, cy - 105);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 60, cy - 105);
      ctx.lineTo(cx, cy + 2);
      ctx.lineTo(cx + 60, cy - 105);
      ctx.lineWidth = 14;
      ctx.stroke();
      break;
    }
    case 'react': {
      ctx.lineWidth = 18;
      for (let i = 0; i < 3; i += 1) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, 155, 58, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'next': {
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, 138, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 56, cy + 68);
      ctx.lineTo(cx - 56, cy - 68);
      ctx.lineTo(cx + 76, cy + 92);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 56, cy + 20);
      ctx.lineTo(cx + 56, cy - 68);
      ctx.stroke();
      break;
    }
    case 'tailwind': {
      const drawWave = (ox, oy) => {
        ctx.beginPath();
        ctx.moveTo(ox - 115, oy + 12);
        ctx.bezierCurveTo(ox - 78, oy - 56, ox - 20, oy - 56, ox + 10, oy - 8);
        ctx.bezierCurveTo(ox + 40, oy + 40, ox + 90, oy + 40, ox + 118, oy - 18);
        ctx.bezierCurveTo(ox + 80, oy + 56, ox + 22, oy + 56, ox - 8, oy + 8);
        ctx.bezierCurveTo(ox - 38, oy - 40, ox - 88, oy - 40, ox - 115, oy + 12);
        ctx.closePath();
        ctx.fill();
      };
      drawWave(cx, cy - 42);
      drawWave(cx, cy + 44);
      break;
    }
    case 'threejs': {
      ctx.lineWidth = 15;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 145);
      ctx.lineTo(cx + 132, cy + 105);
      ctx.lineTo(cx - 132, cy + 105);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 66, cy - 20);
      ctx.lineTo(cx + 66, cy - 20);
      ctx.lineTo(cx, cy + 105);
      ctx.closePath();
      ctx.stroke();
      ctx.font = '800 58px Inter, system-ui, sans-serif';
      ctx.fillText('3JS', cx, cy + 158);
      break;
    }
    case 'laravel': {
      ctx.lineWidth = 16;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 110, cy - 115);
      ctx.lineTo(cx - 110, cy + 68);
      ctx.lineTo(cx + 12, cy + 132);
      ctx.lineTo(cx + 115, cy + 68);
      ctx.lineTo(cx + 115, cy - 25);
      ctx.lineTo(cx + 12, cy - 75);
      ctx.lineTo(cx - 48, cy - 42);
      ctx.stroke();
      ctx.font = '900 72px Inter, system-ui, sans-serif';
      ctx.fillText('LVL', cx - 10, cy + 16);
      break;
    }
    case 'python': {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(cx - 72, cy - 128, 144, 114, 46);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(cx - 72, cy + 4, 144, 114, 46);
      ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(cx - 28, cy - 92, 12, 0, Math.PI * 2);
      ctx.arc(cx + 28, cy + 82, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.font = '900 54px Inter, system-ui, sans-serif';
      ctx.fillText('PY', cx, cy + 158);
      break;
    }
    case 'fastapi': {
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(cx, cy - 16, 118, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 18, cy - 96);
      ctx.lineTo(cx - 46, cy - 10);
      ctx.lineTo(cx + 6, cy - 10);
      ctx.lineTo(cx - 18, cy + 66);
      ctx.lineTo(cx + 48, cy - 22);
      ctx.lineTo(cx - 4, cy - 22);
      ctx.closePath();
      ctx.fill();
      ctx.font = '900 60px Inter, system-ui, sans-serif';
      ctx.fillText('FAPI', cx, cy + 148);
      break;
    }
    case 'ai': {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 135);
      ctx.quadraticCurveTo(cx + 16, cy - 34, cx + 115, cy - 18);
      ctx.quadraticCurveTo(cx + 16, cy - 2, cx, cy + 100);
      ctx.quadraticCurveTo(cx - 16, cy - 2, cx - 115, cy - 18);
      ctx.quadraticCurveTo(cx - 16, cy - 34, cx, cy - 135);
      ctx.closePath();
      ctx.fill();
      ctx.font = '900 72px Inter, system-ui, sans-serif';
      ctx.fillText(label, cx, cy + 148);
      break;
    }
    case 'sql': {
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 82, 102, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 102, cy - 82);
      ctx.lineTo(cx - 102, cy + 78);
      ctx.ellipse(cx, cy + 78, 102, 34, 0, Math.PI, 0, true);
      ctx.lineTo(cx + 102, cy - 82);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy - 4, 102, 34, 0, 0, Math.PI);
      ctx.stroke();
      ctx.font = '900 72px Inter, system-ui, sans-serif';
      ctx.fillText('SQL', cx, cy + 150);
      break;
    }
    case 'supabase': {
      ctx.beginPath();
      ctx.moveTo(cx + 12, cy - 135);
      ctx.lineTo(cx - 98, cy + 8);
      ctx.lineTo(cx - 6, cy + 8);
      ctx.lineTo(cx - 22, cy + 102);
      ctx.lineTo(cx + 98, cy - 32);
      ctx.lineTo(cx + 6, cy - 32);
      ctx.closePath();
      ctx.fill();
      ctx.font = '900 58px Inter, system-ui, sans-serif';
      ctx.fillText('SUPA', cx, cy + 152);
      break;
    }
    case 'git': {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-115, -115, 230, 230, 32);
      ctx.fill();
      ctx.strokeStyle = skill.bg;
      ctx.fillStyle = skill.bg;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(-45, -115);
      ctx.lineTo(-45, 58);
      ctx.moveTo(-45, -30);
      ctx.lineTo(42, 54);
      ctx.stroke();
      [
        [-45, -28],
        [-45, 58],
        [42, 54]
      ].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 24, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      break;
    }
    case 'github': {
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 128, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skill.bg;
      ctx.beginPath();
      ctx.arc(cx, cy + 20, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 64, cy - 20);
      ctx.lineTo(cx - 72, cy - 78);
      ctx.lineTo(cx - 24, cy - 44);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 64, cy - 20);
      ctx.lineTo(cx + 72, cy - 78);
      ctx.lineTo(cx + 24, cy - 44);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 26, cy + 65, 52, 74);
      break;
    }
    case 'docker': {
      const box = 40;
      const gap = 8;
      const sx = cx - 96;
      const sy = cy - 68;
      [
        [1, 0],
        [2, 0],
        [0, 1],
        [1, 1],
        [2, 1],
        [3, 1]
      ].forEach(([gx, gy]) => {
        ctx.fillRect(sx + gx * (box + gap), sy + gy * (box + gap), box, box);
      });
      ctx.beginPath();
      ctx.moveTo(cx - 135, cy + 28);
      ctx.lineTo(cx + 95, cy + 28);
      ctx.quadraticCurveTo(cx + 128, cy + 28, cx + 148, cy - 8);
      ctx.quadraticCurveTo(cx + 165, cy + 32, cx + 132, cy + 68);
      ctx.quadraticCurveTo(cx + 76, cy + 125, cx - 22, cy + 125);
      ctx.quadraticCurveTo(cx - 132, cy + 125, cx - 135, cy + 28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = skill.bg;
      ctx.beginPath();
      ctx.arc(cx - 72, cy + 66, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'linux': {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 28, 86, 112, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(cx, cy - 76, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(cx - 22, cy - 82, 16, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 22, cy - 82, 16, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(cx - 20, cy - 80, 7, 0, Math.PI * 2);
      ctx.arc(cx + 20, cy - 80, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fcc624';
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy - 58);
      ctx.lineTo(cx + 28, cy - 58);
      ctx.lineTo(cx, cy - 30);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - 56, cy + 134, 34, 18, -0.2, 0, Math.PI * 2);
      ctx.ellipse(cx + 56, cy + 134, 34, 18, 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'vercel': {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 125);
      ctx.lineTo(cx + 136, cy + 88);
      ctx.lineTo(cx - 136, cy + 88);
      ctx.closePath();
      ctx.fill();
      ctx.font = '900 58px Inter, system-ui, sans-serif';
      ctx.fillText('VCL', cx, cy + 150);
      break;
    }
    default: {
      const fontSize = label.length >= 4 ? 124 : label.length === 3 ? 148 : 178;
      ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.fillText(label, cx, cy + 8);
      break;
    }
  }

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

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 12;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(106, 200);
  ctx.lineTo(132, 62);
  ctx.lineTo(205, 134);
  ctx.quadraticCurveTo(256, 120, 307, 134);
  ctx.lineTo(380, 62);
  ctx.lineTo(406, 200);
  ctx.quadraticCurveTo(435, 290, 415, 346);
  ctx.lineTo(97, 346);
  ctx.quadraticCurveTo(77, 290, 106, 200);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.moveTo(132, 168);
  ctx.lineTo(146, 98);
  ctx.lineTo(190, 142);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(380, 168);
  ctx.lineTo(366, 98);
  ctx.lineTo(322, 142);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.arc(202, 224, 15, 0, Math.PI * 2);
  ctx.arc(310, 224, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(232, 250);
  ctx.quadraticCurveTo(244, 268, 256, 250);
  ctx.quadraticCurveTo(268, 268, 280, 250);
  ctx.stroke();

  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(142, 232);
  ctx.lineTo(90, 224);
  ctx.moveTo(142, 252);
  ctx.lineTo(88, 258);
  ctx.moveTo(370, 232);
  ctx.lineTo(422, 224);
  ctx.moveTo(370, 252);
  ctx.lineTo(424, 258);
  ctx.stroke();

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

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 10;

  ctx.beginPath();
  ctx.ellipse(96, 102, 54, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.ellipse(96, 114, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  [
    [70, 82],
    [96, 74],
    [122, 82]
  ].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

const stageEl = document.getElementById('keyboard-stage');
const canvas = document.getElementById('webgl');
const hudEl = document.getElementById('skill-hud');
const hudBadgeEl = document.getElementById('hud-badge');
const hudNameEl = document.getElementById('hud-name');
const hudDescEl = document.getElementById('hud-desc');
const soundToggleBtn = document.getElementById('sound-toggle');
const soundIconOn = document.getElementById('sound-icon-on');
const soundIconOff = document.getElementById('sound-icon-off');
const soundLabel = document.getElementById('sound-label');
const copyEmailBtn = document.getElementById('copy-email-btn');
const copyEmailLabel = document.getElementById('copy-email-label');
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const submitBtn = contactForm.querySelector('.submit-btn');
const copyMessageBtn = document.getElementById('copy-message-btn');
const langButtons = document.querySelectorAll('.lang-btn');
const filterTabs = document.querySelectorAll('.filter-tab');
const projectCards = document.querySelectorAll('.project-card');
const servicePills = document.querySelectorAll('[data-service-filter]');

let currentLang = getStoredLanguage();
let currentHudEntry = null;
let isMuted = false;
let audioCtx = null;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = prefersReducedMotion.matches;
let emailCopyTimer = null;
let messageCopyTimer = null;
let submitResetTimer = null;
let langTransitionTimer = null;

function getDict() {
  return TRANSLATIONS[currentLang] || TRANSLATIONS.es;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      void 0;
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

function playMechanicalClick(pitchOffset = 0) {
  if (isMuted) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  try {
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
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

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.set(0, 5.8, 9.8);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
keyLight.position.set(5, 10, 7);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x6366f1, 1.15);
rimLight.position.set(-6, 4, -5);
scene.add(rimLight);

const keyboardGroup = new THREE.Group();
scene.add(keyboardGroup);

const baseGeometry = new RoundedBoxGeometry(6.2, 0.5, 5.0, 5, 0.18);
const baseMaterial = new THREE.MeshStandardMaterial({
  color: 0x141419,
  roughness: 0.35,
  metalness: 0.4
});
const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial);
keyboardGroup.add(baseMesh);

const keyGeometry = new RoundedBoxGeometry(1.02, 0.62, 1.02, 6, 0.16);
const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
const baseKeyY = 0.38;
const spacing = 1.16;

const keys = [];
const keyMeshMap = new Map();
const hotkeyMap = new Map();

SKILLS.forEach((skill, index) => {
  const col = index % 5;
  const row = Math.floor(index / 5);
  const x = (col - 2) * spacing;
  const z = (row - 1.5) * spacing;

  const sideMat = new THREE.MeshStandardMaterial({
    color: skill.bg,
    roughness: 0.25,
    metalness: 0.15
  });
  const initialLabel = getDict().skills.keyLabels?.[skill.code] || skill.code;
  const topMat = new THREE.MeshStandardMaterial({
    map: createKeyTexture(skill, maxAnisotropy, initialLabel),
    roughness: 0.28,
    metalness: 0.1
  });

  const mesh = new THREE.Mesh(keyGeometry, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
  mesh.position.set(x, baseKeyY, z);
  keyboardGroup.add(mesh);

  const entry = { skill, mesh, topMat, sideMat, baseY: baseKeyY, renderedLabel: initialLabel };
  keys.push(entry);
  keyMeshMap.set(mesh, entry);
  hotkeyMap.set(skill.hotkey, entry);
});

const bongoGroup = new THREE.Group();
bongoGroup.position.set(0, 0.18, -2.55);
keyboardGroup.add(bongoGroup);

const catHeadMat = new THREE.MeshBasicMaterial({
  map: createBongoCatTexture(),
  transparent: true,
  opacity: 1,
  side: THREE.DoubleSide,
  depthWrite: false
});
const catHead = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.3), catHeadMat);
catHead.position.set(0, 0.45, -0.08);
bongoGroup.add(catHead);

const pawTex = createPawTexture();
const leftPawMat = new THREE.MeshBasicMaterial({
  map: pawTex,
  transparent: true,
  opacity: 1,
  side: THREE.DoubleSide,
  depthWrite: false
});
const rightPawMat = new THREE.MeshBasicMaterial({
  map: pawTex,
  transparent: true,
  opacity: 1,
  side: THREE.DoubleSide,
  depthWrite: false
});

const leftPaw = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), leftPawMat);
leftPaw.position.set(-0.7, 0.44, 0.12);
leftPaw.rotation.x = -Math.PI / 2.6;
bongoGroup.add(leftPaw);

const rightPaw = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), rightPawMat);
rightPaw.position.set(0.7, 0.44, 0.12);
rightPaw.rotation.x = -Math.PI / 2.6;
bongoGroup.add(rightPaw);

const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2(99, 99);
const mouseTilt = new THREE.Vector2(0, 0);

let hoveredEntry = null;
let clickedEntry = null;
let clickTimer = 0;
let stickyEntry = null;
let stickyTimer = 0;
const pressedHotkeys = new Set();
let pawSide = 0;
let pawTapTimer = 0;
let stageFitScale = 1;

function updateHud(entry) {
  currentHudEntry = entry;
  const dict = getDict();
  if (!entry) {
    hudBadgeEl.textContent = dict.skills.hudDefaultBadge;
    hudBadgeEl.style.background = '#6366f1';
    hudBadgeEl.style.color = '#ffffff';
    hudNameEl.textContent = dict.skills.hudDefaultName;
    hudDescEl.textContent = dict.skills.hudDefaultDesc;
    hudEl.style.borderColor = 'rgba(255, 255, 255, 0.08)';
    return;
  }
  hudBadgeEl.textContent = entry.skill.code;
  hudBadgeEl.style.background = entry.skill.bg;
  hudBadgeEl.style.color = entry.skill.fg;
  hudNameEl.textContent = entry.skill.name;
  hudDescEl.textContent = dict.skills.keyDescriptions[entry.skill.code] || entry.skill.desc;
  hudEl.style.borderColor = 'rgba(139, 92, 246, 0.48)';
}

// Set initial HUD to first skill entry on load
const firstKey = keys[0];
if (firstKey) {
  updateHud(firstKey);
}

// Inject CONTACT_CONFIG values into DOM for footer rendering
document.addEventListener('DOMContentLoaded', () => {
  const footerCopyright = document.querySelector('p[data-i18n="footer.copyright"]');
  if (footerCopyright && CONTACT_CONFIG) {
    footerCopyright.innerHTML = footerCopyright.innerHTML
      .replace('${CONTACT_CONFIG.timezone}', CONTACT_CONFIG.timezone || '')
      .replace('${CONTACT_CONFIG.wappNumber}', CONTACT_CONFIG.wappNumber || '');
  }
});

function syncKeyTextures() {
  const keyLabels = getDict().skills.keyLabels || {};
  for (const entry of keys) {
    const nextLabel = keyLabels[entry.skill.code] || entry.skill.code;
    if (entry.renderedLabel === nextLabel) continue;
    const prevTexture = entry.topMat.map;
    const nextTexture = createKeyTexture(entry.skill, maxAnisotropy, nextLabel);
    if (prevTexture) {
      prevTexture.dispose();
    }
    entry.topMat.map = nextTexture;
    entry.topMat.needsUpdate = true;
    entry.renderedLabel = nextLabel;
  }
}

function applyLanguageContent(lang) {
  currentLang = lang === 'en' ? 'en' : 'es';
  saveLanguage(currentLang);

  const dict = getDict();
  document.documentElement.lang = currentLang;
  document.title = dict.metaTitle;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = resolveKey(dict, el.dataset.i18n);
    if (typeof value === 'string') {
      el.textContent = value;
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const value = resolveKey(dict, el.dataset.i18nPlaceholder);
    if (typeof value === 'string') {
      el.placeholder = value;
    }
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const value = resolveKey(dict, el.dataset.i18nAria);
    if (typeof value === 'string') {
      el.setAttribute('aria-label', value);
    }
  });

  langButtons.forEach((btn) => {
    const active = btn.dataset.lang === currentLang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  if (copyEmailBtn.classList.contains('is-copied')) {
    copyEmailLabel.textContent = dict.hero.emailCopied;
  }

  if (copyMessageBtn.classList.contains('is-copied')) {
    copyMessageBtn.textContent = dict.contact.copiedBtn;
  }

  if (submitBtn.disabled) {
    submitBtn.textContent = dict.contact.sentBtn;
  }

  syncKeyTextures();
  updateSoundUi();
  updateHud(currentHudEntry);
}

function applyLanguage(lang, animateTransition = false) {
  const nextLang = lang === 'en' ? 'en' : 'es';
  if (!animateTransition) {
    applyLanguageContent(nextLang);
    return;
  }
  if (nextLang === currentLang) return;

  if (langTransitionTimer) clearTimeout(langTransitionTimer);
  document.body.classList.add('is-i18n-switching');

  langTransitionTimer = setTimeout(() => {
    applyLanguageContent(nextLang);
    requestAnimationFrame(() => {
      document.body.classList.remove('is-i18n-switching');
    });
    langTransitionTimer = null;
  }, 150);
}

function applyProjectFilter(category) {
  filterTabs.forEach((tab) => {
    const active = tab.dataset.filter === category;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  projectCards.forEach((card) => {
    if (category === 'all') {
      card.classList.remove('is-filtered-out');
      return;
    }
    const categories = (card.dataset.categories || '').split(/\s+/);
    card.classList.toggle('is-filtered-out', !categories.includes(category));
  });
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
  camera.position.set(0, 5.8, 9.8);
  camera.lookAt(0, -0.15, 0);
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);

  const dist = camera.position.distanceTo(new THREE.Vector3(0, -0.15, 0));
  const visibleHeight = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
  const visibleWidth = visibleHeight * aspect;
  stageFitScale = Math.min(1, (visibleWidth * 0.84) / 7.1, (visibleHeight * 0.84) / 4.9);
}

const stageObserver = new ResizeObserver(resizeStage);
stageObserver.observe(stageEl);
resizeStage();

canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  mouseTilt.set(pointerNdc.x, pointerNdc.y);
});

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObjects(keyMeshes, false);
  if (hits.length > 0) {
    const entry = keyMeshMap.get(hits[0].object);
    if (entry) {
      clickedEntry = entry;
      clickTimer = 0.22;
      stickyEntry = entry;
      stickyTimer = 3.5;
      pawSide = 1 - pawSide;
      pawTapTimer = 0.16;
      playMechanicalClick(keys.indexOf(entry));
      updateHud(entry);
    }
  }
});

canvas.addEventListener('pointerleave', () => {
  pointerNdc.set(99, 99);
  mouseTilt.set(0, 0);
  hoveredEntry = null;
  canvas.style.cursor = 'default';
  updateHud(getActiveHotkeyEntry() || (stickyTimer > 0 ? stickyEntry : null));
});

window.addEventListener('keydown', (event) => {
  const activeTag = document.activeElement?.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

  const key = event.key.toLowerCase();
  if (!hotkeyMap.has(key)) return;

  if (!pressedHotkeys.has(key)) {
    pawSide = 1 - pawSide;
    pawTapTimer = 0.16;
    playMechanicalClick(keys.indexOf(hotkeyMap.get(key)));
  }
  const entry = hotkeyMap.get(key);
  pressedHotkeys.add(key);
  stickyEntry = entry;
  stickyTimer = 3.5;
  updateHud(entry);
});

window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (!pressedHotkeys.has(key)) return;
  pressedHotkeys.delete(key);
  updateHud(hoveredEntry || getActiveHotkeyEntry() || (stickyTimer > 0 ? stickyEntry : null));
});

langButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    applyLanguage(btn.dataset.lang, true);
  });
});

projectCards.forEach((card) => {
  card.addEventListener('mousemove', (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--glare-x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--glare-y', `${event.clientY - rect.top}px`);
  });

  card.addEventListener('mouseleave', () => {
    card.style.removeProperty('--glare-x');
    card.style.removeProperty('--glare-y');
  });
});

soundToggleBtn.addEventListener('click', (event) => {
  event.preventDefault();
  isMuted = !isMuted;
  updateSoundUi();
  if (!isMuted) {
    playMechanicalClick(2);
  }
});

copyEmailBtn.addEventListener('click', async (event) => {
  event.preventDefault();
  await copyText(CONTACT_EMAIL);
  const dict = getDict();
  copyEmailBtn.classList.add('is-copied');
  copyEmailLabel.textContent = dict.hero.emailCopied;
  if (emailCopyTimer) clearTimeout(emailCopyTimer);
  emailCopyTimer = setTimeout(() => {
    copyEmailBtn.classList.remove('is-copied');
    copyEmailLabel.textContent = getDict().hero.emailBtn;
  }, 2500);
});

servicePills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const filter = pill.dataset.serviceFilter || 'all';
    applyProjectFilter(filter);
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    applyProjectFilter(tab.dataset.filter || 'all');
  });
});

copyMessageBtn.addEventListener('click', async (event) => {
  event.preventDefault();
  const dict = getDict();
  const senderName = contactForm.elements.fullName.value.trim();
  const senderEmail = contactForm.elements.email.value.trim();
  const body = contactForm.elements.message.value.trim();

  const payload = body
    ? `${senderName ? `${senderName} ` : ''}${senderEmail ? `<${senderEmail}>\n` : '\n'}${body}`.trim()
    : `${dict.contact.copyFallbackPrefix} — ${CONTACT_EMAIL}`;

  await copyText(payload);
  copyMessageBtn.classList.add('is-copied');
  copyMessageBtn.textContent = dict.contact.copiedBtn;
  formStatus.textContent = dict.contact.statusCopied;

  if (messageCopyTimer) clearTimeout(messageCopyTimer);
  messageCopyTimer = setTimeout(() => {
    copyMessageBtn.classList.remove('is-copied');
    copyMessageBtn.textContent = getDict().contact.copyBtn;
    if (formStatus.textContent === dict.contact.statusCopied) {
      formStatus.textContent = '';
    }
  }, 2500);
});

const contactFields = [
  contactForm.elements.fullName,
  contactForm.elements.email,
  contactForm.elements.message
];

function triggerFieldError(field) {
  field.classList.add('is-invalid');
  field.setAttribute('aria-invalid', 'true');
  field.classList.remove('is-shaking');
  void field.offsetWidth;
  field.classList.add('is-shaking');
}

contactFields.forEach((field) => {
  field.addEventListener('input', () => {
    if (field.classList.contains('is-invalid')) {
      field.classList.remove('is-invalid', 'is-shaking');
      field.removeAttribute('aria-invalid');
      if (formStatus.classList.contains('is-error')) {
        formStatus.textContent = '';
        formStatus.classList.remove('is-error');
      }
    }
  });
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const dict = getDict();
  const nameField = contactForm.elements.fullName;
  const emailField = contactForm.elements.email;
  const messageField = contactForm.elements.message;

  const senderName = nameField.value.trim();
  const senderEmail = emailField.value.trim();
  const senderMessage = messageField.value.trim();
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail);

  const invalidFields = [];
  if (!senderName) invalidFields.push(nameField);
  if (!emailValid) invalidFields.push(emailField);
  if (!senderMessage) invalidFields.push(messageField);

  if (invalidFields.length > 0) {
    invalidFields.forEach(triggerFieldError);
    invalidFields[0].focus();
    formStatus.classList.add('is-error');
    formStatus.textContent =
      currentLang === 'en'
        ? 'Please complete the highlighted fields with a valid email.'
        : 'Completa los campos marcados con un correo válido.';
    return;
  }

  contactFields.forEach((field) => {
    field.classList.remove('is-invalid', 'is-shaking');
    field.removeAttribute('aria-invalid');
  });
  formStatus.classList.remove('is-error');

  // Construir mailto: real con datos del formulario
  const subject = encodeURIComponent(dict.contact.mailtoSubject || `Portafolio inquiry from ${senderName}`);
  const body = encodeURIComponent(
    `${senderName ? `${senderName} ` : ''}${senderEmail ? `<${senderEmail}>\n` : ''}${senderMessage}`
  );
  const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

  // Mostrar estado de envío mientras se abre el cliente de correo
  submitBtn.textContent = dict.contact.sendingBtn;
  submitBtn.disabled = true;
  formStatus.classList.add('is-sending');
  formStatus.textContent = dict.contact.statusSending;

  // Abrir cliente de correo y limpiar después
  setTimeout(() => {
    window.location.href = mailtoUrl;
  }, 300);

  // Restablecer después de un período más corto ya que el usuario será redirigido
  if (submitResetTimer) clearTimeout(submitResetTimer);
  submitResetTimer = setTimeout(() => {
    submitBtn.textContent = getDict().contact.submitBtn;
    submitBtn.disabled = false;
    formStatus.textContent = '';
  }, 3800);
});

applyLanguage(currentLang);

const avatarBtn = document.getElementById('avatar-btn');
const avatarModal = document.getElementById('avatar-modal');
const modalClose = document.getElementById('modal-close');
const modalPhoto = avatarModal ? avatarModal.querySelector('.modal-photo') : null;

if (avatarBtn && avatarModal && modalClose && modalPhoto) {
  let isZoomed = false;
  const focusableSelector =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const getModalFocusables = () =>
    Array.from(avatarModal.querySelectorAll(focusableSelector)).filter(
      (el) => el.offsetParent !== null
    );

  const openModal = () => {
    document.body.style.overflow = 'hidden';
    avatarModal.classList.add('is-open');
    avatarModal.setAttribute('aria-hidden', 'false');
    modalPhoto.classList.remove('is-zoomed');
    isZoomed = false;
    requestAnimationFrame(() => {
      modalClose.focus();
    });
  };

  const closeModal = () => {
    if (!avatarModal.classList.contains('is-open')) return;
    avatarModal.classList.remove('is-open');
    avatarModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    modalPhoto.classList.remove('is-zoomed');
    isZoomed = false;
    avatarBtn.focus();
  };

  avatarBtn.addEventListener('click', openModal);
  avatarBtn.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openModal();
    }
  });
  modalClose.addEventListener('click', closeModal);
  modalPhoto.addEventListener('click', (event) => {
    event.stopPropagation();
    isZoomed = !isZoomed;
    modalPhoto.classList.toggle('is-zoomed', isZoomed);
  });
  avatarModal.addEventListener('click', (event) => {
    if (event.target === avatarModal) closeModal();
  });
  window.addEventListener('keydown', (event) => {
    if (!avatarModal.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }

    if (event.key === 'Tab') {
      const focusables = getModalFocusables();
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !avatarModal.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !avatarModal.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

const clock = new THREE.Clock();
const keyMeshes = keys.map((k) => k.mesh);

keyboardGroup.position.set(0, -0.35, 0);
keyboardGroup.rotation.set(0.24, -0.26, -0.05);

let rafId = null;
let isStageVisible = false;

function animate() {
  if (!isStageVisible || document.hidden) {
    rafId = null;
    return;
  }

  if (reducedMotion) {
    // Attenuate continuous animations when user prefers reduced motion
    keyboardGroup.rotation.x = 0.24;
    keyboardGroup.rotation.y = -0.26;
    keyboardGroup.rotation.z = -0.05;
    keyboardGroup.scale.setScalar(stageFitScale);
    renderer.render(scene, camera);
    return;
  }

  rafId = requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (clickTimer > 0) {
    clickTimer = Math.max(0, clickTimer - delta);
    if (clickTimer === 0) clickedEntry = null;
  }

  if (stickyTimer > 0 && !hoveredEntry && pressedHotkeys.size === 0) {
    stickyTimer = Math.max(0, stickyTimer - delta);
    if (stickyTimer === 0) {
      stickyEntry = null;
      updateHud(null);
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
    updateHud(hoveredEntry || getActiveHotkeyEntry() || (stickyTimer > 0 ? stickyEntry : null));
  }

  // Map skill index (0-15) to specialty card index (1-8)
function skillToSpecialtyIndex(skillCode) {
  const map = {
    JS: 1, TS: 2, HTML: 3, CSS: 4, VUE: 5, REACT: 6, NEXT: 7, TW: 8,
    '3JS': 8, LVL: 8, PY: 8, FAPI: 8, AI: 8, SQL: 8, SUPA: 8, GIT: 8, GH: 8,
    DCK: 8, LNX: 8, VCL: 8
  };
  return map[skillCode] || 0;
}

for (const entry of keys) {
    const isPressed =
      entry === hoveredEntry ||
      entry === clickedEntry ||
      pressedHotkeys.has(entry.skill.hotkey);
    const targetY = isPressed ? entry.baseY - 0.24 : entry.baseY;
    entry.mesh.position.y = THREE.MathUtils.lerp(entry.mesh.position.y, targetY, 0.22);

    // Highlight corresponding specialty card when key is hovered
    if (entry === hoveredEntry) {
      const cardIdx = skillToSpecialtyIndex(entry.skill.code);
      if (cardIdx > 0) {
        const cards = document.querySelectorAll('.specialty-card');
        cards.forEach((c, i) => {
          c.classList.toggle('is-active', i + 1 === cardIdx);
        });
      }
    }
  }

  const targetRotX = 0.24 - mouseTilt.y * 0.08;
  const targetRotY = -0.26 + mouseTilt.x * 0.1 + Math.sin(elapsed * 0.5) * 0.04;
  keyboardGroup.rotation.x = THREE.MathUtils.lerp(keyboardGroup.rotation.x, targetRotX, 0.1);
  keyboardGroup.rotation.y = THREE.MathUtils.lerp(keyboardGroup.rotation.y, targetRotY, 0.1);
  keyboardGroup.rotation.z = THREE.MathUtils.lerp(keyboardGroup.rotation.z, -0.05, 0.1);

  const nextScale = THREE.MathUtils.lerp(keyboardGroup.scale.x, stageFitScale, 0.14);
  keyboardGroup.scale.setScalar(nextScale);

  catHead.position.y = 0.45 + Math.sin(elapsed * 2.8) * 0.025;

  if (pawTapTimer > 0) pawTapTimer = Math.max(0, pawTapTimer - delta);
  const tapOffset = pawTapTimer > 0 ? 0.12 : 0;
  leftPaw.position.y = 0.44 - (pawSide === 0 ? tapOffset : 0);
  rightPaw.position.y = 0.44 - (pawSide === 1 ? tapOffset : 0);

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
      if (isStageVisible) {
        startRenderLoop();
      } else {
        stopRenderLoop();
      }
    }
  },
  { threshold: 0.01 }
);

stageVisibilityObserver.observe(stageEl);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopRenderLoop();
  } else if (isStageVisible) {
    startRenderLoop();
  }
});

prefersReducedMotion.addEventListener('change', (e) => {
  reducedMotion = e.matches;
  if (e.matches) {
    // When user enables reduced motion, atenuate animations immediately
    keyboardGroup.rotation.x = 0.24;
    keyboardGroup.rotation.y = -0.26;
    keyboardGroup.rotation.z = -0.05;
    keyboardGroup.scale.setScalar(stageFitScale);
  }
});

window.addEventListener('pagehide', () => {
  stopRenderLoop();
  stageVisibilityObserver.disconnect();
  stageObserver.disconnect();
  for (const entry of keys) {
    entry.topMat.map?.dispose();
    entry.topMat.dispose();
    entry.sideMat.dispose();
  }
  catHeadMat.map?.dispose();
  catHeadMat.dispose();
  pawTex.dispose();
  leftPawMat.dispose();
  rightPawMat.dispose();
  baseGeometry.dispose();
  baseMaterial.dispose();
  keyGeometry.dispose();
  renderer.dispose();
  if (audioCtx) {
    audioCtx.close().catch(() => {});
    audioCtx = null;
  }
});

renderer.render(scene, camera);
