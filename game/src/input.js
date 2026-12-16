// Mouse and keyboard input. Clicks land on HUD buttons first, then on a
// twin panel as a guess; the keyboard drives a crosshair for players who
// prefer hunting without the mouse.

import { VIEW_W, VIEW_H, panelAt } from './render.js';
import { PANEL_W, PANEL_H } from './scenes.js';

export function attachInput(canvas, state, api) {
  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toView(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
  });

  canvas.addEventListener('mousedown', (event) => {
    const p = toView(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    for (let i = state.buttons.length - 1; i >= 0; i--) {
      const b = state.buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        api.press(b.action);
        return;
      }
    }
    if (state.screen === 'play' && !state.paused && !state.over) {
      const hit = panelAt(p.x, p.y);
      if (hit) api.guess(hit.side, hit.x, hit.y);
    }
  });

  const MOVE_KEYS = {
    ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
    A: [-1, 0], D: [1, 0], W: [0, -1], S: [0, 1],
  };

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (MOVE_KEYS[key] && state.screen === 'play') {
      event.preventDefault();
      const [dx, dy] = MOVE_KEYS[key];
      const step = event.shiftKey ? 42 : 15;
      state.crosshair.visible = true;
      state.crosshair.x = Math.min(PANEL_W - 8, Math.max(8, state.crosshair.x + dx * step));
      state.crosshair.y = Math.min(PANEL_H - 8, Math.max(8, state.crosshair.y + dy * step));
      return;
    }
    switch (key) {
      case 'Tab':
        if (state.screen === 'play') {
          event.preventDefault();
          state.crosshair.visible = true;
          state.crosshair.side = 1 - state.crosshair.side;
        }
        break;
      case 'Enter':
      case ' ':
        if (state.screen === 'play' && state.crosshair.visible && !state.paused && !state.over) {
          event.preventDefault();
          api.guess(state.crosshair.side, state.crosshair.x, state.crosshair.y);
        }
        break;
      case 'h': case 'H': api.press('hint'); break;
      case 'z': case 'Z': state.magnifier = !state.magnifier; break;
      case 'p': case 'P': api.press('pause'); break;
      case 'm': case 'M': api.press('map'); break;
      case 'r': case 'R': if (state.screen === 'play') api.press('replay'); break;
      case 'n': case 'N': if (state.over) api.press('next'); break;
      case 't': case 'T':
        if (state.screen === 'map') api.press(state.mode === 'timed' ? 'mode-relaxed' : 'mode-timed');
        break;
      default:
        if (state.screen === 'map' && /^[1-6]$/.test(key)) {
          api.press(`scene-${Number(key) - 1}`);
        }
    }
  });
}
