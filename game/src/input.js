// Mouse and keyboard input, translated from CSS pixels to stage coordinates.
import { STAGE_H, STAGE_W } from './layout.js';

export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

export function bindInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (e) => handlers.onMove(stagePoint(canvas, e)));
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handlers.onPress(stagePoint(canvas, e));
  });
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (['h', 'm', 'r'].includes(key) || (key >= '1' && key <= '5')) {
      handlers.onKey(key);
    } else if (key === 'escape') {
      handlers.onKey('escape');
    }
  });
}

export function hitRect(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w
    && point.y >= rect.y && point.y <= rect.y + rect.h;
}
