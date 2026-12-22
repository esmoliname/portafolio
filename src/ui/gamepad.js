/**
 * src/ui/gamepad.js — Optional lightweight native Gamepad API controller (PlayStation / Xbox).
 * Zero idle CPU: only schedules requestAnimationFrame while a gamepad is connected
 * and the tab is visible. Supports D-pad / Left Stick navigation, ×/A confirm,
 * ○/B cancel/close, △/Y language toggle, and □/X audio toggle.
 */

const AXIS_DEADZONE = 0.56;
const DIRECTION_REPEAT_MS = 185;

/**
 * Initialize optional native Gamepad navigation.
 * @param {{
 *   onDirection?: (dx: number, dy: number) => void,
 *   onConfirm?: () => void,
 *   onCancel?: () => void,
 *   onSecondary?: () => void,
 *   onTertiary?: () => void,
 *   onConnect?: (pad: Gamepad) => void,
 *   onDisconnect?: (pad: Gamepad) => void
 * }} callbacks
 * @returns {{ isConnected: () => boolean, destroy: () => void }}
 */
export function initGamepad(callbacks = {}) {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !('getGamepads' in navigator)) {
    return { isConnected: () => false, destroy: () => {} };
  }

  const connectedIndices = new Set();
  const prevButtons = new Map();
  let rafId = null;
  let lastDirTime = 0;
  let lastDirKey = '';

  function startLoop() {
    if (rafId !== null || connectedIndices.size === 0 || document.visibilityState === 'hidden') return;
    rafId = requestAnimationFrame(poll);
  }

  function stopLoop() {
    if (rafId === null) return;
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  function isButtonJustPressed(pad, idx) {
    const pressed = Boolean(pad.buttons?.[idx]?.pressed);
    const key = `${pad.index}:${idx}`;
    const wasPressed = prevButtons.get(key) || false;
    prevButtons.set(key, pressed);
    return pressed && !wasPressed;
  }

  function poll(ts) {
    if (connectedIndices.size === 0 || document.visibilityState === 'hidden') {
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(poll);
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    if (!pads) return;

    for (const index of connectedIndices) {
      const pad = pads[index];
      if (!pad || !pad.connected) continue;

      // Primary action buttons (Standard Gamepad mapping: DualSense / Xbox)
      if (isButtonJustPressed(pad, 0)) {
        callbacks.onConfirm?.();
      }
      if (isButtonJustPressed(pad, 1)) {
        callbacks.onCancel?.();
      }
      if (isButtonJustPressed(pad, 3)) {
        callbacks.onSecondary?.();
      }
      if (isButtonJustPressed(pad, 2)) {
        callbacks.onTertiary?.();
      }

      // Directional input (D-pad + Left Stick)
      const up = Boolean(pad.buttons?.[12]?.pressed) || (pad.axes?.[1] ?? 0) < -AXIS_DEADZONE;
      const down = Boolean(pad.buttons?.[13]?.pressed) || (pad.axes?.[1] ?? 0) > AXIS_DEADZONE;
      const left = Boolean(pad.buttons?.[14]?.pressed) || (pad.axes?.[0] ?? 0) < -AXIS_DEADZONE;
      const right = Boolean(pad.buttons?.[15]?.pressed) || (pad.axes?.[0] ?? 0) > AXIS_DEADZONE;

      const dx = (right ? 1 : 0) - (left ? 1 : 0);
      const dy = (down ? 1 : 0) - (up ? 1 : 0);
      const dirKey = `${dx},${dy}`;

      if (dx !== 0 || dy !== 0) {
        if (dirKey !== lastDirKey || ts - lastDirTime >= DIRECTION_REPEAT_MS) {
          lastDirKey = dirKey;
          lastDirTime = ts;
          callbacks.onDirection?.(dx, dy);
        }
      } else {
        lastDirKey = '';
      }
    }
  }

  const handleConnected = (event) => {
    const pad = event.gamepad;
    if (!pad) return;
    connectedIndices.add(pad.index);
    callbacks.onConnect?.(pad);
    startLoop();
  };

  const handleDisconnected = (event) => {
    const pad = event.gamepad;
    if (!pad) return;
    connectedIndices.delete(pad.index);
    for (const key of Array.from(prevButtons.keys())) {
      if (key.startsWith(`${pad.index}:`)) prevButtons.delete(key);
    }
    callbacks.onDisconnect?.(pad);
    if (connectedIndices.size === 0) {
      stopLoop();
    }
  };

  const handleVisibility = () => {
    if (document.visibilityState === 'hidden') {
      stopLoop();
    } else if (connectedIndices.size > 0) {
      startLoop();
    }
  };

  window.addEventListener('gamepadconnected', handleConnected);
  window.addEventListener('gamepaddisconnected', handleDisconnected);
  document.addEventListener('visibilitychange', handleVisibility);

  // Check if a controller was already plugged in before load (no polling started if none)
  try {
    const existing = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of existing || []) {
      if (pad && pad.connected) {
        connectedIndices.add(pad.index);
      }
    }
    if (connectedIndices.size > 0) {
      startLoop();
    }
  } catch {
    void 0;
  }

  const destroy = () => {
    stopLoop();
    window.removeEventListener('gamepadconnected', handleConnected);
    window.removeEventListener('gamepaddisconnected', handleDisconnected);
    document.removeEventListener('visibilitychange', handleVisibility);
  };
  window.addEventListener('pagehide', destroy);

  return {
    isConnected: () => connectedIndices.size > 0,
    destroy,
  };
}
