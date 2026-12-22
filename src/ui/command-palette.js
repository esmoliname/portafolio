/**
 * src/ui/command-palette.js — Paleta rápida ligera (⌘K / Ctrl+K).
 *
 * Funcionalidades:
 *   - Apertura con ⌘K (Mac) / Ctrl+K (Windows/Linux).
 *   - Navegación con flechas ↑/↓ y selección con Enter.
 *   - Cierre con Escape o haciendo clic fuera.
 *   - Íconos/shortcuts para cada acción.
 *
 * Acciones disponibles (ordenadas por prioridad):
 *   1. Saltar a sección (ej. "Proyectos", "Contacto").
 *   2. Cambiar idioma (ES / EN).
 *   3. Activar / Silenciar audio 3D.
 *   4. Copiar correo al portapapeles.
 *   5. Abrir GitHub en nueva pestaña.
 *   6. Abrir LinkedIn en nueva pestaña.
 *   7. Consultar sobre un proyecto (prellena #contacto).
 *
 * El listenr se registra automáticamente al importarse.
 */
const ACTIONS = [
  { key: 'a', label: 'Salir a Proyectos', section: 'projects', scroll: true },
  { key: 'c', label: 'Ir a Contacto', section: 'contact', scroll: true },
  { key: 'e', label: 'Cambiar a Español', lang: 'es', action: 'lang:es' },
  { key: 'n', label: 'Cambiar a English', lang: 'en', action: 'lang:en' },
  { key: 'm', label: 'Alternar audio 3D', action: 'audio:toggle' },
  { key: 'y', label: 'Copiar correo', action: 'copy:email' },
  { key: 'g', label: 'GitHub', action: 'goto:github' },
  { key: 'l', label: 'LinkedIn', action: 'goto:linkedin' },
  { key: 'p', label: 'Proyecto consultado → #contacto', section: 'contact', prefill: true, action: 'consultar:p' },
];

const PALLETTE_TEMPLATE = `
  <div class="js-command-palette" role="dialog" aria-modal="true" aria-label="Paleta rápida">
    <header class="js-palette-header">
      <h2 class="js-palette-title">Comando rápido</h2>
      <button class="js-palette-close" aria-label="Cerrar paleta" role="button">✕</button>
    </header>
    <ul class="js-palette-list" role="listbox"></ul>
  </div>
`;

/** Construye las opciones HTML a partir de ACTIONS. */
function buildOptionsHTML() {
  return ACTIONS
    .map((action, i) => {
      const shortcut = `⌘${action.key.toUpperCase()}`;
      const title = action.label;
      const desc = action.action ? `(${action.action})` : '';
      return `<li role="option" data-action="${action.action}" class="js-palette-option" aria-selected="false">
                <span class="js-palette-shortcut">${shortcut}</span>
                <span class="js-palette-desc">${title} ${desc}</span>
              </li>`;
    })
    .join('');
}

/** Abre la paleta y la inserta en el DOM. */
function openPalette() {
  const existing = document.querySelector('.js-command-palette');
  if (existing) { closePalette(); return; }

  const html = PALLETTE_TEMPLATE.replace(
    '<ul class="js-palette-list" role="listbox"></ul>',
    `<ul class="js-palette-list" role="listbox">${buildOptionsHTML()}</ul>`
  );
  const palette = document.createElement('div');
  palette.className = 'js-command-palette';
  palette.innerHTML = html;
  palette.setAttribute('role', 'dialog');
  palette.setAttribute('aria-modal', 'true');
  palette.setAttribute('aria-label', 'Paleta rápida');

  // Close button
  const closeBtn = palette.querySelector('.js-palette-close');
  closeBtn.addEventListener('click', closePalette);
  // Close on Escape
  function onEsc(event) {
    if (event.key === 'Escape') closePalette();
  }
  document.addEventListener('keydown', onEsc);
  // Click fuera para cerrar
  palette.addEventListener('click', (e) => {
    if (e.target === palette) closePalette();
  });

  document.body.appendChild(palette);

  // Posicionamiento: centrado horizontal, arriba del cursor o fijo
  palette.style.left = '50%';
  palette.style.transform = 'translateX(-50%)';
  palette.style.top = '20px';

  // Navegación con teclado
  const list = palette.querySelector('.js-palette-list');
  const options = palette.querySelectorAll('.js-palette-option');
  let focusIndex = 0;

  function focusOption(i) {
    focusIndex = (i + options.length) % options.length;
    options.forEach((opt, idx) => {
      opt.setAttribute('aria-selected', idx === focusIndex);
    });
    if (options[focusIndex]) {
      options[focusIndex].focus();
    }
  }

  // Flechas arriba/abajo
  function handleKeyDown(event) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusOption(focusIndex + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusOption(focusIndex - 1);
        break;
      case 'Enter':
        event.preventDefault();
        const selected = options[focusIndex];
        if (selected) {
          const action = selected.dataset.action;
          closePalette();
          executeAction(action);
        }
        break;
      case 'Escape':
        closePalette();
        break;
      default:
        // Filtrar por la tecla letra para saltar opciones rápido
        const key = event.key.toLowerCase();
        const next = Array.from(options).find(
          (opt, idx) => idx > focusIndex && opt.textContent.toLowerCase().startsWith(key)
        );
        if (next) {
          const idx = Array.from(options).indexOf(next);
          focusOption(idx);
        }
        break;
    }
  }
  document.addEventListener('keydown', handleKeyDown);

  // Focus inicial en la lista
  if (list.firstChild) list.firstChild.focus();
}

