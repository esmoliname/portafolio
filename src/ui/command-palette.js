/**
 * src/ui/command-palette.js — Apple Spotlight-style Command Palette (⌘K / Ctrl+K).
 * Frosted glass overlay, live search filtering, keyboard navigation,
 * ES/EN localization, and full sync with document.body.dataset.overlayOpen.
 */

import { playWhoosh, playTick } from './sound.js';

let controller = null;
let activeState = null;

function setOverlayState(isOpen) {
  if (typeof document === 'undefined' || !document.body) return;
  if (isOpen) {
    document.body.dataset.overlayOpen = 'true';
  } else {
    delete document.body.dataset.overlayOpen;
  }
}

/**
 * Configure the command palette callbacks from main.js.
 * @param {{
 *   getDict: () => Record<string, any>,
 *   getLang: () => 'es'|'en',
 *   isAudioMuted: () => boolean,
 *   getProjects: () => Array<{id: string, title: string}>,
 *   onNavigate: (sectionId: string) => void,
 *   onOpenAboutStory?: () => void,
 *   onSwitchLanguage: (lang: 'es'|'en') => void,
 *   onToggleAudio: () => void,
 *   onCopyEmail: () => void,
 *   onOpenExternal: (key: 'github'|'linkedin') => void,
 *   onInquireProject: (projectId: string) => void
 * }} config
 */
export function initCommandPalette(config) {
  controller = config;
}

function buildCommands() {
  if (!controller) return [];
  const dict = controller.getDict();
  const lang = controller.getLang();
  const muted = controller.isAudioMuted();
  const p = dict.palette;
  const projects = controller.getProjects();

  const sections = [
    { id: 'nav-about', group: p.groupSections, label: p.gotoAbout, shortcut: '1', keywords: 'about hero sobre mi', run: () => controller.onNavigate('about') },
    { id: 'nav-skills', group: p.groupSections, label: p.gotoSkills, shortcut: '2', keywords: 'skills 3d keyboard teclado habilidades', run: () => controller.onNavigate('skills') },
    { id: 'nav-experience', group: p.groupSections, label: p.gotoExperience, shortcut: '3', keywords: 'experience education utn certs trayectoria', run: () => controller.onNavigate('experience') },
    { id: 'nav-ventures', group: p.groupSections, label: p.gotoVentures, shortcut: '4', keywords: 'impact workshops ventures impacto talleres', run: () => controller.onNavigate('ventures') },
    { id: 'nav-projects', group: p.groupSections, label: p.gotoProjects, shortcut: '5', keywords: 'projects sistemas proyectos', run: () => controller.onNavigate('projects') },
    { id: 'nav-contact', group: p.groupSections, label: p.gotoContact, shortcut: '6', keywords: 'contact email form contacto', run: () => controller.onNavigate('contact') },
  ];

  const actions = [
    {
      id: 'act-about-story',
      group: p.groupActions,
      label: p.openAboutStory,
      shortcut: 'BIO',
      keywords: 'about bio story letter mas sobre mi historia perfil',
      run: () => controller.onOpenAboutStory?.(),
    },
    {
      id: 'act-lang',
      group: p.groupActions,
      label: lang === 'es' ? p.switchToEn : p.switchToEs,
      shortcut: lang === 'es' ? 'EN' : 'ES',
      keywords: 'language idioma english espanol es en',
      run: () => controller.onSwitchLanguage(lang === 'es' ? 'en' : 'es'),
    },
    {
      id: 'act-audio',
      group: p.groupActions,
      label: muted ? p.toggleAudioOn : p.toggleAudioOff,
      shortcut: muted ? 'ON' : 'OFF',
      keywords: 'audio sound sfx mute sonido teclado 3d',
      run: () => controller.onToggleAudio(),
    },
    {
      id: 'act-email',
      group: p.groupActions,
      label: p.copyEmail,
      shortcut: 'COPY',
      keywords: 'copy email correo mail esteban',
      run: () => controller.onCopyEmail(),
    },
    {
      id: 'act-github',
      group: p.groupActions,
      label: p.openGithub,
      shortcut: '↗',
      keywords: 'github repos code codigo',
      run: () => controller.onOpenExternal('github'),
    },
    {
      id: 'act-linkedin',
      group: p.groupActions,
      label: p.openLinkedin,
      shortcut: '↗',
      keywords: 'linkedin profile perfil',
      run: () => controller.onOpenExternal('linkedin'),
    },
  ];

  const projectActions = projects.map((proj) => ({
    id: `inquire-${proj.id}`,
    group: p.groupProjects,
    label: `${p.inquirePrefix} ${proj.title}`,
    shortcut: '→',
    keywords: `${proj.title} inquire consultar project proyecto`,
    run: () => controller.onInquireProject(proj.id),
  }));

  return [...sections, ...actions, ...projectActions];
}

export function isPaletteOpen() {
  return activeState !== null;
}

export function closePalette({ silent = false } = {}) {
  if (!activeState) return;
  const { backdrop, keydownHandler, prevFocus, prevOverflow } = activeState;
  activeState = null;

  if (!silent) {
    playWhoosh('close');
  }

  document.removeEventListener('keydown', keydownHandler, true);
  backdrop.classList.remove('is-open');
  document.body.style.overflow = prevOverflow;
  setOverlayState(false);

  setTimeout(() => {
    if (backdrop.parentNode) {
      backdrop.parentNode.removeChild(backdrop);
    }
  }, 180);

  if (prevFocus && typeof prevFocus.focus === 'function') {
    requestAnimationFrame(() => prevFocus.focus());
  }
}

