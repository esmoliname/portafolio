/**
 * src/ui/modal.js — Lightbox / modal ARIA reutilizable.
 *
 * Uso básico:
 *   import { openModal, closeModal } from './ui/modal.js';
 *   openModal({
 *     id: 'my-modal',
 *     trigger: document.querySelector('#abrir'),
 *     content: '<img src="..." alt=""/>',
 *     onClose: () => {}
 *   });
 *
 * Características:
 *   - role="dialog", aria-modal="true"
 *   - Cierre con Escape y click en backdrop
 *   - Retorno de foco al disparador
 *   - Bloqueo temporal de scroll del body
 *   - Solo uno abierto a la vez (singleton suave)
 */
export function openModal(opts = {}) {
  const {
    id = 'modal',
    trigger = null,
    content = '',
    onClose = () => {},
  } = opts;

  // Si ya existe un modal abierto, cierra el anterior
  const existing = document.querySelector('.js-modal-overlay');
  if (existing) {
    closeModal(existing);
  }

  // Crear overlay
  const overlay = document.createElement('div');
  overlay.className = 'js-modal-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', `${id}`);
  overlay.innerHTML = `
    <div class="js-modal-content" role="document">
      ${content}
      <button class="js-modal-close" aria-label="Cerrar" role="button"></button>
    </div>
  `;

  // Botón de cerrar
  const closeBtn = overlay.querySelector('.js-modal-close');
  closeBtn.addEventListener('click', () => closeModal(overlay));

  // Cierre con Escape
  function keydownHandler(event) {
    if (event.key === 'Escape') {
      closeModal(overlay);
      document.removeEventListener('keydown', keydownHandler);
    }
  }
  document.addEventListener('keydown', keydownHandler);

  // Click en backdrop (fuera del contenido) para cerrar
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeModal(overlay);
    }
  });

  document.body.appendChild(overlay);

  // Bloqueo de scroll mientras el modal está abierto
  const originalStyle = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  // Retorno de foco al disparador al cerrar
  function closeModal(overlayEl) {
    document.body.removeEventListener('keydown', keydownHandler);
    document.body.style.overflow = originalStyle;
    document.body.removeChild(overlayEl);
    // Retornar foco al trigger si existe
    if (trigger && typeof trigger.focus === 'function') {
      setTimeout(() => trigger.focus(), 100);
    }
    onClose();
  }
}

// ── Cierre rápido si se llama directamente con datos HTML ────────────
export function closeModal(overlayEl) {
  if (!overlayEl) return;
  const overlay = typeof overlayEl === 'string'
    ? document.querySelector(overlayEl)
    : overlayEl;
  if (!overlay) return;
  closeModal(overlay); // llama a la función internal
}