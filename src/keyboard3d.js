/**
 * src/keyboard3d.js — Escena Three.js del teclado mecánico,
 * AudioContext único, prefers-reduced-motion, touch-action: pan-y,
 * y guard de atajos para overlays (modal, command-palette).
 *
 * Regla: ignora INPUT/TEXTAREA/SELECT/isContentEditable y combinaciones
 * ctrlKey/metaKey/altKey. También ignora cuando existe un modal o la
 * paleta ⌘K abierta (lee document.body.dataset.overlayOpen).
 */

// ── Módulo autoinicializable ──────────────────────────────────────────
let keyboardScene = null; // Objeto Three.js { scene, camera, renderer, keyboardMesh }
let clickAudioContext = null; // Singleton AudioContext
let mechanicalClickOscillator = null;
let isMuted = false;
let reducedMotion = false;

// ── Detecta prefers-reduced-motion al cargar ──────────────────────────
if (typeof window !== 'undefined') {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Listener para cambios dinámicos (el usuario cambia configuración S.O.)
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener(
    'change',
    (e) => (reducedMotion = e.matches)
  );
}

// ── AudioContext singleton seguro ────────────────────────────────────
function ensureAudioContext() {
  if (typeof window === 'undefined') return;
  if (clickAudioContext) return clickAudioContext;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    // En iOS/ Safari es necesario / posible llamar resume() tras interacción
    if (ctx.state === 'suspended') ctx.resume();
    clickAudioContext = ctx;
    // En pagehide cierra el contexto para liberar recursos
    window.addEventListener('pagehide', () => {
      try { ctx.suspend(); } catch (_) {}
    });
    return ctx;
  } catch (e) {
    console.warn('[keyboard3d] AudioContext no disponible:', e);
    return null;
  }
}

// playMechanicalClick — un *click* sintético tipo 'mechanical'
// Oscila una pulso corto de ruido blanco modulado, sin bloques de duración fija.
function playMechanicalClick() {
  if (reducedMotion) return; // Si el usuario pidió reducir movimiento, silencio
  const ctx = ensureAudioContext();
  if (!ctx) return;

  try {
    // Si ya hay un oscilador corriendo, deténlo primero (evita acumulación)
    if (mechanicalClickOscillator) {
      mechanicalClickOscillator.stop();
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    mechanicalClickOscillator = osc;

    // Auto-detén después de 150 ms
    setTimeout(() => {
      try { osc.stop(); } catch (_) {}
      mechanicalClickOscillator = null;
    }, 150);
  } catch (e) {
    console.warn('[keyboard3d] playMechanicalClick error:', e);
  }
}

// ── Highlight card 01–08 — Resalta la tarjeta correspondiente ────────
// Recibe el número de tecla (1–8) y aplica un sutil glow/borde via CSS variable.
// El llamado código debe tener un elemento CSS :root --key-focus-opacity.
function highlightKeyCard(keyNum) {
  if (reducedMotion) return;
  const v = 0.15; // intensidad del focus (15%)
  const varName = '--key-focus-opacity';
  const root = document.documentElement;
  // Usa el token existente en src/style.css si está definido;
  // si no, establece un valor por defecto breve.
  root.style.setProperty(varName, `${v}`);
  // Quitar el foco después de 300 ms (match de transición CSS)
  setTimeout(() => {
    try { root.style.removeProperty(varName); } catch (_) {}
  }, 300);
}

// ── Guard de atajos de teclado ───────────────────────────────────────
// Devuelve true si el atajo DEBE ignorarse.
function shouldIgnoreShortcut(event) {
  // 1. Elementos de formulario / edición
  if (
    event.target.tagName === 'INPUT' ||
    event.target.tagName === 'TEXTAREA' ||
    event.target.tagName === 'SELECT' ||
    (event.target.isContentEditable === true)
  ) {
    return true;
  }

  // 2. Combinaciones con modifier keys (ctrl / meta / alt)
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return true;
  }

  // 3. Modal abierto o paleta ⌘K activa
  // Se espera que el consumidor establezca: document.body.dataset.overlayOpen = 'true'
  if (document.body?.dataset?.overlayOpen === 'true') {
    return true;
  }

  return false;
}

// ── Event listener global de atajos (keydown) ────────────────────────
function registerGlobalShortcutListener(onKeyDown) {
  if (typeof window === 'undefined') return;
  function handler(event) {
    if (shouldIgnoreShortcut(event)) return;
    onKeyDown(event);
  }
  window.addEventListener('keydown', handler, true);
}

// ── Exposición pública (ES module) ────────────────────────────────────
export {
  reducedMotion,
  playMechanicalClick,
  highlightKeyCard,
  shouldIgnoreShortcut,
  registerGlobalShortcutListener,
  ensureAudioContext,
};

// Auto‑inicialización básica al importarse (solo si hay Three.js disponible)
if (typeof window !== 'undefined') {
  // Placeholder: la inicialización real de Three.js se delega en main.js
  // después de haber creado el canvas y la textura. Este módulo solo
  // provee las utilidades de audio, atajos y reduced‑motion.
}