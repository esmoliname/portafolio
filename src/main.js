import './style.css';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  SITE_CONFIG,
  CONTACT_CONFIG,
  SPECIALTIES,
  EXPERIENCE,
  EDUCATION,
  CERTIFICATIONS,
  IMPACT,
  PROJECTS,
  SITE_WIDE_CONSTANTS
} from './data/portfolio.js';
import { TRANSLATIONS, getStoredLanguage, resolveKey, saveLanguage, validateI18nParity } from './i18n.js';
import { playMechanicalClick, shouldIgnoreShortcut, highlightKeyCard, reducedMotion } from './keyboard3d.js';
import { openModal, closeModal } from './ui/modal.js';
import { showToast } from './ui/toast.js';
import { ACTIONS, openPalette, closePalette, executeAction } from './ui/command-palette.js';

// ── Configuración global a partir de SITE_CONFIG y CONTACT_CONFIG ────────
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
const avatarBtn = document.getElementById('avatar-btn');
const avatarModal = document.getElementById('avatar-modal');
const modalClose = document.getElementById('modal-close');
const modalPhoto = avatarModal ? avatarModal.querySelector('.modal-photo') : null;

// Idioma actual
let currentLang = getStoredLanguage();
let isMuted = false;
let reducedMotionState = reducedMotion; // valor reactivo desde keyboard3d.js
let emailCopyTimer = null;
let messageCopyTimer = null;
let submitResetTimer = null;
let langTransitionTimer = null;
let paletteOpen = false;

// ── Diccionario activo ────────────────────────────────────────────────
function getDict() {
  return TRANSLATIONS[currentLang] || TRANSLATIONS.es;
}

// ── AudioContext singleton (usado por playMechanicalClick desde keyboard3d.js) ────
let audioCtx = null;

// ── Atajos globales: guardia contra overlays ──────────────────────────
// Usa la implementación importada desde keyboard3d.js
  // 1. Elementos de formulario / edición
  if (
    event.target.tagName === 'INPUT' ||
    event.target.tagName === 'TEXTAREA' ||
    event.target.tagName === 'SELECT' ||
    (event.target.isContentEditable === true)
  ) {
    shouldIgnoreShortcut.called = true;
    shouldIgnoreShortcut.result = true;
    return true;
  }
  // 2. Combinaciones con modifier keys
  if (event.ctrlKey || event.metaKey || event.altKey) {
    shouldIgnoreShortcut.called = true;
    shouldIgnoreShortcut.result = true;
    return true;
  }
  // 3. Modal o paleta abierta (dataset.overlayOpen)
  if (document.body?.dataset?.overlayOpen === 'true') {
    shouldIgnoreShortcut.called = true;
    shouldIgnoreShortcut.result = true;
    return true;
  }
  // Pre-compute hotkey map from PROJECTS + SPECIALTIES
const hotkeyMap = new Map();
PROJECTS.forEach((proj, i) => {
  // Usar la primera letra del título como atajo rápido para ir a #contacto
  const firstLetter = proj.title.trim()[0].toLowerCase();
  if (firstLetter) hotkeyMap.set(firstLetter, { proj, index: i });
});
SPECIALTIES.forEach((spec, i) => hotkeyMap.set(spec.key.toLowerCase(), { spec, index: i }));

// ── Copiar texto al portapapeles ───────────────────────────────────────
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

// ── Mostrar toast ───────────────────────────────────────────────────────
// Usa la función showToast importada desde ui/toast.js
// ── Actualizar UI de sonido ─────────────────────────────────────────────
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

