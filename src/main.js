/**
 * src/main.js — Application entrypoint.
 * Hydrates data-driven sections from src/data/portfolio.js + src/i18n.js,
 * wires Navbar scroll-spy & segmented controls, 3D Keyboard, Lightbox Modal,
 * Spotlight Command Palette (⌘K), Project Inquiry flows, and Contact Form.
 */

import {
  SITE_CONFIG,
  CONTACT_CONFIG,
  HERO_METRICS,
  SERVICES,
  SPECIALTIES,
  EXPERIENCE,
  EDUCATION,
  LANGUAGES,
  CERTIFICATION_GROUPS,
  CERTIFICATIONS,
  CONTACT_TOPICS,
  IMPACT,
  PROJECTS,
} from './data/portfolio.js';
import {
  TRANSLATIONS,
  getStoredLanguage,
  saveLanguage,
  resolveKey,
  formatTemplate,
  validateI18nParity,
} from './i18n.js';
import { initKeyboard3D, shouldIgnoreShortcut } from './keyboard3d.js';
import { openModal, closeModal, isModalOpen, triggerModalPrimaryAction } from './ui/modal.js';
import { showToast } from './ui/toast.js';
import {
  initCommandPalette,
  togglePalette,
  closePalette,
  isPaletteOpen,
  movePaletteSelection,
  confirmPaletteSelection,
} from './ui/command-palette.js';
import { playTick, playChime, isSoundMuted, toggleSoundMute, onSoundStateChange } from './ui/sound.js';
import { initPs5Backdrop } from './ui/ps5-backdrop.js';
import { initGamepad } from './ui/gamepad.js';

if (import.meta.env.DEV) {
  validateI18nParity();
}

// ── State ────────────────────────────────────────────────────────────────────
let currentLang = getStoredLanguage();
let activeProjectFilter = 'all';
let activeCertFilter = 'all';
let projectViewMode = typeof window !== 'undefined' && window.innerWidth >= 900 ? 'showcase' : 'grid';
let activeShowcaseProjectId = PROJECTS[0]?.id || 'p1';
let isProjectsInteractive = false;
let emailCopyTimer = null;
let directEmailCopyTimer = null;
let submitResetTimer = null;
let langTransitionTimer = null;
let prefillGlowTimer = null;

const ps5Backdrop = initPs5Backdrop();

function getDict() {
  return TRANSLATIONS[currentLang] || TRANSLATIONS.es;
}

function t(key) {
  return resolveKey(getDict(), key) ?? key;
}

// ── Clipboard helper ─────────────────────────────────────────────────────────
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

// ── Social links helper (Hero, Contact & Footer share identical active links) ─
const SOCIAL_ICONS = {
  linkedin:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>',
  github:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>',
  instagram:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z"/></svg>',
  whatsapp:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m5.81 14.08c-.24.68-1.42 1.31-1.97 1.39-.51.08-1.15.11-1.86-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.38.79-.38h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.49-.15.18-.31.4-.44.53-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.64-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.34.08.12.08.7-.16 1.38Z"/></svg>',
  mail:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
};

function getActiveSocialProfiles() {
  const list = [
    { key: 'linkedin', label: 'LinkedIn', href: CONTACT_CONFIG.linkedin },
    { key: 'github', label: 'GitHub', href: CONTACT_CONFIG.github },
    { key: 'instagram', label: 'Instagram', href: CONTACT_CONFIG.instagram },
  ];
  if (CONTACT_CONFIG.whatsappNumber) {
    list.push({
      key: 'whatsapp',
      label: 'WhatsApp',
      href: `https://wa.me/${CONTACT_CONFIG.whatsappNumber}`,
    });
  }
  return list.filter((item) => Boolean(item.href));
}

