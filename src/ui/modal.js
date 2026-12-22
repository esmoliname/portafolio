/**
 * src/ui/modal.js — Reusable ARIA lightbox modal.
 * Features: role="dialog", aria-modal="true", Escape & backdrop close,
 * Tab focus trap, body scroll lock, focus restoration, and overlay state sync.
 */

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let activeModalState = null;

function setOverlayOpen(isOpen) {
  if (typeof document === 'undefined' || !document.body) return;
  if (isOpen) {
    document.body.dataset.overlayOpen = 'true';
  } else {
    delete document.body.dataset.overlayOpen;
  }
}

/**
 * Close the currently open lightbox modal (if any).
 */
export function closeModal() {
  if (!activeModalState) return;
  const { overlay, keydownHandler, trigger, onClose, prevOverflow } = activeModalState;
  activeModalState = null;

  document.removeEventListener('keydown', keydownHandler);
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = prevOverflow;
  setOverlayOpen(false);

  setTimeout(() => {
    if (overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
  }, 220);

  if (trigger && typeof trigger.focus === 'function') {
    requestAnimationFrame(() => trigger.focus());
  }

  if (typeof onClose === 'function') {
    onClose();
  }
}

/**
 * Open a reusable lightbox or editorial story modal.
 * @param {{
 *   id?: string,
 *   variant?: string,
 *   title?: string,
 *   subtitle?: string,
 *   paragraphs?: string[],
 *   meta?: string,
 *   imageSrc?: string,
 *   imageAlt?: string,
 *   closeAria?: string,
 *   zoomHint?: string,
 *   links?: Array<{label: string, href: string}>,
 *   trigger?: HTMLElement|null,
 *   onClose?: () => void
 * }} options
 */
export function openModal(options = {}) {
  if (typeof document === 'undefined') return;

  if (activeModalState) {
    closeModal();
  }

  const {
    id = 'lightbox-modal',
    variant = '',
    title = '',
    subtitle = '',
    paragraphs = [],
    meta = '',
    imageSrc = '',
    imageAlt = title,
    closeAria = 'Close',
    zoomHint = '',
    links = [],
    trigger = document.activeElement,
    onClose = null,
  } = options;

  const overlay = document.createElement('div');
  overlay.id = id;
  overlay.className = `avatar-modal ui-lightbox${variant ? ` ui-lightbox-${variant}` : ''}`;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', `${id}-title`);
  overlay.setAttribute('aria-hidden', 'false');

  const card = document.createElement('div');
  card.className = `avatar-modal-card ui-lightbox-card${variant ? ` ui-lightbox-card-${variant}` : ''}`;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'modal-close';
  closeBtn.setAttribute('aria-label', closeAria);
  closeBtn.textContent = '✕';
  card.appendChild(closeBtn);

  let isZoomed = false;
  if (imageSrc) {
    const frame = document.createElement('div');
    frame.className = 'modal-photo-frame';

    const img = document.createElement('img');
    img.src = imageSrc;
    img.alt = imageAlt || '';
    img.className = 'modal-photo';
    if (zoomHint) {
      img.title = zoomHint;
    }
    img.addEventListener('click', (event) => {
      event.stopPropagation();
      isZoomed = !isZoomed;
      img.classList.toggle('is-zoomed', isZoomed);
    });

    frame.appendChild(img);
    card.appendChild(frame);
  }

  const caption = document.createElement('div');
  caption.className = 'modal-caption';

  if (title) {
    const heading = document.createElement('h3');
    heading.id = `${id}-title`;
    heading.textContent = title;
    caption.appendChild(heading);
  }

  if (subtitle) {
    const role = document.createElement('p');
    role.className = 'modal-role';
    role.textContent = subtitle;
    caption.appendChild(role);
  }

  if (Array.isArray(paragraphs) && paragraphs.length > 0) {
    const body = document.createElement('div');
    body.className = 'modal-story-body';
    for (const text of paragraphs) {
      if (!text) continue;
      const p = document.createElement('p');
      p.textContent = text;
      body.appendChild(p);
    }
    caption.appendChild(body);
  }

  if (meta) {
    const exif = document.createElement('p');
    exif.className = 'modal-exif';
    exif.textContent = meta;
    caption.appendChild(exif);
  }

  if (Array.isArray(links) && links.length > 0) {
    const pills = document.createElement('div');
    pills.className = 'modal-pills';
    for (const item of links) {
      if (!item?.href) continue;
      const anchor = document.createElement('a');
      anchor.href = item.href;
      anchor.target = '_blank';
      anchor.rel = 'noreferrer';
      anchor.className = 'modal-pill';
      anchor.textContent = item.label;
      pills.appendChild(anchor);
    }
    caption.appendChild(pills);
  }

  card.appendChild(caption);
  overlay.appendChild(card);

  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  setOverlayOpen(true);
  document.body.appendChild(overlay);

  const getFocusables = () =>
    Array.from(overlay.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => el.offsetParent !== null);

  const keydownHandler = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }

    if (event.key === 'Tab') {
      const focusables = getFocusables();
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey) {
        if (document.activeElement === first || !overlay.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !overlay.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeModal();
  });
  document.addEventListener('keydown', keydownHandler);

  activeModalState = { overlay, keydownHandler, trigger, onClose, prevOverflow };

  requestAnimationFrame(() => {
    overlay.classList.add('is-open');
    closeBtn.focus();
  });
}

export function isModalOpen() {
  return activeModalState !== null;
}