// ── Aplicar contenido de idioma ─────────────────────────────────────────
function applyLanguageContent(lang) {
  currentLang = lang === 'en' ? 'en' : 'es';
  saveLanguage(currentLang);

  const dict = getDict();
  document.documentElement.lang = currentLang;
  document.title = dict.metaTitle;

  // Aplicar i18n a elementos data-i18n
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

  // Botones de idioma
  langButtons.forEach((btn) => {
    const active = btn.dataset.lang === currentLang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  // Actualizar labels de botones de acción
  if (copyEmailBtn.classList.contains('is-copied')) {
    copyEmailLabel.textContent = dict.hero.emailCopied;
  }

  if (copyMessageBtn.classList.contains('is-copied')) {
    copyMessageBtn.textContent = dict.contact.copiedBtn;
  }

  if (submitBtn.disabled) {
    submitBtn.textContent = dict.contact.sentBtn;
  }

  // Sincronizar texturas del HUD con los labels i18n actualizados
  syncKeyTextures();
  updateSoundUi();
}

// Aplicar idioma sin transición al cargar
function applyLanguage(lang) {
  const nextLang = lang === 'en' ? 'en' : 'es';
  applyLanguageContent(nextLang);
}

// ── Manejador de atajos de teclado ────────────────────────────────────
function handleHotkey(event) {
  if (shouldIgnoreShortcut(event)) return;

  const key = event.key.toLowerCase();

  // ⌘K / Ctrl+K → abrir/cerrar paleta rápida
  if ((event.metaKey || event.ctrlKey) && key === 'k') {
    event.preventDefault();
    if (paletteOpen) {
      closePalette();
      paletteOpen = false;
    } else {
      openPalette();
      paletteOpen = true;
    }
    return;
  }

  // Atajos de proyecto (letra inicial → scroll a #contacto con prefill)
  if (hotkeyMap.has(key)) {
    event.preventDefault();
    const entry = hotkeyMap.get(key);
    const proj = entry.proj || entry.spec;
    // Mostrar toast de prefill + scroll suave
    showToast({
      title: `Consultando ${proj.title}`,
      subtitle: 'Se enfoca al formulario de contacto',
      type: 'info',
      duration: 3000
    });
    // Desplazamiento suave a sección de contacto
    const contactSection = document.querySelector('#contacto');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    // Prellenar el textarea con un mensaje contextual
    const textarea = contactForm?.querySelector('textarea[name="message"]');
    if (textarea) {
      textarea.value = `Hola Esteban, tengo interés en "${proj.title}". Me gustaría recibir más información y agendar una conversación.`;
      textarea.focus();
    }
    return;
  }

  // Audio ON/OFF
  if (key === 'm') {
    event.preventDefault();
    isMuted = !isMuted;
    updateSoundUi();
    if (!isMuted) {
      playMechanicalClick(2);
    }
    return;
  }
}

// ── Render Three.js keyboard scene ────────────────────────────────────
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
const hotkeyMap$1 = new Map();

PROJECTS.forEach((proj, index) => {
  const col = index % 5;
  const row = Math.floor(index / 5);
  const x = (col - 2) * spacing;
  const z = (row - 1.5) * spacing;

  const sideMat = new THREE.MeshStandardMaterial({
    color: PROJECTS[index].themeAccent || PROJECTS[index].category !== undefined ? PROJECTS[index].category !== 'security' ? '#8b5cf6' : '#eab308' : '#a5b4fc',
    roughness: 0.25,
    metalness: 0.15
  });
  const initialLabel = getDict().skills.keyLabels?.[PROJECTS[index].techStack?.[0] || ''] || PROJECTS[index].techStack?.[0] || '0';
  const topMat = new THREE.MeshStandardMaterial({
    map: createKeyTexture(PROJECTS[index], maxAnisotropy, initialLabel),
    roughness: 0.28,
    metalness: 0.1
  });

  const mesh = new THREE.Mesh(keyGeometry, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
  mesh.position.set(x, baseKeyY, z);
  keyboardGroup.add(mesh);

  const entry = { skill: PROJECTS[index], mesh, topMat, sideMat, baseY: baseKeyY, renderedLabel: initialLabel, proj };
  keys.push(entry);
  keyMeshMap.set(mesh, entry);
  hotkeyMap$1.set(PROJECTS[index].techStack?.[0] || '', entry);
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
let pawSide = 0;
let pawTapTimer = 0;
let stageFitScale = 1;
let isStageVisible = false;

// Actualizar HUD
function updateHud(entry) {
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

// ── Inyectar CONTACT_CONFIG en el DOM para el footer ────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const footerCopyright = document.querySelector('p[data-i18n="footer.copyright"]');
  if (footerCopyright && CONTACT_CONFIG) {
    footerCopyright.innerHTML = footerCopyright.innerHTML
      .replace('${CONTACT_CONFIG.timezone}', CONTACT_CONFIG.timezone || '')
      .replace('${CONTACT_CONFIG.wappNumber}', CONTACT_CONFIG.wappNumber || '');
  }
});

// Sincronizar texturas del HUD cuando cambian los labels i18n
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

// ── Animación del teclado ───────────────────────────────────────────────
const clock = new THREE.Clock();
const keyMeshes = keys.map((k) => k.mesh);

function animate() {
  if (!isStageVisible || document.hidden) return;

  if (reducedMotionState) {
    // Attenuate continuous animations when user prefers reduced motion
    keyboardGroup.rotation.x = 0.24;
    keyboardGroup.rotation.y = -0.26;
    keyboardGroup.rotation.z = -0.05;
    keyboardGroup.scale.setScalar(stageFitScale);
    renderer.render(scene, camera);
    return;
  }

  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (clickTimer > 0) {
    clickTimer = Math.max(0, clickTimer - delta);
    if (clickTimer === 0) clickedEntry = null;
  }

  if (stickyTimer > 0 && !hoveredEntry && Object.keys(hotkeyMap$1).length === 0) {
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

  // Highlight corresponding specialty card when key is hovered
  if (hoveredEntry) {
    const cardIdx = skillToSpecialtyIndex(hoveredEntry.skill.code);
    if (cardIdx > 0) {
      const cards = document.querySelectorAll('.specialty-card');
      cards.forEach((c, i) => {
        c.classList.toggle('is-active', i + 1 === cardIdx);
      });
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

const stageObserver = new ResizeObserver((entries) => {
  for (const entry of entries) {
    if (entry.target !== stageEl) continue;
    resizeStage(entry.target.clientWidth, entry.target.clientHeight);
  }
});
stageObserver.observe(stageEl);

function resizeStage(width = stageEl.clientWidth, height = stageEl.clientHeight) {
  const aspect = Math.max(1, width / height);
  camera.aspect = aspect;
  camera.position.set(0, 5.8, 9.8);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);

  const dist = camera.position.distanceTo(new THREE.Vector3(0, 0, 0));
  const visibleHeight = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
  const visibleWidth = visibleHeight * aspect;
  stageFitScale = Math.min(1, (visibleWidth * 0.84) / 7.1, (visibleHeight * 0.84) / 4.9);
}

// Event listeners del canvas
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

// Teclado físico
window.addEventListener('keydown', (event) => {
  if (shouldIgnoreShortcut(event)) return;

  const key = event.key.toLowerCase();
  if (!hotkeyMap$1.has(key)) return;

  if (!pressedHotkeys.has(key)) {
    pawSide = 1 - pawSide;
    pawTapTimer = 0.16;
    playMechanicalClick(keys.indexOf(hotkeyMap$1.get(key)));
  }
  const entry = hotkeyMap$1.get(key);
  pressedHotkeys.add(key);
  stickyEntry = entry;
  stickyTimer = 3.5;
  updateHud(entry);
});

window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (!pressedHotkeys.has(key)) return;
  pressedHotkeys.delete(key);
  updateHud(hoveredEntry || (stickyTimer > 0 ? stickyEntry : null));
});

// ── Language switching ──────────────────────────────────────────────────
langButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    applyLanguage(btn.dataset.lang, true);
  });
});

// ── Project filters ────────────────────────────────────────────────────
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

// Aplicar filtros iniciales
applyProjectFilter('all');

// ── Avatar modal ────────────────────────────────────────────────────────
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

// ── Observar visibilidad del stage ───────────────────────────────────────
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

// ── Formulario de contacto ───────────────────────────────────────────────
// Usa la función playMechanicalClick importada desde keyboard3d.js
// if (isMuted) return; .. lógica en el módulo importado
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

// ── Manejo de envío de formulario ───────────────────────────────────────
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
    invalidFields.forEach((field) => {
      field.classList.add('is-invalid');
      field.setAttribute('aria-invalid', 'true');
      field.classList.remove('is-shaking');
      void field.offsetWidth;
      field.classList.add('is-shaking');
    });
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
  const mailtoUrl = `mailto:${CONTACT_CONFIG.email ? CONTACT_CONFIG.email : 'esteban.molina.meza@example.com'}?subject=${subject}&body=${body}`;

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

// ── Atajos globales (⌘K / Ctrl+K) ──────────────────────────────────────
function registerGlobalShortcutListener() {
  if (typeof window === 'undefined') return;
  function handler(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (paletteOpen) {
        closePalette();
        paletteOpen = false;
      } else {
        openPalette();
        paletteOpen = true;
      }
    }
  }
  window.addEventListener('keydown', handler);
}

registerGlobalShortcutListener();

// ── Inicializar idioma actual ───────────────────────────────────────────
applyLanguage(currentLang);

// ── Toast global (reexportado desde ui/toast.js) ───────────────────────
// Ya está disponible showToast globalmente por la importación al final

renderer.render(scene, camera);