// ── Editorial Abstract SVG Artwork for Projects (16:9 panoramic, Dark Pro) ───
function createProjectArtworkSvg(visualType) {
  switch (visualType) {
    case 'arkik':
      return `
        <svg class="project-art-svg" viewBox="0 12 400 225" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="g-arkik" x1="0" y1="0" x2="400" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#10b981" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.06"/>
            </linearGradient>
          </defs>
          <rect width="400" height="250" fill="url(#g-arkik)"/>
          <rect x="28" y="28" width="218" height="194" rx="14" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)"/>
          <circle cx="48" cy="48" r="4" fill="#34d399"/>
          <circle cx="62" cy="48" r="4" fill="rgba(255,255,255,0.22)"/>
          <circle cx="76" cy="48" r="4" fill="rgba(255,255,255,0.22)"/>
          <rect x="44" y="70" width="84" height="10" rx="5" fill="rgba(255,255,255,0.2)"/>
          <rect x="44" y="92" width="186" height="36" rx="8" fill="rgba(16,185,129,0.12)" stroke="rgba(16,185,129,0.35)"/>
          <rect x="56" y="106" width="90" height="8" rx="4" fill="#6ee7b7"/>
          <rect x="44" y="140" width="88" height="64" rx="8" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.09)"/>
          <rect x="142" y="140" width="88" height="64" rx="8" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.09)"/>
          <rect x="262" y="42" width="110" height="92" rx="14" fill="rgba(14,14,18,0.8)" stroke="rgba(167,139,250,0.32)"/>
          <path d="M317 65 L335 73 V89 C335 101 327 110 317 114 C307 110 299 101 299 89 V73 L317 65 Z" fill="rgba(139,92,246,0.22)" stroke="#a78bfa" stroke-width="1.8"/>
          <path d="M310 89 L315 94 L325 83" stroke="#fafafa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="262" y="148" width="110" height="74" rx="14" fill="rgba(255,255,255,0.035)" stroke="rgba(255,255,255,0.1)"/>
          <rect x="278" y="168" width="52" height="7" rx="3.5" fill="rgba(255,255,255,0.25)"/>
          <rect x="278" y="184" width="76" height="7" rx="3.5" fill="rgba(52,211,153,0.45)"/>
          <rect x="278" y="200" width="60" height="7" rx="3.5" fill="rgba(255,255,255,0.14)"/>
        </svg>`;
    case 'vocdata':
      return `
        <svg class="project-art-svg" viewBox="0 12 400 225" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="g-voc" x1="0" y1="0" x2="400" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#6366f1" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.08"/>
            </linearGradient>
          </defs>
          <rect width="400" height="250" fill="url(#g-voc)"/>
          <circle cx="110" cy="125" r="76" fill="rgba(99,102,241,0.1)" stroke="rgba(165,180,252,0.22)"/>
          <circle cx="110" cy="125" r="44" fill="rgba(99,102,241,0.15)" stroke="rgba(165,180,252,0.35)"/>
          <circle cx="110" cy="125" r="10" fill="#a78bfa"/>
          <path d="M120 125 C175 125 182 78 228 78" stroke="rgba(167,139,250,0.55)" stroke-width="1.6"/>
          <path d="M120 125 C175 125 182 125 228 125" stroke="rgba(125,211,252,0.55)" stroke-width="1.6"/>
          <path d="M120 125 C175 125 182 172 228 172" stroke="rgba(167,139,250,0.45)" stroke-width="1.6"/>
          <rect x="228" y="56" width="140" height="42" rx="11" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.14)"/>
          <rect x="244" y="73" width="66" height="8" rx="4" fill="#c4b5fd"/>
          <rect x="228" y="105" width="140" height="42" rx="11" fill="rgba(255,255,255,0.05)" stroke="rgba(125,211,252,0.32)"/>
          <rect x="244" y="122" width="88" height="8" rx="4" fill="#7dd3fc"/>
          <rect x="228" y="154" width="140" height="42" rx="11" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)"/>
          <rect x="244" y="171" width="72" height="8" rx="4" fill="rgba(255,255,255,0.28)"/>
        </svg>`;
    case 'signal':
      return `
        <svg class="project-art-svg" viewBox="0 12 400 225" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="g-sig" x1="0" y1="250" x2="400" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#059669" stop-opacity="0.2"/>
              <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.18"/>
            </linearGradient>
          </defs>
          <rect width="400" height="250" fill="url(#g-sig)"/>
          <path d="M24 190 L110 154 L196 178 L286 112 L376 72" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M24 208 L110 176 L196 196 L286 142 L376 108" stroke="rgba(167,139,250,0.65)" stroke-width="1.6" stroke-dasharray="4 5"/>
          <polygon points="200,36 254,68 200,100 146,68" fill="rgba(139,92,246,0.18)" stroke="rgba(167,139,250,0.55)" stroke-width="1.4"/>
          <polygon points="146,68 200,100 200,148 146,116" fill="rgba(255,255,255,0.035)" stroke="rgba(255,255,255,0.12)"/>
          <polygon points="254,68 200,100 200,148 254,116" fill="rgba(16,185,129,0.1)" stroke="rgba(52,211,153,0.3)"/>
          <circle cx="286" cy="112" r="5" fill="#34d399"/>
          <circle cx="286" cy="112" r="12" stroke="rgba(52,211,153,0.4)"/>
          <circle cx="376" cy="72" r="4" fill="#fafafa"/>
        </svg>`;
    case 'agri':
      return `
        <svg class="project-art-svg" viewBox="0 12 400 225" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="g-agri" x1="0" y1="0" x2="400" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#10b981" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#a78bfa" stop-opacity="0.12"/>
            </linearGradient>
          </defs>
          <rect width="400" height="250" fill="url(#g-agri)"/>
          <rect x="96" y="34" width="208" height="182" rx="16" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)"/>
          <path d="M122 72 V54 H140 M278 72 V54 H260 M122 178 V196 H140 M278 178 V196 H260" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/>
          <path d="M150 166 C158 106 206 76 254 78 C246 136 206 172 150 166 Z" fill="rgba(16,185,129,0.22)" stroke="#34d399" stroke-width="1.8"/>
          <path d="M152 164 L236 94" stroke="rgba(255,255,255,0.45)" stroke-width="1.3" stroke-linecap="round"/>
          <line x1="112" y1="126" x2="288" y2="126" stroke="rgba(167,139,250,0.55)" stroke-width="1.4" stroke-dasharray="5 5"/>
          <circle cx="212" cy="114" r="6" fill="rgba(167,139,250,0.35)" stroke="#c4b5fd" stroke-width="1.5"/>
        </svg>`;
    case 'appsec':
      return `
        <svg class="project-art-svg" viewBox="0 12 400 225" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="g-sec" x1="0" y1="0" x2="400" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.26"/>
              <stop offset="100%" stop-color="#6366f1" stop-opacity="0.06"/>
            </linearGradient>
          </defs>
          <rect width="400" height="250" fill="url(#g-sec)"/>
          <circle cx="152" cy="125" r="72" stroke="rgba(167,139,250,0.22)" stroke-dasharray="4 6"/>
          <path d="M152 66 L202 86 V126 C202 158 180 180 152 190 C124 180 102 158 102 126 V86 L152 66 Z" fill="rgba(139,92,246,0.18)" stroke="#a78bfa" stroke-width="2"/>
          <path d="M136 125 L147 136 L170 112" stroke="#fafafa" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="258" y1="62" x2="258" y2="188" stroke="rgba(255,255,255,0.18)" stroke-width="2"/>
          <path d="M258 100 C286 100 296 112 296 132 C296 152 286 164 258 164" stroke="#34d399" stroke-width="2"/>
          <circle cx="258" cy="70" r="6" fill="#a78bfa"/>
          <circle cx="258" cy="125" r="6" fill="#6366f1"/>
          <circle cx="296" cy="132" r="6" fill="#34d399"/>
          <circle cx="258" cy="182" r="6" fill="rgba(255,255,255,0.4)"/>
          <rect x="316" y="122" width="52" height="20" rx="6" fill="rgba(16,185,129,0.16)" stroke="rgba(52,211,153,0.4)"/>
        </svg>`;
    case 'fragans':
    default:
      return `
        <svg class="project-art-svg" viewBox="0 0 400 225" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="g-fra-bg" x1="0" y1="0" x2="400" y2="225" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.22"/>
              <stop offset="52%" stop-color="#1e1b2e" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.18"/>
            </linearGradient>
            <radialGradient id="g-fra-aura" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(148 122) rotate(90) scale(96 112)">
              <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.26"/>
              <stop offset="55%" stop-color="#a855f7" stop-opacity="0.14"/>
              <stop offset="100%" stop-color="#050507" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="g-fra-glass" x1="94" y1="68" x2="206" y2="196" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.24"/>
              <stop offset="28%" stop-color="#c4b5fd" stop-opacity="0.09"/>
              <stop offset="68%" stop-color="#0f0f17" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#fbbf24" stop-opacity="0.18"/>
            </linearGradient>
            <linearGradient id="g-fra-liquid" x1="104" y1="112" x2="194" y2="188" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.34"/>
              <stop offset="55%" stop-color="#c084fc" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#7c3aed" stop-opacity="0.3"/>
            </linearGradient>
            <linearGradient id="g-fra-cap" x1="120" y1="30" x2="178" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.46"/>
              <stop offset="45%" stop-color="#94a3b8" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#0f172a" stop-opacity="0.65"/>
            </linearGradient>
            <linearGradient id="g-fra-sheen" x1="106" y1="76" x2="178" y2="186" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.36"/>
              <stop offset="42%" stop-color="#ffffff" stop-opacity="0.04"/>
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
            <radialGradient id="g-fra-floor" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(150 202) scale(86 14)">
              <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.28"/>
              <stop offset="55%" stop-color="#a78bfa" stop-opacity="0.14"/>
              <stop offset="100%" stop-color="#050507" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="g-fra-panel" x1="234" y1="42" x2="366" y2="188" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.09"/>
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0.025"/>
            </linearGradient>
          </defs>
          <rect width="400" height="225" fill="url(#g-fra-bg)"/>
          <ellipse cx="148" cy="122" rx="112" ry="96" fill="url(#g-fra-aura)"/>
          <!-- Subtle horology chronograph ring behind flacon -->
          <circle cx="96" cy="116" r="56" stroke="rgba(251,191,36,0.18)" stroke-width="1.2" stroke-dasharray="3 6"/>
          <circle cx="96" cy="116" r="42" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
          <line x1="96" y1="116" x2="96" y2="86" stroke="rgba(251,191,36,0.45)" stroke-width="1.4" stroke-linecap="round"/>
          <line x1="96" y1="116" x2="116" y2="124" stroke="rgba(255,255,255,0.35)" stroke-width="1.4" stroke-linecap="round"/>
          <!-- Pedestal reflection -->
          <ellipse cx="150" cy="202" rx="86" ry="12" fill="url(#g-fra-floor)"/>
          <!-- Crystal flacon cap & metallic collar -->
          <rect x="122" y="28" width="56" height="26" rx="6" fill="url(#g-fra-cap)" stroke="rgba(255,255,255,0.36)" stroke-width="1.2"/>
          <line x1="132" y1="33" x2="168" y2="33" stroke="rgba(255,255,255,0.48)" stroke-width="1.2" stroke-linecap="round"/>
          <rect x="136" y="54" width="28" height="14" rx="2" fill="rgba(251,191,36,0.22)" stroke="rgba(251,191,36,0.48)" stroke-width="1"/>
          <!-- Sculpted glass bottle body -->
          <rect x="94" y="68" width="112" height="128" rx="20" fill="url(#g-fra-glass)" stroke="rgba(255,255,255,0.28)" stroke-width="1.3"/>
          <!-- Inner glass bevel & essence fill -->
          <rect x="103" y="77" width="94" height="110" rx="14" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
          <path d="M104 114 C124 108 176 120 196 112 V173 C196 181 190 186 182 186 H118 C110 186 104 181 104 173 Z" fill="url(#g-fra-liquid)"/>
          <!-- Diagonal crystal highlight reflection -->
          <path d="M110 74 L132 74 L108 164 L102 152 Z" fill="url(#g-fra-sheen)"/>
          <line x1="192" y1="84" x2="192" y2="174" stroke="rgba(255,255,255,0.22)" stroke-width="1.4" stroke-linecap="round"/>
          <!-- Frosted couture label plaque -->
          <rect x="114" y="106" width="72" height="54" rx="9" fill="rgba(10,10,16,0.72)" stroke="rgba(251,191,36,0.45)" stroke-width="1.1"/>
          <rect x="128" y="122" width="44" height="5.5" rx="2.75" fill="#fafafa"/>
          <rect x="136" y="135" width="28" height="4" rx="2" fill="#fcd34d" fill-opacity="0.8"/>
          <rect x="132" y="146" width="36" height="3.5" rx="1.75" fill="rgba(255,255,255,0.34)"/>
          <!-- Translucent storefront telemetry / catalog card -->
          <rect x="234" y="42" width="136" height="146" rx="16" fill="url(#g-fra-panel)" stroke="rgba(255,255,255,0.16)" stroke-width="1.1"/>
          <circle cx="252" cy="60" r="3.5" fill="#34d399"/>
          <rect x="264" y="56.5" width="56" height="7" rx="3.5" fill="rgba(255,255,255,0.32)"/>
          <rect x="248" y="78" width="108" height="38" rx="9" fill="rgba(139,92,246,0.16)" stroke="rgba(167,139,250,0.42)"/>
          <rect x="260" y="90" width="58" height="6" rx="3" fill="#e9d5ff"/>
          <rect x="260" y="101" width="40" height="4.5" rx="2.25" fill="rgba(251,191,36,0.75)"/>
          <rect x="248" y="126" width="50" height="22" rx="7" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)"/>
          <rect x="306" y="126" width="50" height="22" rx="7" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)"/>
          <rect x="248" y="158" width="108" height="18" rx="9" fill="rgba(139,92,246,0.32)" stroke="rgba(196,181,253,0.55)"/>
          <rect x="280" y="164.5" width="44" height="5" rx="2.5" fill="#fafafa"/>
        </svg>`;
  }
}

// ── DOM References ───────────────────────────────────────────────────────────
const navbar = document.getElementById('site-navbar');
const navLinks = document.querySelectorAll('.nav-links a[data-nav-section]');
const railLinks = document.querySelectorAll('#section-rail a[data-rail-section]');
const navSoundBtn = document.getElementById('nav-sound-btn');
const navSoundOn = document.getElementById('nav-sound-on');
const navSoundOff = document.getElementById('nav-sound-off');
const cmdPaletteBtn = document.getElementById('cmd-palette-btn');
const langSwitcher = document.getElementById('lang-switcher');
const langButtons = document.querySelectorAll('.lang-btn');
const avatarBtn = document.getElementById('avatar-btn');
const moreAboutBtn = document.getElementById('more-about-btn');
const heroMetricsEl = document.getElementById('hero-metrics');
const servicesGridEl = document.getElementById('services-grid');
const heroConnectRowEl = document.getElementById('hero-connect-row');
const skillsSectionEl = document.getElementById('skills');
const specialtiesGridEl = document.getElementById('specialties-grid');
const experienceTimelineEl = document.getElementById('experience-timeline');
const educationTimelineEl = document.getElementById('education-timeline');
const languagesListEl = document.getElementById('languages-list');
const certsLinkedinLink = document.getElementById('certs-linkedin-link');
const certFiltersEl = document.getElementById('cert-filters');
const certsGroupsEl = document.getElementById('certs-groups');
const venturesGridEl = document.getElementById('ventures-grid');
const projectsSectionEl = document.getElementById('projects');
const projectFiltersEl = document.getElementById('project-filters');
const filterTabs = document.querySelectorAll('.filter-tab');
const projectViewSwitcherEl = document.getElementById('project-view-switcher');
const viewModeButtons = document.querySelectorAll('.view-mode-btn');
const projectShowcaseEl = document.getElementById('project-showcase');
const showcaseStageEl = document.getElementById('showcase-stage');
const showcaseStripEl = document.getElementById('showcase-strip');
const projectsGridEl = document.getElementById('projects-grid');
const projectsGithubLink = document.getElementById('projects-github-link');
const contactTimezoneEl = document.getElementById('contact-timezone');
const directEmailLink = document.getElementById('direct-email-link');
const copyDirectEmailBtn = document.getElementById('copy-direct-email-btn');
const contactProfileLinksEl = document.getElementById('contact-profile-links');
const contactTopicEl = document.getElementById('contact-topic');
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const submitBtn = contactForm.querySelector('.submit-btn');
const footerSocialsEl = document.getElementById('footer-socials');

// ── Dynamic Section Ambient Accent ───────────────────────────────────────────
function setSectionAmbient(sectionEl, { hex, rgb } = {}) {
  if (!sectionEl || !rgb) return;
  sectionEl.style.setProperty('--ambient-rgb', rgb);
  if (hex) {
    sectionEl.style.setProperty('--ambient-color', hex);
  }
  ps5Backdrop.setAmbientAccent(rgb);
}

// ── Global Navbar Audio Toggle Sync ──────────────────────────────────────────
function updateNavSoundUi() {
  if (!navSoundBtn) return;
  const dict = getDict();
  const muted = isSoundMuted();
  navSoundBtn.classList.toggle('is-muted', muted);
  navSoundBtn.setAttribute('aria-pressed', String(muted));
  navSoundBtn.setAttribute('aria-label', muted ? dict.nav.soundOffAria : dict.nav.soundOnAria);
  navSoundBtn.title = muted ? dict.nav.soundOffTitle : dict.nav.soundOnTitle;
  navSoundOn?.classList.toggle('is-hidden', muted);
  navSoundOff?.classList.toggle('is-hidden', !muted);
}