/** Cierra la paleta y limpia event listeners. */
function closePalette() {
  const palette = document.querySelector('.js-command-palette');
  if (palette) {
    document.body.removeChild(palette);
  }
  document.removeEventListener('keydown', onEsc);
  // No removemos el listener global de keydown aquí porque podría
  // entrar en conflicto con el registrado más abajo; el consumo
  // decidirá si subscribirse o no.
}

/** Ejecuta una acción devuelta por el dataset. */
function executeAction(action) {
  switch (action) {
    case 'lang:es': {
      const ev = new CustomEvent('setLanguage', { detail: { lang: 'es' } });
      document.dispatchEvent(ev);
      break;
    }
    case 'lang:en': {
      const ev = new CustomEvent('setLanguage', { detail: { lang: 'en' } });
      document.dispatchEvent(ev);
      break;
    }
    case 'audio:toggle': {
      // Dispatch custom event para que main.js o keyboard3d.js lo manejen
      const ev = new CustomEvent('toggleAudio');
      document.dispatchEvent(ev);
      break;
    }
    case 'copy:email': {
      // Prellena el textarea de contacto y muestra toast
      const textarea = document.querySelector('textarea[name="message"]');
      if (textarea) {
        textarea.value =
          'Hola Esteban, tengo interés en conocer más sobre el proyecto que mencionas en el portafolio. Me gustaría recibir información adicional y agendar una conversación.';
        textarea.focus();
        showToast({ title: 'Mensaje prellenado', subtitle: 'Listo para editar y enviar', type: 'success', duration: 4000 });
      }
      break;
    }
    case 'goto:github': {
      window.open('https://github.com/esmoliname', '_blank');
      break;
    }
    case 'goto:linkedin': {
      window.open('https://linkedin.com/in/esmoliname', '_blank');
      break;
    }
    case 'consultar:p': {
      // Desplazamiento suave a #contacto y prefill
      const contactSection = document.querySelector('#contacto');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
      const textarea = document.querySelector('textarea[name="message"]');
      if (textarea) {
        textarea.value =
          'Hola Esteban, tengo interés en el proyecto ' + (window.location.pathname.includes('p6') ? 'Fragans Jão' : 'consultar') + '. Me gustaría recibir más información.';
        textarea.focus();
        showToast({ title: 'Consultando proyecto', subtitle: 'Desplazamiento a contacto', type: 'info', duration: 3000 });
      }
      break;
    }
    default:
      // Si la tecla coincide con una sección, hacer scroll
      const section = ACTIONS.find(a => a.key === action);
      if (section && section.scroll) {
        const el = document.querySelector(`#${section.section}`);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
      break;
  }
}

/** Registra el listener global de keydown (⌘K / Ctrl+K). */
function registerGlobalListener() {
  if (typeof window === 'undefined') return;
  function handler(event) {
    // ⌘K / Ctrl+K para abrir/cerrar paleta
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      const palette = document.querySelector('.js-command-palette');
      if (palette) {
        closePalette();
      } else {
        openPalette();
      }
    }
  }
  window.addEventListener('keydown', handler);
}

export { ACTIONS, openPalette, closePalette, executeAction };

// Auto-al registrar el módulo
if (typeof window !== 'undefined') {
  registerGlobalListener();
}