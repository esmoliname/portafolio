/**
 * src/ui/ps5-backdrop.js — Lightweight PS5 / XMB translucent wave ribbons & subtle stardust.
 * Fixed Canvas 2D layer (z-index: 0, pointer-events: none), DPR capped at 1.5,
 * ultra-subtle scroll/pointer parallax, dynamic ambient accent tinting,
 * visibility pause, and strict prefers-reduced-motion compliance.
 */

const RIBBON_CONFIGS = [
  { yRatio: 0.28, amp: 34, freq: 0.0022, speed: 0.22, phase: 0.4, color: [56, 189, 248], alpha: 0.075, height: 110 },
  { yRatio: 0.52, amp: 44, freq: 0.0017, speed: 0.17, phase: 2.1, color: [99, 102, 241], alpha: 0.08, height: 140 },
  { yRatio: 0.74, amp: 28, freq: 0.0025, speed: 0.14, phase: 4.3, color: [139, 92, 246], alpha: 0.068, height: 105 },
];

function parseRgbTuple(value) {
  if (Array.isArray(value) && value.length === 3) {
    return value.map((n) => Math.max(0, Math.min(255, Number(n) || 0)));
  }
  if (typeof value === 'string') {
    const parts = value
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    if (parts.length === 3) return parts;
  }
  return [99, 102, 241];
}

/**
 * Initialize the fixed XMB/PS5 ambient canvas backdrop.
 * @returns {{ setAmbientAccent: (rgb: string|number[]) => void, destroy: () => void }}
 */
