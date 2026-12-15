// Fixed logical layout: 1280 x 800 stage, two 600 x 600 panels.
export const STAGE_W = 1280;
export const STAGE_H = 800;
export const PANEL_Y = 104;
export const PANEL_LEFT_X = 24;
export const PANEL_RIGHT_X = 656;
export const PANEL = 600;
export const BOTTOM_Y = 716;

export function panelAtPoint(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL) return null;
  if (x >= PANEL_LEFT_X && x <= PANEL_LEFT_X + PANEL) {
    return { side: 0, x: x - PANEL_LEFT_X, y: y - PANEL_Y };
  }
  if (x >= PANEL_RIGHT_X && x <= PANEL_RIGHT_X + PANEL) {
    return { side: 1, x: x - PANEL_RIGHT_X, y: y - PANEL_Y };
  }
  return null;
}
