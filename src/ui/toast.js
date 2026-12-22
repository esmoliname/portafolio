/**
 * src/ui/toast.js — Dynamic Island style notification pill.
 * Positioned below the floating navbar, accessible via aria-live="polite".
 */

const CONTAINER_SELECTOR = '.dynamic-toast-host';
let activeTimer = null;

function ensureToastHost() {
  if (typeof document === 'undefined') return null;
  let host = document.querySelector(CONTAINER_SELECTOR);
  if (!host) {
    host = document.createElement('div');
    host.className = 'dynamic-toast-host';
    host.setAttribute('role', 'status');
    host.setAttribute('aria-live', 'polite');
    host.setAttribute('aria-atomic', 'true');
    document.body.appendChild(host);
  }
  return host;
}

/**
 * Show a transient top-center pill notification.
 * @param {{title: string, subtitle?: string, type?: 'info'|'success'|'warning'|'error', duration?: number}} options
 */
export function showToast({ title, subtitle = '', type = 'info', duration = 3200 } = {}) {
  const host = ensureToastHost();
  if (!host || !title) return;

  if (activeTimer) {
    clearTimeout(activeTimer);
    activeTimer = null;
  }

  host.innerHTML = '';

  const pill = document.createElement('div');
  pill.className = `dynamic-toast is-${type}`;

  const dot = document.createElement('span');
  dot.className = 'dynamic-toast-dot';
  dot.setAttribute('aria-hidden', 'true');

  const body = document.createElement('div');
  body.className = 'dynamic-toast-body';

  const titleEl = document.createElement('strong');
  titleEl.className = 'dynamic-toast-title';
  titleEl.textContent = title;
  body.appendChild(titleEl);

  if (subtitle) {
    const subEl = document.createElement('span');
    subEl.className = 'dynamic-toast-sub';
    subEl.textContent = subtitle;
    body.appendChild(subEl);
  }

  pill.append(dot, body);
  host.appendChild(pill);

  requestAnimationFrame(() => {
    pill.classList.add('is-visible');
  });

  const dismiss = () => {
    if (activeTimer) {
      clearTimeout(activeTimer);
      activeTimer = null;
    }
    pill.classList.remove('is-visible');
    setTimeout(() => {
      if (pill.parentNode === host) {
        host.removeChild(pill);
      }
    }, 220);
  };

  pill.addEventListener('click', dismiss);
  activeTimer = setTimeout(dismiss, duration);
}