function handleGlobalAudioToggle() {
  const muted = toggleSoundMute();
  const dict = getDict();
  showToast({
    title: muted ? dict.toast.audioMutedTitle : dict.toast.audioEnabledTitle,
    type: 'info',
    duration: 2000,
  });
}

onSoundStateChange(updateNavSoundUi);
if (navSoundBtn) {
  navSoundBtn.addEventListener('click', handleGlobalAudioToggle);
}

// ── Segmented Control Indicator Positioning ──────────────────────────────────
function syncSegmentedIndicator(container) {
  if (!container) return;
  const indicator = container.querySelector('.segmented-indicator');
  const activeOption = container.querySelector('.segmented-option.is-active');
  if (!indicator || !activeOption) return;

  const containerRect = container.getBoundingClientRect();
  const activeRect = activeOption.getBoundingClientRect();
  if (activeRect.width === 0) return;

  const offsetLeft = activeRect.left - containerRect.left;
  indicator.style.width = `${activeRect.width}px`;
  indicator.style.transform = `translate3d(${offsetLeft}px, 0, 0)`;
}

function syncAllSegmentedControls() {
  syncSegmentedIndicator(langSwitcher);
  syncSegmentedIndicator(certFiltersEl);
  syncSegmentedIndicator(projectFiltersEl);
  syncSegmentedIndicator(projectViewSwitcherEl);
}

// ── Renderers (Single Source of Truth -> DOM) ────────────────────────────────
function renderHeroMetrics() {
  if (!heroMetricsEl) return;
  heroMetricsEl.innerHTML = '';
  HERO_METRICS.forEach((metric) => {
    const card = document.createElement('div');
    card.className = 'metric-card';

    const value = document.createElement('span');
    value.className = 'metric-value';
    value.dataset.i18n = metric.valueKey;
    value.textContent = t(metric.valueKey);

    const label = document.createElement('span');
    label.className = 'metric-label';
    label.dataset.i18n = metric.labelKey;
    label.textContent = t(metric.labelKey);

    card.append(value, label);
    heroMetricsEl.appendChild(card);
  });
}

function renderServices() {
  if (!servicesGridEl) return;
  servicesGridEl.innerHTML = '';
  SERVICES.forEach((svc) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'service-pill';
    btn.dataset.serviceFilter = svc.filter;

    const dot = document.createElement('span');
    dot.className = `service-dot ${svc.dotClass}`;
    dot.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.dataset.i18n = svc.labelKey;
    text.textContent = t(svc.labelKey);

    btn.append(dot, text);
    btn.addEventListener('click', () => {
      applyProjectFilter(svc.filter);
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    servicesGridEl.appendChild(btn);
  });
}

function renderSocialLinks() {
  const profiles = getActiveSocialProfiles();

  if (heroConnectRowEl) {
    heroConnectRowEl.innerHTML = '';
    profiles.forEach((profile) => {
      const link = document.createElement('a');
      link.href = profile.href;
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.className = `connect-btn${profile.key === 'whatsapp' ? ' connect-whatsapp' : ''}`;
      link.setAttribute('aria-label', profile.label);
      link.innerHTML = `${SOCIAL_ICONS[profile.key] || ''}<span>${profile.label}</span>`;
      heroConnectRowEl.appendChild(link);
    });

    const emailBtn = document.createElement('button');
    emailBtn.type = 'button';
    emailBtn.id = 'copy-email-btn';
    emailBtn.className = 'connect-btn connect-email';
    emailBtn.innerHTML = `${SOCIAL_ICONS.mail}<span id="copy-email-label" data-i18n="hero.emailBtn">${t('hero.emailBtn')}</span>`;
    emailBtn.addEventListener('click', handleCopyHeroEmail);
    heroConnectRowEl.appendChild(emailBtn);
  }

  if (contactProfileLinksEl) {
    contactProfileLinksEl.innerHTML = '';
    profiles.forEach((profile) => {
      const link = document.createElement('a');
      link.href = profile.href;
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.className = 'contact-profile-pill';
      link.textContent = `${profile.label} ↗`;
      contactProfileLinksEl.appendChild(link);
    });
  }

  if (footerSocialsEl) {
    footerSocialsEl.innerHTML = '';
    profiles.forEach((profile) => {
      const link = document.createElement('a');
      link.href = profile.href;
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.className = 'footer-social-icon';
      link.setAttribute('aria-label', profile.label);
      link.title = profile.label;
      link.innerHTML = SOCIAL_ICONS[profile.key] || '';
      footerSocialsEl.appendChild(link);
    });
  }
}

let activeSpecialtyIndex = null;

function renderSpecialties() {
  if (!specialtiesGridEl) return;
  specialtiesGridEl.innerHTML = '';
  SPECIALTIES.forEach((spec) => {
    const card = document.createElement('article');
    card.className = 'specialty-card';
    card.dataset.specialtyIndex = String(spec.index);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-expanded', 'false');

    const topBar = document.createElement('div');
    topBar.className = 'specialty-card-top';

    const idx = document.createElement('span');
    idx.className = 'specialty-index';
    idx.textContent = spec.code;

    const chevron = document.createElement('span');
    chevron.className = 'specialty-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = '▾';

    topBar.append(idx, chevron);

    const title = document.createElement('h3');
    title.dataset.i18n = spec.titleKey;
    title.textContent = t(spec.titleKey);

    const summary = document.createElement('p');
    summary.className = 'specialty-summary';
    summary.dataset.i18n = spec.shortKey;
    summary.textContent = t(spec.shortKey);

    const desc = document.createElement('p');
    desc.className = 'specialty-desc';
    desc.dataset.i18n = spec.descKey;
    desc.textContent = t(spec.descKey);

    const activateCard = () => {
      const next = activeSpecialtyIndex === spec.index ? null : spec.index;
      highlightSpecialtyCard(next);
      playTick(spec.index);
      if (next !== null) {
        setSectionAmbient(skillsSectionEl, { hex: spec.themeAccent, rgb: spec.themeAccentRgb });
        if (typeof keyboard3d?.focusSpecialty === 'function') {
          keyboard3d.focusSpecialty(next);
        }
      }
    };

    card.addEventListener('pointerenter', () => {
      setSectionAmbient(skillsSectionEl, { hex: spec.themeAccent, rgb: spec.themeAccentRgb });
    });
    card.addEventListener('focus', () => {
      setSectionAmbient(skillsSectionEl, { hex: spec.themeAccent, rgb: spec.themeAccentRgb });
    });
    card.addEventListener('click', activateCard);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activateCard();
      }
    });

    card.append(topBar, title, summary, desc);
    specialtiesGridEl.appendChild(card);
  });
}

function highlightSpecialtyCard(index) {
  activeSpecialtyIndex = index;
  const cards = specialtiesGridEl?.querySelectorAll('.specialty-card') || [];
  cards.forEach((card) => {
    const cardIdx = Number(card.dataset.specialtyIndex);
    const active = index !== null && cardIdx === index;
    card.classList.toggle('is-active', active);
    card.setAttribute('aria-expanded', String(active));
  });
}

// ── Minimalist Issuer & Institution SVG Badges ───────────────────────────────
function createUtnLogoSvg(label = 'UTN') {
  return `
    <svg class="edu-logo-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="11" fill="#f5f5f7" stroke="rgba(15,23,42,0.12)" stroke-width="1.2"/>
      <rect x="9" y="11" width="30" height="3.2" rx="1.6" fill="#1d4ed8"/>
      <text x="24" y="30.5" text-anchor="middle" fill="#0f172a" font-family="-apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', sans-serif" font-size="13.5" font-weight="800" letter-spacing="-0.03em">${label}</text>
      <rect x="14" y="35.5" width="20" height="2" rx="1" fill="#64748b" opacity="0.55"/>
    </svg>`;
}

