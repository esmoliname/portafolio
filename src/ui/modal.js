/**
 * src/ui/modal.js — Reusable ARIA lightbox, story & Case Study modal.
 * Features: role="dialog", aria-modal="true", Escape & backdrop close,
 * Tab focus trap, body scroll lock, focus restoration, global whoosh SFX,
 * optional PS5 geometric controls legend, and overlay state sync.
 */

import { playWhoosh } from './sound.js';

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
 * Close the currently open lightbox/case-study modal (if any).
 */
export function closeModal({ silent = false } = {}) {
  if (!activeModalState) return;
  const { overlay, keydownHandler, trigger, onClose, prevOverflow } = activeModalState;
  activeModalState = null;

  if (!silent) {
    playWhoosh('close');
  }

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
 * Trigger the modal's primary CTA action (used by Gamepad × / A confirmation).
 */
export function triggerModalPrimaryAction() {
  if (!activeModalState?.primaryActionFn) return false;
  const action = activeModalState.primaryActionFn;
  closeModal({ silent: true });
  action();
  return true;
}

/**
 * Open a reusable lightbox, editorial story, or project Case Study modal.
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
 *   controlsHint?: string,
 *   links?: Array<{label: string, href: string, tone?: string}>,
 *   caseStudy?: {
 *     category?: string,
 *     statusLabel?: string,
 *     statusTone?: string,
 *     artworkHtml?: string,
 *     objectiveLabel?: string,
 *     objectiveText?: string,
 *     stackLabel?: string,
 *     techStack?: string[],
 *     attributesLabel?: string,
 *     attributes?: string[],
 *     accentRgb?: string,
 *     primaryAction?: { label: string, onClick: () => void }
 *   }|null,
 *   trigger?: HTMLElement|null,
 *   onClose?: () => void
 * }} options
 */
export function openModal(options = {}) {
  if (typeof document === 'undefined') return;

  if (activeModalState) {
    closeModal({ silent: true });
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
    controlsHint = '',
    links = [],
    caseStudy = null,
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
  if (caseStudy?.accentRgb) {
    card.style.setProperty('--modal-accent-rgb', caseStudy.accentRgb);
  }

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'modal-close';
  closeBtn.setAttribute('aria-label', closeAria);
  closeBtn.textContent = '✕';
  card.appendChild(closeBtn);

  let isZoomed = false;
  if (imageSrc) {
    const frame = document.createElement('div');
    frame.className = caseStudy ? 'modal-case-visual' : 'modal-photo-frame';

    const img = document.createElement('img');
    img.src = imageSrc;
    img.alt = imageAlt || '';
    img.className = caseStudy ? 'modal-case-img' : 'modal-photo';
    if (zoomHint && !caseStudy) {
      img.title = zoomHint;
      img.addEventListener('click', (event) => {
        event.stopPropagation();
        isZoomed = !isZoomed;
        img.classList.toggle('is-zoomed', isZoomed);
      });
    }

    frame.appendChild(img);
    card.appendChild(frame);
  } else if (caseStudy?.artworkHtml) {
    const frame = document.createElement('div');
    frame.className = 'modal-case-visual';
    frame.innerHTML = caseStudy.artworkHtml;
    card.appendChild(frame);
  }

  const caption = document.createElement('div');
  caption.className = caseStudy ? 'modal-caption modal-case-body' : 'modal-caption';

  if (caseStudy) {
    const topRow = document.createElement('div');
    topRow.className = 'modal-case-top';

    const titleGroup = document.createElement('div');
    titleGroup.className = 'modal-case-titles';

    if (caseStudy.category) {
      const cat = document.createElement('span');
      cat.className = 'project-category-eyebrow';
      cat.textContent = caseStudy.category;
      titleGroup.appendChild(cat);
    }

    if (title) {
      const heading = document.createElement('h3');
      heading.id = `${id}-title`;
      heading.textContent = title;
      titleGroup.appendChild(heading);
    }

    topRow.appendChild(titleGroup);

    if (caseStudy.statusLabel) {
      const status = document.createElement('span');
      status.className = `project-status ${caseStudy.statusTone || 'status-indigo'}`;
      status.textContent = caseStudy.statusLabel;
      topRow.appendChild(status);
    }

    caption.appendChild(topRow);

    if (caseStudy.objectiveText) {
      const objBlock = document.createElement('div');
      objBlock.className = 'modal-case-section';
      if (caseStudy.objectiveLabel) {
        const lbl = document.createElement('span');
        lbl.className = 'modal-case-label';
        lbl.textContent = caseStudy.objectiveLabel;
        objBlock.appendChild(lbl);
      }
      const p = document.createElement('p');
      p.className = 'modal-case-text';
      p.textContent = caseStudy.objectiveText;
      objBlock.appendChild(p);
      caption.appendChild(objBlock);
    }

    const specsGrid = document.createElement('div');
    specsGrid.className = 'modal-case-specs';

    if (Array.isArray(caseStudy.techStack) && caseStudy.techStack.length > 0) {
      const stackCol = document.createElement('div');
      stackCol.className = 'modal-case-section';
      if (caseStudy.stackLabel) {
        const lbl = document.createElement('span');
        lbl.className = 'modal-case-label';
        lbl.textContent = caseStudy.stackLabel;
        stackCol.appendChild(lbl);
      }
      const row = document.createElement('div');
      row.className = 'badges badges-tech';
      for (const tech of caseStudy.techStack) {
        const span = document.createElement('span');
        span.className = 'badge-tech';
        span.textContent = tech;
        row.appendChild(span);
      }
      stackCol.appendChild(row);
      specsGrid.appendChild(stackCol);
    }

    if (Array.isArray(caseStudy.attributes) && caseStudy.attributes.length > 0) {
      const attrCol = document.createElement('div');
      attrCol.className = 'modal-case-section';
      if (caseStudy.attributesLabel) {
        const lbl = document.createElement('span');
        lbl.className = 'modal-case-label';
        lbl.textContent = caseStudy.attributesLabel;
        attrCol.appendChild(lbl);
      }
      const row = document.createElement('div');
      row.className = 'badges badges-attr';
      for (const attr of caseStudy.attributes) {
        const span = document.createElement('span');
        span.className = 'badge-attr';
        span.textContent = attr;
        row.appendChild(span);
      }
      attrCol.appendChild(row);
      specsGrid.appendChild(attrCol);
    }

    if (specsGrid.childNodes.length > 0) {
      caption.appendChild(specsGrid);
    }

    const actionsBar = document.createElement('div');
    actionsBar.className = 'modal-case-actions';

    const linksWrap = document.createElement('div');
    linksWrap.className = 'project-links';
    for (const item of links) {
      if (!item?.href) continue;
      const anchor = document.createElement('a');
      anchor.href = item.href;
      anchor.target = '_blank';
      anchor.rel = 'noreferrer';
      anchor.className = `project-ext-link${item.tone === 'live' ? ' project-ext-live' : ''}`;
      anchor.textContent = item.label;
      linksWrap.appendChild(anchor);
    }
    actionsBar.appendChild(linksWrap);

    if (caseStudy.primaryAction?.label && typeof caseStudy.primaryAction.onClick === 'function') {
      const cta = document.createElement('button');
      cta.type = 'button';
      cta.className = 'cta-btn cta-btn-primary modal-case-cta';
      cta.textContent = caseStudy.primaryAction.label;
      cta.addEventListener('click', () => {
        const fn = caseStudy.primaryAction.onClick;
        closeModal({ silent: true });
        fn();
      });
      actionsBar.appendChild(cta);
    }

    caption.appendChild(actionsBar);
  } else {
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
  }

  if (controlsHint) {
    const hint = document.createElement('div');
    hint.className = 'modal-controls-hint';
    hint.textContent = controlsHint;
    caption.appendChild(hint);
  }

  card.appendChild(caption);
  overlay.appendChild(card);

  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  setOverlayOpen(true);
  document.body.appendChild(overlay);
  playWhoosh('open');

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

  closeBtn.addEventListener('click', () => closeModal());
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeModal();
  });
  document.addEventListener('keydown', keydownHandler);

  activeModalState = {
    overlay,
    keydownHandler,
    trigger,
    onClose,
    prevOverflow,
    primaryActionFn: caseStudy?.primaryAction?.onClick || null,
  };

  requestAnimationFrame(() => {
    overlay.classList.add('is-open');
    closeBtn.focus();
  });
}

export function isModalOpen() {
  return activeModalState !== null;
}