export function initPs5Backdrop() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { setAmbientAccent: () => {}, destroy: () => {} };
  }

  let canvas = document.getElementById('ps5-backdrop');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'ps5-backdrop';
    canvas.className = 'ps5-backdrop';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    return { setAmbientAccent: () => {}, destroy: () => {} };
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  let prefersReducedMotion = reducedMotionQuery.matches;

  let width = 1;
  let height = 1;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;

  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let scrollTarget = 0;
  let scrollCurrent = 0;

  const currentAccent = [99, 102, 241];
  const targetAccent = [99, 102, 241];

  // Deterministic lightweight stardust motes
  const MOTE_COUNT = 28;
  const motes = Array.from({ length: MOTE_COUNT }, (_, idx) => {
    const seed = (idx + 1) * 9301 + 49297;
    const r1 = ((seed * 13) % 1000) / 1000;
    const r2 = ((seed * 29) % 1000) / 1000;
    const r3 = ((seed * 47) % 1000) / 1000;
    return {
      x: r1,
      y: r2,
      radius: 1 + r3 * 1.4,
      speedY: 0.004 + r3 * 0.006,
      driftX: (r1 - 0.5) * 0.003,
      phase: r2 * Math.PI * 2,
      baseAlpha: 0.09 + r3 * 0.16,
      useAccent: idx % 3 === 0,
    };
  });

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (prefersReducedMotion) {
      drawFrame(0, false);
    }
  }

  function drawRibbon(cfg, time, parallaxX, parallaxY, accentMix) {
    const baseY = height * cfg.yRatio + parallaxY * (0.45 + cfg.yRatio * 0.35);
    const segments = Math.max(14, Math.min(28, Math.ceil(width / 64)));
    const stepX = width / segments;

    const r = Math.round(cfg.color[0] * (1 - accentMix) + currentAccent[0] * accentMix);
    const g = Math.round(cfg.color[1] * (1 - accentMix) + currentAccent[1] * accentMix);
    const b = Math.round(cfg.color[2] * (1 - accentMix) + currentAccent[2] * accentMix);

    const points = [];
    for (let i = 0; i <= segments; i += 1) {
      const x = i * stepX;
      const waveA = Math.sin(x * cfg.freq + time * cfg.speed + cfg.phase + parallaxX * 0.004) * cfg.amp;
      const waveB = Math.cos(x * cfg.freq * 0.55 - time * cfg.speed * 0.65 + cfg.phase * 1.3) * (cfg.amp * 0.42);
      points.push({ x, y: baseY + waveA + waveB });
    }

    // Translucent ribbon body
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1];
      const curr = points[i];
      const midX = (prev.x + curr.x) * 0.5;
      const midY = (prev.y + curr.y) * 0.5;
      ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.lineTo(width, last.y + cfg.height);
    ctx.lineTo(0, points[0].y + cfg.height);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, baseY - cfg.amp, 0, baseY + cfg.height + cfg.amp);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${cfg.alpha})`);
    grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${cfg.alpha * 0.32})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.fill();

    // Crisp hairline specular crest
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1];
      const curr = points[i];
      ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
    }
    ctx.lineTo(last.x, last.y);
    ctx.strokeStyle = `rgba(${Math.min(255, r + 55)}, ${Math.min(255, g + 55)}, ${Math.min(255, b + 55)}, ${cfg.alpha * 1.45})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawFrame(time, animateMotes) {
    ctx.clearRect(0, 0, width, height);

    const pX = prefersReducedMotion ? 0 : pointerX * 26;
    const pY = prefersReducedMotion ? 0 : pointerY * 18 - scrollCurrent * 28;

    // Soft dynamic atmospheric wash linked to active accent
    const washGrad = ctx.createRadialGradient(
      width * 0.5 + pX * 0.6,
      height * 0.38 + pY * 0.4,
      20,
      width * 0.5,
      height * 0.44,
      Math.max(width, height) * 0.68
    );
    washGrad.addColorStop(
      0,
      `rgba(${Math.round(currentAccent[0])}, ${Math.round(currentAccent[1])}, ${Math.round(currentAccent[2])}, 0.065)`
    );
    washGrad.addColorStop(1, 'rgba(5, 5, 7, 0)');
    ctx.fillStyle = washGrad;
    ctx.fillRect(0, 0, width, height);

    // 3 XMB ribbons (middle ribbon subtly absorbs the active accent hue)
    drawRibbon(RIBBON_CONFIGS[0], time, pX, pY, 0.22);
    drawRibbon(RIBBON_CONFIGS[1], time, -pX * 0.7, pY * 0.85, 0.55);
    drawRibbon(RIBBON_CONFIGS[2], time, pX * 0.5, pY * 0.65, 0.3);

    // Subtle stardust motes (omitted/static when reduced motion is preferred)
    if (animateMotes) {
      for (const m of motes) {
        const px = ((m.x * width + pX * 0.35 + width) % width);
        const py = ((m.y * height + pY * 0.25 + height) % height);
        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.9 + m.phase);
        const alpha = m.baseAlpha * twinkle;

        const r = m.useAccent ? Math.round(currentAccent[0] * 0.65 + 90) : 210;
        const g = m.useAccent ? Math.round(currentAccent[1] * 0.65 + 90) : 226;
        const b = m.useAccent ? Math.round(currentAccent[2] * 0.65 + 90) : 252;

        ctx.fillStyle = `rgba(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, m.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function step(ts) {
    if (prefersReducedMotion || document.visibilityState === 'hidden') {
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(step);
    const delta = lastTs ? Math.min((ts - lastTs) / 1000, 0.06) : 0.016;
    lastTs = ts;
    elapsed += delta;

    pointerX += (pointerTargetX - pointerX) * 0.04;
    pointerY += (pointerTargetY - pointerY) * 0.04;
    scrollCurrent += (scrollTarget - scrollCurrent) * 0.05;

    for (let i = 0; i < 3; i += 1) {
      currentAccent[i] += (targetAccent[i] - currentAccent[i]) * 0.035;
    }

    for (const m of motes) {
      m.y -= m.speedY * delta;
      m.x += m.driftX * delta;
      if (m.y < -0.02) m.y = 1.02;
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
    }

    drawFrame(elapsed, true);
  }

  function start() {
    if (prefersReducedMotion) {
      drawFrame(0, false);
      return;
    }
    if (rafId !== null || document.visibilityState === 'hidden') return;
    lastTs = 0;
    rafId = requestAnimationFrame(step);
  }

  function stop() {
    if (rafId === null) return;
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  const handlePointerMove = (event) => {
    if (prefersReducedMotion || !finePointerQuery.matches) return;
    pointerTargetX = (event.clientX / Math.max(1, width) - 0.5) * 2;
    pointerTargetY = (event.clientY / Math.max(1, height) - 0.5) * 2;
  };

  const handleScroll = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollTarget = window.scrollY / maxScroll;
  };

  const handleVisibility = () => {
    if (document.visibilityState === 'hidden') {
      stop();
    } else {
      start();
    }
  };

  const handleReducedMotion = (event) => {
    prefersReducedMotion = event.matches;
    if (prefersReducedMotion) {
      stop();
      drawFrame(0, false);
    } else {
      start();
    }
  };

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);
  reducedMotionQuery.addEventListener('change', handleReducedMotion);

  const destroy = () => {
    stop();
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('scroll', handleScroll);
    document.removeEventListener('visibilitychange', handleVisibility);
    reducedMotionQuery.removeEventListener('change', handleReducedMotion);
  };
  window.addEventListener('pagehide', destroy);

  resize();
  handleScroll();
  start();

  return {
    setAmbientAccent(rgb) {
      const next = parseRgbTuple(rgb);
      targetAccent[0] = next[0];
      targetAccent[1] = next[1];
      targetAccent[2] = next[2];
      if (prefersReducedMotion) {
        currentAccent[0] = next[0];
        currentAccent[1] = next[1];
        currentAccent[2] = next[2];
        drawFrame(0, false);
      }
    },
    destroy,
  };
}