const ISSUER_ICONS = {
  'microsoft-github': `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="8" height="8" rx="1.6" fill="#a78bfa"/>
      <rect x="13" y="3" width="8" height="8" rx="1.6" fill="#34d399"/>
      <rect x="3" y="13" width="8" height="8" rx="1.6" fill="#38bdf8"/>
      <rect x="13" y="13" width="8" height="8" rx="1.6" fill="#fafafa" fill-opacity="0.85"/>
    </svg>`,
  anthropic: `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8.6 18L13.1 6h2.2L19.8 18h-2.3l-1-2.9h-4.6L10.9 18H8.6Zm4-4.9h3.2L14.2 8.4l-1.6 4.7Z" fill="#fafafa"/>
      <path d="M4.2 18L8.7 6h2.1L6.3 18H4.2Z" fill="#a78bfa"/>
    </svg>`,
  ibm: `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7.2h16M4 10.4h16M6.5 13.6h11M4 16.8h16" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  cisco: `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 14v-2M8 15V9M12 16V7M16 15V9M20 14v-2" stroke="#34d399" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,
  aws: `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7.5 13.5h9a3 3 0 0 0 .3-5.98A4.6 4.6 0 0 0 8 6.8a3.4 3.4 0 0 0-.5 6.7Z" stroke="#fafafa" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M5.5 16.8c3.6 2.2 9.4 2.2 13 0" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
  daxus: `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="13" width="3.5" height="6" rx="1" fill="#a78bfa"/>
      <rect x="10.25" y="9" width="3.5" height="10" rx="1" fill="#38bdf8"/>
      <rect x="16.5" y="5" width="3.5" height="14" rx="1" fill="#34d399"/>
    </svg>`,
};

function buildTimelineItem(item) {
  const li = document.createElement('li');
  li.className = 'timeline-item';

  const node = document.createElement('span');
  node.className = `timeline-node${item.nodeClass ? ` ${item.nodeClass}` : ''}`;
  node.setAttribute('aria-hidden', 'true');

  const hasLogoSlot = Boolean(item.logoSrc || item.logoBadge);
  const article = document.createElement('article');
  article.className = `timeline-card${hasLogoSlot ? ' timeline-card-with-logo' : ''}`;

  if (hasLogoSlot) {
    const logoSlot = document.createElement('div');
    logoSlot.className = 'edu-logo-slot';
    if (item.logoSrc) {
      const img = document.createElement('img');
      img.src = item.logoSrc;
      img.alt = item.logoAltKey ? t(item.logoAltKey) : '';
      img.className = 'edu-logo-img';
      img.loading = 'lazy';
      logoSlot.appendChild(img);
    } else {
      logoSlot.innerHTML = createUtnLogoSvg(item.logoBadge);
    }
    article.appendChild(logoSlot);
  }

  const contentWrap = document.createElement('div');
  contentWrap.className = 'timeline-card-body';

  const meta = document.createElement('div');
  meta.className = 'timeline-meta timeline-meta-split';

  const org = document.createElement('span');
  org.className = 'timeline-org';
  org.dataset.i18n = item.orgKey;
  org.textContent = t(item.orgKey);

  const date = document.createElement('span');
  date.className = 'timeline-date';
  date.dataset.i18n = item.dateKey;
  date.textContent = t(item.dateKey);

  meta.append(org, date);

  const heading = document.createElement('h4');
  heading.dataset.i18n = item.titleKey;
  heading.textContent = t(item.titleKey);

  const desc = document.createElement('p');
  desc.dataset.i18n = item.descKey;
  desc.textContent = t(item.descKey);

  contentWrap.append(meta, heading, desc);

  if (item.focusKey) {
    const focus = document.createElement('p');
    focus.className = 'timeline-focus';
    focus.dataset.i18n = item.focusKey;
    focus.textContent = t(item.focusKey);
    contentWrap.appendChild(focus);
  }

  article.appendChild(contentWrap);
  li.append(node, article);
  return li;
}

function renderTrajectory() {
  if (experienceTimelineEl) {
    experienceTimelineEl.innerHTML = '';
    EXPERIENCE.forEach((item) => experienceTimelineEl.appendChild(buildTimelineItem(item)));
  }

  if (educationTimelineEl) {
    educationTimelineEl.innerHTML = '';
    EDUCATION.forEach((item) => educationTimelineEl.appendChild(buildTimelineItem(item)));
  }

  if (languagesListEl) {
    languagesListEl.innerHTML = '';
    LANGUAGES.forEach((langItem) => {
      const row = document.createElement('div');
      row.className = 'language-row';

      const name = document.createElement('span');
      name.className = 'language-name';
      name.dataset.i18n = langItem.nameKey;
      name.textContent = t(langItem.nameKey);

      const level = document.createElement('span');
      level.className = 'language-level';
      level.dataset.i18n = langItem.levelKey;
      level.textContent = langItem.cefrLevel
        ? `${t(langItem.levelKey)} · ${langItem.cefrLevel}`
        : t(langItem.levelKey);

      row.append(name, level);
      languagesListEl.appendChild(row);
    });
  }
}

const CERT_TIER_ICONS = {
  certification:
    '<svg class="cert-tier-icon tier-platinum" viewBox="0 0 16 16" fill="none" aria-hidden="true"><polygon points="8,1.2 14,5.4 11.8,14.2 4.2,14.2 2,5.4" stroke="currentColor" stroke-width="1.35" fill="currentColor" fill-opacity="0.16"/><polygon points="8,4.2 10.7,6.6 9.6,11.2 6.4,11.2 5.3,6.6" fill="currentColor" fill-opacity="0.72"/></svg>',
  badge:
    '<svg class="cert-tier-icon tier-gold" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.2" stroke="currentColor" stroke-width="1.3" fill="currentColor" fill-opacity="0.14"/><path d="M8 4.1 9.1 6.7 11.9 7 9.8 8.9 10.4 11.6 8 10.2 5.6 11.6 6.2 8.9 4.1 7 6.9 6.7Z" fill="currentColor"/></svg>',
  training:
    '<svg class="cert-tier-icon tier-bronze" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.8 13.4 4.2V8.6C13.4 11.5 11.1 13.4 8 14.4 4.9 13.4 2.6 11.5 2.6 8.6V4.2L8 1.8Z" stroke="currentColor" stroke-width="1.3" fill="currentColor" fill-opacity="0.14"/><path d="M5.6 8.1 7.2 9.7 10.5 6.4" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

const CERT_KIND_META = {
  certification: {
    i18nKey: 'experience.certKindCertification',
    filterKey: 'experience.certFilters.certification',
    badgeClass: 'is-certification is-tier-platinum',
    tierIcon: CERT_TIER_ICONS.certification,
  },
  badge: {
    i18nKey: 'experience.certKindBadge',
    filterKey: 'experience.certFilters.badge',
    badgeClass: 'is-badge is-tier-gold',
    tierIcon: CERT_TIER_ICONS.badge,
  },
  training: {
    i18nKey: 'experience.certKindTraining',
    filterKey: 'experience.certFilters.training',
    badgeClass: 'is-training is-tier-bronze',
    tierIcon: CERT_TIER_ICONS.training,
  },
};

function renderCertFilters() {
  if (!certFiltersEl) return;
  const availableKinds = ['certification', 'badge', 'training'].filter((kind) =>
    CERTIFICATIONS.some((c) => c.kind === kind)
  );
  const filterSpecs = [
    { value: 'all', labelKey: 'experience.certFilters.all' },
    ...availableKinds.map((kind) => ({ value: kind, labelKey: CERT_KIND_META[kind].filterKey })),
  ];

  certFiltersEl.innerHTML = '<span class="segmented-indicator" aria-hidden="true"></span>';

  filterSpecs.forEach((spec) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cert-filter-tab segmented-option${spec.value === activeCertFilter ? ' is-active' : ''}`;
    btn.dataset.certFilter = spec.value;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(spec.value === activeCertFilter));
    btn.dataset.i18n = spec.labelKey;
    btn.textContent = t(spec.labelKey);
    btn.addEventListener('click', () => {
      playTick(1);
      applyCertFilter(spec.value);
    });
    certFiltersEl.appendChild(btn);
  });
}