export function movePaletteSelection(delta) {
  if (!activeState || typeof activeState.moveSelection !== 'function') return;
  activeState.moveSelection(delta);
}

export function confirmPaletteSelection() {
  if (!activeState || typeof activeState.confirmSelection !== 'function') return;
  activeState.confirmSelection();
}

export function openPalette() {
  if (typeof document === 'undefined' || !controller) return;
  if (activeState) {
    closePalette();
    return;
  }

  const dict = controller.getDict();
  const p = dict.palette;
  const allCommands = buildCommands();
  let filtered = allCommands;
  let selectedIndex = 0;

  const prevFocus = document.activeElement;
  const prevOverflow = document.body.style.overflow;

  const backdrop = document.createElement('div');
  backdrop.className = 'cmd-palette-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', p.ariaLabel);

  const dialog = document.createElement('div');
  dialog.className = 'cmd-palette-dialog';

  const header = document.createElement('div');
  header.className = 'cmd-palette-search';

  const searchIcon = document.createElement('span');
  searchIcon.className = 'cmd-palette-icon';
  searchIcon.setAttribute('aria-hidden', 'true');
  searchIcon.textContent = '⌘';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'cmd-palette-input';
  input.placeholder = p.placeholder;
  input.setAttribute('aria-label', p.placeholder);
  input.autocomplete = 'off';
  input.spellcheck = false;

  const escKbd = document.createElement('kbd');
  escKbd.className = 'cmd-palette-kbd';
  escKbd.textContent = 'ESC';

  header.append(searchIcon, input, escKbd);

  const list = document.createElement('div');
  list.className = 'cmd-palette-list';
  list.setAttribute('role', 'listbox');

  const footer = document.createElement('div');
  footer.className = 'cmd-palette-footer';

  const navHint = document.createElement('span');
  navHint.textContent = p.navHint;

  const escHint = document.createElement('span');
  escHint.textContent = p.escHint;

  footer.append(navHint, escHint);
  dialog.append(header, list, footer);
  backdrop.appendChild(dialog);

  const runSelected = (index) => {
    const cmd = filtered[index];
    if (!cmd) return;
    closePalette();
    cmd.run();
  };

  const renderList = () => {
    list.innerHTML = '';
    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'cmd-palette-empty';
      empty.textContent = p.empty;
      list.appendChild(empty);
      return;
    }

    let lastGroup = '';
    filtered.forEach((cmd, idx) => {
      if (cmd.group !== lastGroup) {
        lastGroup = cmd.group;
        const groupLabel = document.createElement('div');
        groupLabel.className = 'cmd-palette-group';
        groupLabel.textContent = cmd.group;
        list.appendChild(groupLabel);
      }

      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'cmd-palette-item';
      if (idx === selectedIndex) {
        item.classList.add('is-selected');
      }
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(idx === selectedIndex));

      const labelSpan = document.createElement('span');
      labelSpan.className = 'cmd-palette-item-label';
      labelSpan.textContent = cmd.label;

      const badge = document.createElement('kbd');
      badge.className = 'cmd-palette-item-kbd';
      badge.textContent = cmd.shortcut;

      item.append(labelSpan, badge);
      item.addEventListener('mouseenter', () => {
        selectedIndex = idx;
        updateSelectionHighlight();
      });
      item.addEventListener('click', () => runSelected(idx));
      list.appendChild(item);
    });
  };

  const updateSelectionHighlight = () => {
    const buttons = list.querySelectorAll('.cmd-palette-item');
    buttons.forEach((btn, idx) => {
      const active = idx === selectedIndex;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-selected', String(active));
      if (active) {
        btn.scrollIntoView({ block: 'nearest' });
      }
    });
  };

  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    filtered = query
      ? allCommands.filter((cmd) => {
          const haystack = `${cmd.label} ${cmd.group} ${cmd.keywords}`.toLowerCase();
          return haystack.includes(query);
        })
      : allCommands;
    selectedIndex = 0;
    renderList();
  });

  const moveSelection = (delta) => {
    if (filtered.length === 0) return;
    selectedIndex = (selectedIndex + delta + filtered.length) % filtered.length;
    updateSelectionHighlight();
    playTick(selectedIndex);
  };

  const confirmSelection = () => {
    runSelected(selectedIndex);
  };

  const keydownHandler = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closePalette();
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      event.stopPropagation();
      closePalette();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveSelection(1);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveSelection(-1);
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      confirmSelection();
    }
  };

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closePalette();
  });

  document.body.style.overflow = 'hidden';
  setOverlayState(true);
  document.body.appendChild(backdrop);
  document.addEventListener('keydown', keydownHandler, true);
  playWhoosh('open');

  activeState = { backdrop, keydownHandler, prevFocus, prevOverflow, moveSelection, confirmSelection };
  renderList();

  requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    input.focus();
  });
}

export function togglePalette() {
  if (isPaletteOpen()) {
    closePalette();
  } else {
    openPalette();
  }
}
