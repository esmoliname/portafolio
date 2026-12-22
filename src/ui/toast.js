/**
 * src/ui/toast.js — Notificación minimalista tipo pill / Dynamic Island.
 * Aria-live="polite" para lectores de pantalla.
 * Auto-desispués de 5 segundos; opcional `duration`.
 *
 * Uso:
 *   import { showToast } from './ui/toast.js';
 *   showToast({ title: 'Copiado', subtitle: 'Correo en portapapeles', duration: 3000 });
 *   showToast({ title: 'Audio activado', type: 'success' }); // dura 2s automático
 */
let toastTimer = null;
const toastContainerSelector = '.js-toast-container';

function createToastContainer() {
  if (document.querySelector(toastContainerSelector)) return;
  const container = document.createElement('div');
  container.className = 'js-toast-container';
  container.setAttribute('role', 'status');
  container.setAttribute('aria-live', 'polite');
  container.style.cssText = `
    position: fixed;
    top: 24px;
    right: 24px;
    z-index: 9999;
    display: flex;
    flex-direction: column;
    gap: 8px;
    pointer-events: none;
  `;
  document.body.appendChild(container);
  return container;
}

function showToast({ title, subtitle, type = 'info', duration = 5000 }) {
  const container = createToastContainer();
  const toast = document.createElement('div');
  toast.style.cssText = `
    background: rgba(0,0,0,0.75);
    color: #fff;
    padding: 10px 14px;
    border-radius: 9999px;
    font-size: 13px;
    line-height: 1.4;
    min-width: 200px;
    max-width: 320px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.35);
    backdrop-filter: blur(4px);
    animation: toastIn 0.25s ease-out;
  `;

  // Ícono/tipo visual rápido
  const icons = {
    info: 'ℹ️',
    success: '✅',
    warning: '⚠️',
    error: '❌',
  };
  const icon = icons[type] || icons.info;

  toast.innerHTML = `<strong>${icon}</strong> ${title}${subtitle ? `<br><small>${subtitle}</small>` : ''}`;
  container.appendChild(toast);

  // Auto-close
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    try { toast.remove(); } catch (_) {}
  }, duration);

  // Retirar también si el usuario hace click fuera (opcional)
  toast.addEventListener('click', () => {
    clearTimeout(toastTimer);
    try { toast.remove(); } catch (_) {}
  });
}

export { showToast };

// Inicializar container al importarse (idempotente)
if (typeof window !== 'undefined') {
  createToastContainer();
}