function applyCertFilter(kind) {
  activeCertFilter = kind || 'all';

  certFiltersEl?.querySelectorAll('.cert-filter-tab').forEach((tab) => {
    const active = tab.dataset.certFilter === activeCertFilter;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  certsGroupsEl?.querySelectorAll('.cert-group').forEach((groupEl) => {
    let visibleCount = 0;
    groupEl.querySelectorAll('.cert-card').forEach((card) => {
      const match = activeCertFilter === 'all' || card.dataset.certKind === activeCertFilter;
      card.classList.toggle('is-filtered-out', !match);
      if (match) visibleCount += 1;
    });
    const countEl = groupEl.querySelector('.cert-group-count');
    if (countEl) {
      countEl.textContent = String(visibleCount);
    }
    const gridEl = groupEl.querySelector('.cert-group-grid');
    if (gridEl) {
      gridEl.dataset.visibleCount = String(visibleCount);
    }
    groupEl.classList.toggle('is-filtered-out', visibleCount === 0);
  });

  syncSegmentedIndicator(certFiltersEl);
}

function renderCertifications() {
  if (certsLinkedinLink) {
    certsLinkedinLink.href = CONTACT_CONFIG.linkedin;
  }

  renderCertFilters();

  if (!certsGroupsEl) return;
  certsGroupsEl.innerHTML = '';

  CERTIFICATION_GROUPS.forEach((group) => {
    const items = CERTIFICATIONS.filter((cert) => cert.category === group.id);
    if (items.length === 0) return;

    const section = document.createElement('section');
    section.className = 'cert-group';
    section.dataset.certGroup = group.id;

    const header = document.createElement('div');
    header.className = 'cert-group-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'cert-group-titles';

    const title = document.createElement('h4');
    title.className = 'cert-group-title';
    title.dataset.i18n = group.titleKey;
    title.textContent = t(group.titleKey);

    const subtitle = document.createElement('p');
    subtitle.className = 'cert-group-subtitle';
    subtitle.dataset.i18n = group.subtitleKey;
    subtitle.textContent = t(group.subtitleKey);

    titleWrap.append(title, subtitle);

    const counter = document.createElement('span');
    counter.className = 'cert-group-count';
    counter.textContent = String(items.length);

    header.append(titleWrap, counter);

    const grid = document.createElement('div');
    grid.className = 'cert-group-grid';
    grid.dataset.visibleCount = String(items.length);

    items.forEach((cert) => {
      const kindMeta = CERT_KIND_META[cert.kind] || CERT_KIND_META.training;
      const card = document.createElement('article');
      card.className = `cert-pill cert-card cert-kind-${cert.kind}`;
      card.dataset.certId = cert.id;
      card.dataset.certKind = cert.kind;

      const iconWrap = document.createElement('span');
      iconWrap.className = 'cert-issuer-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.innerHTML = ISSUER_ICONS[cert.issuerIcon] || ISSUER_ICONS.daxus;

      const info = document.createElement('div');
      info.className = 'cert-info';

      const topRow = document.createElement('div');
      topRow.className = 'cert-top-row';

      const kindBadge = document.createElement('span');
      kindBadge.className = `cert-kind-badge ${kindMeta.badgeClass}`;
      kindBadge.innerHTML = kindMeta.tierIcon || '';
      const kindLabel = document.createElement('span');
      kindLabel.dataset.i18n = kindMeta.i18nKey;
      kindLabel.textContent = t(kindMeta.i18nKey);
      kindBadge.appendChild(kindLabel);
      topRow.appendChild(kindBadge);

      if (cert.date) {
        const dateEl = document.createElement('span');
        dateEl.className = 'cert-date';
        dateEl.textContent = cert.date;
        topRow.appendChild(dateEl);
      }

      const certTitle = document.createElement('strong');
      certTitle.dataset.i18n = cert.titleKey;
      certTitle.textContent = t(cert.titleKey);

      const issuer = document.createElement('span');
      issuer.className = 'cert-issuer';
      issuer.dataset.i18n = cert.issuerKey;
      issuer.textContent = t(cert.issuerKey);

      info.append(topRow, certTitle, issuer);

      if (cert.credentialId || cert.verifyUrl) {
        const footerRow = document.createElement('div');
        footerRow.className = 'cert-extra';
        if (cert.credentialId) {
          const idWrap = document.createElement('span');
          idWrap.className = 'cert-credential-id';

          const idLabel = document.createElement('span');
          idLabel.dataset.i18n = 'experience.certIdLabel';
          idLabel.textContent = t('experience.certIdLabel');

          const idValue = document.createElement('code');
          idValue.textContent = cert.credentialId;

          idWrap.append(idLabel, ': ', idValue);
          footerRow.appendChild(idWrap);
        }
        if (cert.verifyUrl) {
          const link = document.createElement('a');
          link.href = cert.verifyUrl;
          link.target = '_blank';
          link.rel = 'noreferrer';
          link.className = 'cert-verify-link';
          link.dataset.i18n = 'experience.certVerifyLabel';
          link.textContent = t('experience.certVerifyLabel');
          footerRow.appendChild(link);
        }
        info.appendChild(footerRow);
      }

      card.append(iconWrap, info);
      grid.appendChild(card);
    });

    section.append(header, grid);
    certsGroupsEl.appendChild(section);
  });

  applyCertFilter(activeCertFilter);
}

function renderContactTopics() {
  if (!contactTopicEl) return;
  const previousValue = contactTopicEl.value;
  contactTopicEl.innerHTML = '';

  const placeholderOpt = document.createElement('option');
  placeholderOpt.value = '';
  placeholderOpt.dataset.i18n = 'contact.topicPlaceholder';
  placeholderOpt.textContent = t('contact.topicPlaceholder');
  contactTopicEl.appendChild(placeholderOpt);

  CONTACT_TOPICS.forEach((topic) => {
    const opt = document.createElement('option');
    opt.value = topic.value;
    opt.dataset.i18n = topic.labelKey;
    opt.textContent = t(topic.labelKey);
    contactTopicEl.appendChild(opt);
  });

  if (previousValue) {
    contactTopicEl.value = previousValue;
  }
}

function inquireAboutWorkshop() {
  const dict = getDict();
  const contactSection = document.getElementById('contact');
  const messageField = contactForm?.elements?.message;

  if (contactSection) {
    contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (contactTopicEl) {
    contactTopicEl.value = 'other';
  }

  if (messageField) {
    messageField.value = dict.ventures.v1InquireTemplate;
    messageField.classList.remove('is-invalid', 'is-shaking');
    messageField.removeAttribute('aria-invalid');
    messageField.classList.remove('is-prefilled');
    void messageField.offsetWidth;
    messageField.classList.add('is-prefilled');

    if (prefillGlowTimer) clearTimeout(prefillGlowTimer);
    prefillGlowTimer = setTimeout(() => {
      messageField.classList.remove('is-prefilled');
    }, 1600);

    setTimeout(() => {
      messageField.focus({ preventScroll: true });
    }, 320);
  }

  showToast({
    title: dict.ventures.v1InquireToastTitle,
    subtitle: dict.ventures.v1InquireToastSubtitle,
    type: 'success',
    duration: 3400,
  });
}

function jumpToProjectCard(projectId) {
  if (activeProjectFilter !== 'all') {
    applyProjectFilter('all');
  }
  if (projectViewMode === 'showcase' && projectShowcaseEl) {
    selectShowcaseProject(projectId, { animate: true, playSound: true });
    projectShowcaseEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const targetCard = document.getElementById(`project-${projectId}`);
  if (targetCard) {
    targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    targetCard.classList.remove('is-target-highlight');
    void targetCard.offsetWidth;
    targetCard.classList.add('is-target-highlight');
    setTimeout(() => targetCard.classList.remove('is-target-highlight'), 1800);
  } else {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderVentures() {
  if (!venturesGridEl) return;
  venturesGridEl.innerHTML = '';
  venturesGridEl.style.setProperty('--ventures-count', String(IMPACT.length));

  IMPACT.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'venture-card';

    const badge = document.createElement('span');
    badge.className = `project-status ${item.badgeTone}`;
    badge.dataset.i18n = item.badgeKey;
    badge.textContent = t(item.badgeKey);

    const title = document.createElement('h3');
    title.dataset.i18n = item.titleKey;
    title.textContent = t(item.titleKey);

    const desc = document.createElement('p');
    desc.dataset.i18n = item.descKey;
    desc.textContent = t(item.descKey);

    card.append(badge, title, desc);

    if (Array.isArray(item.tagKeys) && item.tagKeys.length > 0) {
      const tagsRow = document.createElement('div');
      tagsRow.className = 'venture-tags';
      item.tagKeys.forEach((tagKey) => {
        const tag = document.createElement('span');
        tag.className = 'venture-tag';
        tag.dataset.i18n = tagKey;
        tag.textContent = t(tagKey);
        tagsRow.appendChild(tag);
      });
      card.appendChild(tagsRow);
    }

    const actions = document.createElement('div');
    actions.className = 'venture-actions';

    if (item.ctaType === 'workshop') {
      const workshopBtn = document.createElement('button');
      workshopBtn.type = 'button';
      workshopBtn.className = 'venture-link venture-action-btn';
      workshopBtn.dataset.i18n = 'ventures.v1Cta';
      workshopBtn.textContent = t('ventures.v1Cta');
      workshopBtn.addEventListener('click', inquireAboutWorkshop);
      actions.appendChild(workshopBtn);
    }

    if (item.liveUrl) {
      const link = document.createElement('a');
      link.href = item.liveUrl;
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.className = 'venture-link';
      link.dataset.i18n = 'ventures.visitSite';
      link.textContent = t('ventures.visitSite');
      actions.appendChild(link);
    }

    if (item.projectId) {
      const caseLink = document.createElement('a');
      caseLink.href = `#project-${item.projectId}`;
      caseLink.className = 'venture-secondary-link';
      caseLink.dataset.i18n = 'ventures.viewCase';
      caseLink.textContent = t('ventures.viewCase');
      caseLink.addEventListener('click', (event) => {
        event.preventDefault();
        jumpToProjectCard(item.projectId);
      });
      actions.appendChild(caseLink);
    }

    if (actions.childNodes.length > 0) {
      card.appendChild(actions);
    }

    venturesGridEl.appendChild(card);
  });
}

function inquireAboutProject(projectId) {
  const project = PROJECTS.find((p) => p.id === projectId);
  if (!project) return;
  const projectTitle = t(project.titleKey);
  const dict = getDict();

  const contactSection = document.getElementById('contact');
  const messageField = contactForm?.elements?.message;

  if (contactSection) {
    contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (contactTopicEl && project.defaultTopic) {
    contactTopicEl.value = project.defaultTopic;
  }

  if (messageField) {
    messageField.value = formatTemplate(dict.projects.inquireTemplate, { project: projectTitle });
    messageField.classList.remove('is-invalid', 'is-shaking');
    messageField.removeAttribute('aria-invalid');
    messageField.classList.remove('is-prefilled');
    void messageField.offsetWidth;
    messageField.classList.add('is-prefilled');

    if (prefillGlowTimer) clearTimeout(prefillGlowTimer);
    prefillGlowTimer = setTimeout(() => {
      messageField.classList.remove('is-prefilled');
    }, 1600);

    setTimeout(() => {
      messageField.focus({ preventScroll: true });
    }, 320);
  }

  showToast({
    title: dict.projects.inquireToastTitle,
    subtitle: formatTemplate(dict.projects.inquireToastSubtitle, { project: projectTitle }),
    type: 'success',
    duration: 3400,
  });
}

function openProjectCaseStudy(projectId, triggerEl = null) {
  const project = PROJECTS.find((p) => p.id === projectId);
  if (!project) return;
  const dict = getDict();
  const modalLinks = [];
  if (project.repoUrl) modalLinks.push({ label: dict.projects.githubLink, href: project.repoUrl, tone: 'repo' });
  if (project.liveUrl) modalLinks.push({ label: dict.projects.liveLink, href: project.liveUrl, tone: 'live' });

  openModal({
    id: `project-case-${project.id}`,
    variant: 'case-study',
    title: t(project.titleKey),
    imageSrc: project.image || '',
    imageAlt: formatTemplate(dict.projects.previewAlt, { project: t(project.titleKey) }),
    closeAria: dict.modal.closeAria,
    controlsHint: dict.modal.controlsHint,
    links: modalLinks,
    caseStudy: {
      category: t(project.categoryKey),
      statusLabel: t(project.statusKey),
      statusTone: project.statusTone,
      artworkHtml: project.image ? '' : createProjectArtworkSvg(project.visualType),
      objectiveLabel: dict.modal.objectiveLabel,
      objectiveText: t(project.descKey),
      stackLabel: dict.modal.stackLabel,
      techStack: project.techStack,
      attributesLabel: dict.modal.attributesLabel,
      attributes: project.attributeKeys.map((key) => t(key)),
      accentRgb: project.themeAccentRgb,
      primaryAction: {
        label: dict.projects.inquireBtn,
        onClick: () => inquireAboutProject(project.id),
      },
    },
    trigger: triggerEl,
  });
}

function getFilteredProjects() {
  if (activeProjectFilter === 'all') return PROJECTS;
  return PROJECTS.filter((project) => project.categories.includes(activeProjectFilter));
}

function selectShowcaseProject(projectId, { animate = true, playSound = false } = {}) {
  const visible = getFilteredProjects();
  if (visible.length === 0) return;
  const matched = visible.find((p) => p.id === projectId) || visible[0];
  const changed = matched.id !== activeShowcaseProjectId;
  activeShowcaseProjectId = matched.id;

  if (playSound && changed) {
    playTick(PROJECTS.indexOf(matched));
  }

  renderShowcase({ animate: animate && changed });
}

function stepShowcase(delta) {
  const visible = getFilteredProjects();
  if (visible.length <= 1) return;
  const currentIdx = Math.max(0, visible.findIndex((p) => p.id === activeShowcaseProjectId));
  const nextIdx = (currentIdx + delta + visible.length) % visible.length;
  selectShowcaseProject(visible[nextIdx].id, { animate: true, playSound: true });
}

function renderShowcase({ animate = false } = {}) {
  if (!showcaseStageEl || !showcaseStripEl) return;
  const visible = getFilteredProjects();
  if (visible.length === 0) return;

  const active = visible.find((p) => p.id === activeShowcaseProjectId) || visible[0];
  activeShowcaseProjectId = active.id;

  setSectionAmbient(projectsSectionEl, { hex: active.themeAccent, rgb: active.themeAccentRgb });

  // ── Panoramic Hero Stage ───────────────────────────────────────────────────
  showcaseStageEl.innerHTML = '';
  showcaseStageEl.style.setProperty('--showcase-accent-rgb', active.themeAccentRgb);

  const stageShell = document.createElement('article');
  stageShell.className = `showcase-hero-card${animate ? ' is-switching' : ''}`;
  stageShell.dataset.projectId = active.id;

  const visualPane = document.createElement('div');
  visualPane.className = 'showcase-visual-pane';

  if (active.image) {
    const img = document.createElement('img');
    img.src = active.image;
    img.alt = formatTemplate(t('projects.previewAlt'), { project: t(active.titleKey) });
    img.className = 'project-visual-img';
    visualPane.appendChild(img);
  } else {
    visualPane.innerHTML = createProjectArtworkSvg(active.visualType);
  }

  const infoPane = document.createElement('div');
  infoPane.className = 'showcase-info-pane';

  const topRow = document.createElement('div');
  topRow.className = 'card-top';

  const headingGroup = document.createElement('div');
  headingGroup.className = 'project-heading-group';

  const eyebrow = document.createElement('span');
  eyebrow.className = 'project-category-eyebrow';
  eyebrow.dataset.i18n = active.categoryKey;
  eyebrow.textContent = t(active.categoryKey);

  const heading = document.createElement('h3');
  heading.className = 'showcase-title';
  heading.dataset.i18n = active.titleKey;
  heading.textContent = t(active.titleKey);

  headingGroup.append(eyebrow, heading);

  const status = document.createElement('span');
  status.className = `project-status ${active.statusTone}`;
  status.dataset.i18n = active.statusKey;
  status.textContent = t(active.statusKey);

  topRow.append(headingGroup, status);

  const desc = document.createElement('p');
  desc.className = 'showcase-desc';
  desc.dataset.i18n = active.descKey;
  desc.textContent = t(active.descKey);

  const badgesWrap = document.createElement('div');
  badgesWrap.className = 'project-badge-groups';

  const techRow = document.createElement('div');
  techRow.className = 'badges badges-tech';
  active.techStack.forEach((tech) => {
    const span = document.createElement('span');
    span.className = 'badge-tech';
    span.textContent = tech;
    techRow.appendChild(span);
  });

  const attrRow = document.createElement('div');
  attrRow.className = 'badges badges-attr';
  active.attributeKeys.forEach((attrKey) => {
    const span = document.createElement('span');
    span.className = 'badge-attr';
    span.dataset.i18n = attrKey;
    span.textContent = t(attrKey);
    attrRow.appendChild(span);
  });

  badgesWrap.append(techRow, attrRow);

  const actions = document.createElement('div');
  actions.className = 'showcase-actions';

  const caseBtn = document.createElement('button');
  caseBtn.type = 'button';
  caseBtn.className = 'showcase-case-btn';
  caseBtn.dataset.i18n = 'projects.viewCaseBtn';
  caseBtn.textContent = t('projects.viewCaseBtn');
  caseBtn.addEventListener('click', () => openProjectCaseStudy(active.id, caseBtn));
  actions.appendChild(caseBtn);

  if (active.repoUrl) {
    const repoA = document.createElement('a');
    repoA.href = active.repoUrl;
    repoA.target = '_blank';
    repoA.rel = 'noreferrer';
    repoA.className = 'project-ext-link';
    repoA.dataset.i18n = 'projects.githubLink';
    repoA.textContent = t('projects.githubLink');
    actions.appendChild(repoA);
  }

  if (active.liveUrl) {
    const liveA = document.createElement('a');
    liveA.href = active.liveUrl;
    liveA.target = '_blank';
    liveA.rel = 'noreferrer';
    liveA.className = 'project-ext-link project-ext-live';
    liveA.dataset.i18n = 'projects.liveLink';
    liveA.textContent = t('projects.liveLink');
    actions.appendChild(liveA);
  }

  const inquireBtn = document.createElement('button');
  inquireBtn.type = 'button';
  inquireBtn.className = 'project-inquire-btn';
  inquireBtn.dataset.i18n = 'projects.inquireBtn';
  inquireBtn.textContent = t('projects.inquireBtn');
  inquireBtn.addEventListener('click', () => inquireAboutProject(active.id));
  actions.appendChild(inquireBtn);

  infoPane.append(topRow, desc, badgesWrap, actions);
  stageShell.append(visualPane, infoPane);
  showcaseStageEl.appendChild(stageShell);

  if (visible.length > 1) {
    const activeIndex = Math.max(0, visible.findIndex((p) => p.id === active.id));
    const controlsRow = document.createElement('div');
    controlsRow.className = 'showcase-controls-row';

    const counter = document.createElement('span');
    counter.className = 'showcase-counter';
    counter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(visible.length).padStart(2, '0')}`;

    const navArrows = document.createElement('div');
    navArrows.className = 'showcase-arrows';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'showcase-arrow-btn';
    prevBtn.setAttribute('aria-label', t('projects.showcasePrevAria'));
    prevBtn.dataset.i18nAria = 'projects.showcasePrevAria';
    prevBtn.textContent = '‹';
    prevBtn.addEventListener('click', () => stepShowcase(-1));

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'showcase-arrow-btn';
    nextBtn.setAttribute('aria-label', t('projects.showcaseNextAria'));
    nextBtn.dataset.i18nAria = 'projects.showcaseNextAria';
    nextBtn.textContent = '›';
    nextBtn.addEventListener('click', () => stepShowcase(1));

    navArrows.append(prevBtn, nextBtn);
    controlsRow.append(counter, navArrows);
    showcaseStageEl.appendChild(controlsRow);
  }

  bindTiltListeners([stageShell], 2.4);

  // ── Horizontal PS5 Thumbnail Selector Strip ────────────────────────────────
  showcaseStripEl.innerHTML = '';
  visible.forEach((project, idx) => {
    const isSelected = project.id === active.id;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `showcase-tile${isSelected ? ' is-selected' : ''}`;
    tile.dataset.projectId = project.id;
    tile.setAttribute('role', 'option');
    tile.setAttribute('aria-selected', String(isSelected));
    tile.style.setProperty('--tile-accent-rgb', project.themeAccentRgb);

    const thumb = document.createElement('span');
    thumb.className = 'showcase-tile-thumb';
    if (project.image) {
      const img = document.createElement('img');
      img.src = project.image;
      img.alt = '';
      img.loading = 'lazy';
      thumb.appendChild(img);
    } else {
      thumb.innerHTML = createProjectArtworkSvg(project.visualType);
    }

    const meta = document.createElement('span');
    meta.className = 'showcase-tile-meta';

    const num = document.createElement('span');
    num.className = 'showcase-tile-cat';
    num.dataset.i18n = project.categoryKey;
    num.textContent = t(project.categoryKey);

    const title = document.createElement('span');
    title.className = 'showcase-tile-title';
    title.dataset.i18n = project.titleKey;
    title.textContent = t(project.titleKey);

    meta.append(num, title);
    tile.append(thumb, meta);

    tile.addEventListener('click', () => {
      selectShowcaseProject(project.id, { animate: true, playSound: true });
    });
    tile.addEventListener('mouseenter', () => {
      if (!isSelected) {
        setSectionAmbient(projectsSectionEl, { hex: project.themeAccent, rgb: project.themeAccentRgb });
      }
    });
    tile.addEventListener('focus', () => {
      if (project.id !== activeShowcaseProjectId) {
        selectShowcaseProject(project.id, { animate: true, playSound: true });
      }
    });
    tile.dataset.tileIndex = String(idx);
    showcaseStripEl.appendChild(tile);
  });
}

function setProjectViewMode(mode, { playSound = false } = {}) {
  projectViewMode = mode === 'grid' ? 'grid' : 'showcase';
  if (playSound) {
    playTick(projectViewMode === 'showcase' ? 2 : 4);
  }

  projectsSectionEl?.classList.toggle('is-mode-showcase', projectViewMode === 'showcase');
  projectsSectionEl?.classList.toggle('is-mode-grid', projectViewMode === 'grid');

  viewModeButtons.forEach((btn) => {
    const active = btn.dataset.viewMode === projectViewMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  if (projectViewMode === 'showcase') {
    renderShowcase({ animate: false });
  }

  syncSegmentedIndicator(projectViewSwitcherEl);
}

viewModeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setProjectViewMode(btn.dataset.viewMode || 'showcase', { playSound: true });
  });
});

if (projectShowcaseEl) {
  projectShowcaseEl.addEventListener('keydown', (event) => {
    if (shouldIgnoreShortcut(event)) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepShowcase(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepShowcase(-1);
    } else if (event.key === 'Enter' && event.target === projectShowcaseEl) {
      event.preventDefault();
      openProjectCaseStudy(activeShowcaseProjectId, projectShowcaseEl);
    }
  });
}

function renderProjects() {
  if (!projectsGridEl) return;
  projectsGridEl.innerHTML = '';

  PROJECTS.forEach((project, idx) => {
    const projectTitle = t(project.titleKey);
    const card = document.createElement('article');
    card.id = `project-${project.id}`;
    card.className = 'project-card';
    card.dataset.projectId = project.id;
    card.dataset.categories = project.categories.join(' ');
    card.style.setProperty('--card-accent-rgb', project.themeAccentRgb);

    card.addEventListener('pointerenter', () => {
      setSectionAmbient(projectsSectionEl, { hex: project.themeAccent, rgb: project.themeAccentRgb });
      playTick(idx);
    });
    card.addEventListener('focusin', () => {
      setSectionAmbient(projectsSectionEl, { hex: project.themeAccent, rgb: project.themeAccentRgb });
    });

    // 16:9 visual header (real clickable image lightbox OR unique abstract SVG)
    const visualWrap = document.createElement('div');
    visualWrap.className = 'project-visual';

    if (project.image) {
      const imgBtn = document.createElement('button');
      imgBtn.type = 'button';
      imgBtn.className = 'project-visual-btn';
      imgBtn.setAttribute('aria-label', formatTemplate(t('projects.previewAlt'), { project: projectTitle }));

      const img = document.createElement('img');
      img.src = project.image;
      img.alt = formatTemplate(t('projects.previewAlt'), { project: projectTitle });
      img.loading = 'lazy';
      img.className = 'project-visual-img';

      imgBtn.appendChild(img);
      imgBtn.addEventListener('click', () => openProjectCaseStudy(project.id, imgBtn));
      visualWrap.appendChild(imgBtn);
    } else {
      visualWrap.innerHTML = createProjectArtworkSvg(project.visualType);
    }

    const body = document.createElement('div');
    body.className = 'project-body';

    const cardTop = document.createElement('div');
    cardTop.className = 'card-top';

    const headingGroup = document.createElement('div');
    headingGroup.className = 'project-heading-group';

    if (project.categoryKey) {
      const eyebrow = document.createElement('span');
      eyebrow.className = 'project-category-eyebrow';
      eyebrow.dataset.i18n = project.categoryKey;
      eyebrow.textContent = t(project.categoryKey);
      headingGroup.appendChild(eyebrow);
    }

    const heading = document.createElement('h3');
    heading.dataset.i18n = project.titleKey;
    heading.textContent = projectTitle;
    headingGroup.appendChild(heading);

    const status = document.createElement('span');
    status.className = `project-status ${project.statusTone}`;
    status.dataset.i18n = project.statusKey;
    status.textContent = t(project.statusKey);

    cardTop.append(headingGroup, status);

    const desc = document.createElement('p');
    desc.className = 'project-desc';
    desc.dataset.i18n = project.descKey;
    desc.textContent = t(project.descKey);

    // Visually distinct stack vs architecture/attributes badges
    const badgesWrap = document.createElement('div');
    badgesWrap.className = 'project-badge-groups';

    const techRow = document.createElement('div');
    techRow.className = 'badges badges-tech';
    project.techStack.forEach((tech) => {
      const span = document.createElement('span');
      span.className = 'badge-tech';
      span.textContent = tech;
      techRow.appendChild(span);
    });

    const attrRow = document.createElement('div');
    attrRow.className = 'badges badges-attr';
    project.attributeKeys.forEach((attrKey) => {
      const span = document.createElement('span');
      span.className = 'badge-attr';
      span.dataset.i18n = attrKey;
      span.textContent = t(attrKey);
      attrRow.appendChild(span);
    });

    badgesWrap.append(techRow, attrRow);

    // Actions footer: case study + real links only + contextual "Consultar similar →"
    const footer = document.createElement('div');
    footer.className = 'project-actions';

    const linksWrap = document.createElement('div');
    linksWrap.className = 'project-links';

    const caseBtn = document.createElement('button');
    caseBtn.type = 'button';
    caseBtn.className = 'project-case-btn';
    caseBtn.dataset.i18n = 'projects.viewCaseBtn';
    caseBtn.textContent = t('projects.viewCaseBtn');
    caseBtn.addEventListener('click', () => openProjectCaseStudy(project.id, caseBtn));
    linksWrap.appendChild(caseBtn);

    if (project.repoUrl) {
      const repoA = document.createElement('a');
      repoA.href = project.repoUrl;
      repoA.target = '_blank';
      repoA.rel = 'noreferrer';
      repoA.className = 'project-ext-link';
      repoA.dataset.i18n = 'projects.githubLink';
      repoA.textContent = t('projects.githubLink');
      linksWrap.appendChild(repoA);
    }

    if (project.liveUrl) {
      const liveA = document.createElement('a');
      liveA.href = project.liveUrl;
      liveA.target = '_blank';
      liveA.rel = 'noreferrer';
      liveA.className = 'project-ext-link project-ext-live';
      liveA.dataset.i18n = 'projects.liveLink';
      liveA.textContent = t('projects.liveLink');
      linksWrap.appendChild(liveA);
    }

    const inquireBtn = document.createElement('button');
    inquireBtn.type = 'button';
    inquireBtn.className = 'project-inquire-btn';
    inquireBtn.dataset.i18n = 'projects.inquireBtn';
    inquireBtn.textContent = t('projects.inquireBtn');
    inquireBtn.addEventListener('click', () => inquireAboutProject(project.id));

    footer.append(linksWrap, inquireBtn);
    body.append(cardTop, desc, badgesWrap, footer);
    card.append(visualWrap, body);
    projectsGridEl.appendChild(card);
  });

  bindTiltListeners(projectsGridEl.querySelectorAll('.project-card'), 3.5);
  applyProjectFilter(activeProjectFilter);
}

// ── Project Filters ──────────────────────────────────────────────────────────
function applyProjectFilter(category) {
  activeProjectFilter = category || 'all';

  filterTabs.forEach((tab) => {
    const active = tab.dataset.filter === activeProjectFilter;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  const cards = projectsGridEl?.querySelectorAll('.project-card') || [];
  cards.forEach((card) => {
    if (activeProjectFilter === 'all') {
      card.classList.remove('is-filtered-out');
      return;
    }
    const categories = (card.dataset.categories || '').split(/\s+/);
    card.classList.toggle('is-filtered-out', !categories.includes(activeProjectFilter));
  });

  renderShowcase({ animate: false });
  syncSegmentedIndicator(projectFiltersEl);
}

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    playTick(0);
    applyProjectFilter(tab.dataset.filter || 'all');
  });
});

// ── Copy Email Actions ───────────────────────────────────────────────────────
async function handleCopyHeroEmail(event) {
  event?.preventDefault();
  const dict = getDict();
  await copyText(CONTACT_CONFIG.email);

  const btn = document.getElementById('copy-email-btn');
  const label = document.getElementById('copy-email-label');
  if (btn && label) {
    btn.classList.add('is-copied');
    label.textContent = dict.hero.emailCopied;
    if (emailCopyTimer) clearTimeout(emailCopyTimer);
    emailCopyTimer = setTimeout(() => {
      btn.classList.remove('is-copied');
      label.textContent = getDict().hero.emailBtn;
    }, 2400);
  }

  playChime();
  showToast({
    title: dict.toast.emailCopiedTitle,
    subtitle: dict.toast.emailCopiedSubtitle,
    type: 'success',
    duration: 2800,
  });
}

async function handleCopyDirectEmail() {
  const dict = getDict();
  await copyText(CONTACT_CONFIG.email);

  if (copyDirectEmailBtn) {
    copyDirectEmailBtn.classList.add('is-copied');
    copyDirectEmailBtn.textContent = dict.contact.copiedDirectEmail;
    if (directEmailCopyTimer) clearTimeout(directEmailCopyTimer);
    directEmailCopyTimer = setTimeout(() => {
      copyDirectEmailBtn.classList.remove('is-copied');
      copyDirectEmailBtn.textContent = getDict().contact.copyDirectEmail;
    }, 2400);
  }

  playChime();
  showToast({
    title: dict.toast.emailCopiedTitle,
    subtitle: dict.toast.emailCopiedSubtitle,
    type: 'success',
    duration: 2800,
  });
}

if (copyDirectEmailBtn) {
  copyDirectEmailBtn.addEventListener('click', handleCopyDirectEmail);
}

// ── Contact Info & Projects Repo Sync ────────────────────────────────────────
if (projectsGithubLink) {
  projectsGithubLink.href = CONTACT_CONFIG.githubRepos;
}
if (contactTimezoneEl) {
  contactTimezoneEl.textContent = CONTACT_CONFIG.timezone;
}
if (directEmailLink) {
  directEmailLink.href = `mailto:${CONTACT_CONFIG.email}`;
  directEmailLink.textContent = CONTACT_CONFIG.email;
}

// ── Avatar & About Story Modals ──────────────────────────────────────────────
if (avatarBtn) {
  avatarBtn.addEventListener('click', () => {
    const dict = getDict();
    openModal({
      id: 'avatar-lightbox',
      title: SITE_CONFIG.name,
      subtitle: dict.modal.role,
      meta: dict.modal.location,
      imageSrc: SITE_CONFIG.avatarSrc,
      imageAlt: SITE_CONFIG.name,
      closeAria: dict.modal.closeAria,
      zoomHint: dict.modal.zoomHint,
      controlsHint: dict.modal.controlsHint,
      links: [
        { label: 'GitHub ↗', href: CONTACT_CONFIG.github },
        { label: 'LinkedIn ↗', href: CONTACT_CONFIG.linkedin },
      ],
      trigger: avatarBtn,
    });
  });
}

function openAboutStoryModal(triggerEl = moreAboutBtn) {
  const dict = getDict();
  openModal({
    id: 'about-story-modal',
    variant: 'story',
    title: dict.hero.aboutModalTitle,
    subtitle: dict.modal.role,
    paragraphs: [dict.hero.letterP1, dict.hero.letterP2],
    meta: dict.modal.location,
    closeAria: dict.modal.closeAria,
    controlsHint: dict.modal.controlsHint,
    links: [
      { label: 'GitHub ↗', href: CONTACT_CONFIG.github },
      { label: 'LinkedIn ↗', href: CONTACT_CONFIG.linkedin },
    ],
    trigger: triggerEl,
  });
}

if (moreAboutBtn) {
  moreAboutBtn.addEventListener('click', () => openAboutStoryModal(moreAboutBtn));
}

// ── 3D Keyboard Initialization ───────────────────────────────────────────────
const keyboard3d = initKeyboard3D({
  stageEl: document.getElementById('keyboard-stage'),
  canvas: document.getElementById('webgl'),
  hudEl: document.getElementById('skill-hud'),
  hudBadgeEl: document.getElementById('hud-badge'),
  hudNameEl: document.getElementById('hud-name'),
  hudDescEl: document.getElementById('hud-desc'),
  hudHotkeyEl: document.getElementById('hud-hotkey'),
  soundToggleBtn: document.getElementById('sound-toggle'),
  soundIconOn: document.getElementById('sound-icon-on'),
  soundIconOff: document.getElementById('sound-icon-off'),
  soundLabel: document.getElementById('sound-label'),
  getDict,
  onHighlightSpecialty: highlightSpecialtyCard,
  onAccentChange: (accent) => {
    setSectionAmbient(skillsSectionEl, accent);
  },
  onAudioToggle: (muted) => {
    const dict = getDict();
    showToast({
      title: muted ? dict.toast.audioMutedTitle : dict.toast.audioEnabledTitle,
      type: 'info',
      duration: 2000,
    });
  },
});

// ── Language Switching ───────────────────────────────────────────────────────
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

  const copyHeroBtn = document.getElementById('copy-email-btn');
  const copyHeroLabel = document.getElementById('copy-email-label');
  if (copyHeroBtn?.classList.contains('is-copied') && copyHeroLabel) {
    copyHeroLabel.textContent = dict.hero.emailCopied;
  }

  if (copyDirectEmailBtn?.classList.contains('is-copied')) {
    copyDirectEmailBtn.textContent = dict.contact.copiedDirectEmail;
  }

  keyboard3d.syncLanguage();
  updateNavSoundUi();
  requestAnimationFrame(syncAllSegmentedControls);
}

function applyLanguage(lang, animateTransition = false) {
  const nextLang = lang === 'en' ? 'en' : 'es';
  if (!animateTransition || nextLang === currentLang) {
    applyLanguageContent(nextLang);
    return;
  }

  if (langTransitionTimer) clearTimeout(langTransitionTimer);
  document.body.classList.add('is-i18n-switching');

  langTransitionTimer = setTimeout(() => {
    applyLanguageContent(nextLang);
    requestAnimationFrame(() => {
      document.body.classList.remove('is-i18n-switching');
    });
    langTransitionTimer = null;
  }, 130);
}

langButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    applyLanguage(btn.dataset.lang, true);
  });
});

// ── Navbar Scroll State & Scroll-Spy ─────────────────────────────────────────
function updateNavbarScrollState() {
  if (!navbar) return;
  navbar.classList.toggle('is-scrolled', window.scrollY > 16);
}

window.addEventListener('scroll', updateNavbarScrollState, { passive: true });
updateNavbarScrollState();

const sectionIds = ['about', 'skills', 'experience', 'ventures', 'projects', 'contact'];
const visibleSections = new Map();

function syncActiveNavLink() {
  let activeId = 'about';
  let bestRatio = 0;

  for (const id of sectionIds) {
    const ratio = visibleSections.get(id) || 0;
    if (ratio > bestRatio) {
      bestRatio = ratio;
      activeId = id;
    }
  }

  if (bestRatio === 0) {
    const scrollPos = window.scrollY + 140;
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos) {
        activeId = id;
      }
    }
  }

  navLinks.forEach((link) => {
    const isActive = link.dataset.navSection === activeId;
    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  railLinks.forEach((link) => {
    const isActive = link.dataset.railSection === activeId;
    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

railLinks.forEach((link) => {
  link.addEventListener('click', () => playTick(2));
});

const scrollSpyObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      visibleSections.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
    }
    syncActiveNavLink();
  },
  {
    rootMargin: '-18% 0px -48% 0px',
    threshold: [0, 0.15, 0.35, 0.6],
  }
);

sectionIds.forEach((id) => {
  const el = document.getElementById(id);
  if (el) scrollSpyObserver.observe(el);
});

// ── Command Palette (⌘K / Ctrl+K) ────────────────────────────────────────────
initCommandPalette({
  getDict,
  getLang: () => currentLang,
  isAudioMuted: () => keyboard3d.isMuted(),
  getProjects: () => PROJECTS.map((p) => ({ id: p.id, title: t(p.titleKey) })),
  onNavigate: (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  onOpenAboutStory: () => {
    openAboutStoryModal(cmdPaletteBtn);
  },
  onSwitchLanguage: (lang) => {
    applyLanguage(lang, true);
    setTimeout(() => {
      const dict = getDict();
      showToast({
        title: dict.toast.langChangedTitle,
        subtitle: dict.toast.langChangedSubtitle,
        type: 'info',
        duration: 2200,
      });
    }, 160);
  },
  onToggleAudio: () => {
    keyboard3d.toggleMute();
  },
  onCopyEmail: () => {
    handleCopyHeroEmail();
  },
  onOpenExternal: (key) => {
    const url = key === 'linkedin' ? CONTACT_CONFIG.linkedin : CONTACT_CONFIG.github;
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  },
  onInquireProject: (projectId) => {
    inquireAboutProject(projectId);
  },
});

if (cmdPaletteBtn) {
  cmdPaletteBtn.addEventListener('click', () => togglePalette());
}

window.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    togglePalette();
  }
});

// ── Contact Form (Honest mailto: fallback or real POST when endpoint is set) ─
const contactFields = [
  contactForm.elements.fullName,
  contactForm.elements.email,
  contactForm.elements.message,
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

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const dict = getDict();
  const nameField = contactForm.elements.fullName;
  const emailField = contactForm.elements.email;
  const topicField = contactForm.elements.topic;
  const messageField = contactForm.elements.message;

  const senderName = nameField.value.trim();
  const senderEmail = emailField.value.trim();
  const selectedTopicValue = topicField ? topicField.value : '';
  const selectedTopicObj = CONTACT_TOPICS.find((item) => item.value === selectedTopicValue);
  const selectedTopicLabel = selectedTopicObj ? t(selectedTopicObj.labelKey) : '';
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
    formStatus.textContent = dict.contact.validationError;
    return;
  }

  contactFields.forEach((field) => {
    field.classList.remove('is-invalid', 'is-shaking');
    field.removeAttribute('aria-invalid');
  });
  formStatus.classList.remove('is-error');

  submitBtn.disabled = true;
  submitBtn.textContent = dict.contact.sendingBtn;

  if (CONTACT_CONFIG.formEndpoint) {
    try {
      const response = await fetch(CONTACT_CONFIG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: senderName,
          email: senderEmail,
          topic: selectedTopicLabel || null,
          message: senderMessage,
        }),
      });
      if (!response.ok) throw new Error('Form submission failed');

      submitBtn.textContent = dict.contact.sentBtn;
      formStatus.textContent = formatTemplate(dict.contact.statusSent, { name: senderName });
      contactForm.reset();
      playChime();
      showToast({
        title: dict.contact.toastSentTitle,
        subtitle: dict.contact.toastSentSubtitle,
        type: 'success',
        duration: 3600,
      });
    } catch {
      formStatus.classList.add('is-error');
      formStatus.textContent = dict.contact.statusError;
      submitBtn.disabled = false;
      submitBtn.textContent = dict.contact.submitBtn;
      return;
    }
  } else {
    const rawSubject = selectedTopicLabel
      ? formatTemplate(dict.contact.mailtoSubjectWithTopic, { topic: selectedTopicLabel, name: senderName })
      : formatTemplate(dict.contact.mailtoSubject, { name: senderName });
    const topicLine = selectedTopicLabel ? `${dict.contact.mailtoTopicPrefix}: ${selectedTopicLabel}\n` : '';
    const subject = encodeURIComponent(rawSubject);
    const body = encodeURIComponent(`${senderName} <${senderEmail}>\n${topicLine}\n${senderMessage}`);
    const mailtoUrl = `mailto:${CONTACT_CONFIG.email}?subject=${subject}&body=${body}`;
    contactForm.dataset.lastMailto = mailtoUrl;

    window.location.href = mailtoUrl;
    submitBtn.textContent = dict.contact.sentBtn;
    formStatus.textContent = formatTemplate(dict.contact.statusMailto, { name: senderName });
    playChime();
    showToast({
      title: dict.contact.toastMailtoTitle,
      subtitle: dict.contact.toastMailtoSubtitle,
      type: 'info',
      duration: 4200,
    });
  }

  if (submitResetTimer) clearTimeout(submitResetTimer);
  submitResetTimer = setTimeout(() => {
    submitBtn.textContent = getDict().contact.submitBtn;
    submitBtn.disabled = false;
  }, 3600);
});

// ── Cursor Spotlight (only hover:hover + pointer:fine and no reduced-motion) ─
const fineHoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function canUseSpotlight() {
  return fineHoverQuery.matches && !reducedMotionQuery.matches;
}

function bindSpotlightListeners(elements) {
  elements.forEach((el) => {
    el.addEventListener(
      'pointermove',
      (event) => {
        if (!canUseSpotlight()) return;
        const rect = el.getBoundingClientRect();
        const localX = `${event.clientX - rect.left}px`;
        const localY = `${event.clientY - rect.top}px`;
        el.style.setProperty('--mouse-x', localX);
        el.style.setProperty('--mouse-y', localY);
        el.style.setProperty('--glare-x', localX);
        el.style.setProperty('--glare-y', localY);
      },
      { passive: true }
    );
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--mouse-x');
      el.style.removeProperty('--mouse-y');
      el.style.removeProperty('--glare-x');
      el.style.removeProperty('--glare-y');
    });
  });
}

function bindTiltListeners(elements, maxDeg = 3.5) {
  elements.forEach((el) => {
    el.addEventListener(
      'pointermove',
      (event) => {
        if (!canUseSpotlight()) return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        const nx = px / rect.width - 0.5;
        const ny = py / rect.height - 0.5;
        const rotX = (-ny * maxDeg * 2).toFixed(2);
        const rotY = (nx * maxDeg * 2).toFixed(2);
        const sheenPos = `${Math.round((px / rect.width) * 100)}%`;

        el.style.setProperty('--mouse-x', `${px}px`);
        el.style.setProperty('--mouse-y', `${py}px`);
        el.style.setProperty('--glare-x', `${px}px`);
        el.style.setProperty('--glare-y', `${py}px`);
        el.style.setProperty('--tilt-x', `${rotX}deg`);
        el.style.setProperty('--tilt-y', `${rotY}deg`);
        el.style.setProperty('--sheen-pos', sheenPos);
      },
      { passive: true }
    );
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--mouse-x');
      el.style.removeProperty('--mouse-y');
      el.style.removeProperty('--glare-x');
      el.style.removeProperty('--glare-y');
      el.style.removeProperty('--tilt-x');
      el.style.removeProperty('--tilt-y');
      el.style.removeProperty('--sheen-pos');
    });
  });
}

// ── Projects Visibility Tracker (for optional Gamepad routing) ───────────────
if (projectsSectionEl) {
  const projectsVisObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === projectsSectionEl) {
          isProjectsInteractive = entry.isIntersecting && entry.intersectionRatio >= 0.28;
        }
      }
    },
    { threshold: [0.01, 0.28] }
  );
  projectsVisObserver.observe(projectsSectionEl);
}

// ── Optional Gamepad API (PlayStation / Xbox — zero idle CPU) ────────────────
initGamepad({
  onDirection: (dx, dy) => {
    if (isPaletteOpen()) {
      if (dy !== 0) movePaletteSelection(dy);
      return;
    }
    if (isModalOpen()) return;
    if (isProjectsInteractive && projectViewMode === 'showcase' && dx !== 0) {
      stepShowcase(dx);
      return;
    }
    if (keyboard3d.isInteractive()) {
      keyboard3d.navigateByDelta(dy, dx);
      return;
    }
    if (dy !== 0) {
      window.scrollBy({ top: dy * 280, behavior: reducedMotionQuery.matches ? 'auto' : 'smooth' });
    }
  },
  onConfirm: () => {
    if (isPaletteOpen()) {
      confirmPaletteSelection();
      return;
    }
    if (isModalOpen()) {
      triggerModalPrimaryAction();
      return;
    }
    if (isProjectsInteractive && projectViewMode === 'showcase') {
      openProjectCaseStudy(activeShowcaseProjectId, projectShowcaseEl);
      return;
    }
    if (keyboard3d.isInteractive()) {
      keyboard3d.pressCurrentKey();
    }
  },
  onCancel: () => {
    if (isPaletteOpen()) {
      closePalette();
      return;
    }
    if (isModalOpen()) {
      closeModal();
    }
  },
  onSecondary: () => {
    const nextLang = currentLang === 'es' ? 'en' : 'es';
    applyLanguage(nextLang, true);
    setTimeout(() => {
      const dict = getDict();
      showToast({
        title: dict.toast.langChangedTitle,
        subtitle: dict.toast.langChangedSubtitle,
        type: 'info',
        duration: 2200,
      });
    }, 160);
  },
  onTertiary: () => {
    handleGlobalAudioToggle();
  },
  onConnect: () => {
    const dict = getDict();
    playChime();
    showToast({
      title: dict.toast.gamepadConnectedTitle,
      subtitle: dict.toast.gamepadConnectedSubtitle,
      type: 'info',
      duration: 3800,
    });
  },
  onDisconnect: () => {
    const dict = getDict();
    playTick(0);
    showToast({
      title: dict.toast.gamepadDisconnectedTitle,
      subtitle: dict.toast.gamepadDisconnectedSubtitle,
      type: 'info',
      duration: 2600,
    });
  },
});

// ── Scroll Reveal Observer ───────────────────────────────────────────────────
const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.08 }
);

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ── Initial Hydrate & Resize Sync ────────────────────────────────────────────
renderHeroMetrics();
renderServices();
renderSocialLinks();
renderSpecialties();
renderTrajectory();
renderCertifications();
renderContactTopics();
renderVentures();
renderProjects();
setProjectViewMode(projectViewMode, { playSound: false });
applyLanguage(currentLang, false);
updateNavSoundUi();
syncActiveNavLink();

bindSpotlightListeners(document.querySelectorAll('.metric-card, .venture-card'));
bindTiltListeners(document.querySelectorAll('.cert-card'), 2.0);

window.addEventListener('resize', syncAllSegmentedControls, { passive: true });
if (document.fonts && typeof document.fonts.ready?.then === 'function') {
  document.fonts.ready.then(syncAllSegmentedControls);
}
