// Panel rendering: paints each scene variant into an offscreen canvas,
// frames it, and draws the magnifier lens over the live picture.
import { PANEL, PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_Y } from './layout.js';
import { disc, label, ring, roundBox } from './paint-kit.js';
import { paintAquariumTank } from './scenes-aquarium.js';
import { paintCableCarStation } from './scenes-cablecar.js';
import { paintGreenhouse } from './scenes-greenhouse.js';
import { paintHarborMarket } from './scenes-harbor.js';
import { paintObservatory } from './scenes-observatory.js';

const PAINTERS = {
  harbor: paintHarborMarket,
  aquarium: paintAquariumTank,
  cablecar: paintCableCarStation,
  greenhouse: paintGreenhouse,
  observatory: paintObservatory,
};

export function paintScene(ctx, sceneId, variant, t) {
  (PAINTERS[sceneId] || paintHarborMarket)(ctx, variant, t);
}

function makeCanvas() {
  const c = document.createElement('canvas');
  c.width = PANEL;
  c.height = PANEL;
  return c;
}

export class PanelRenderer {
  constructor() {
    this.left = makeCanvas();
    this.right = makeCanvas();
  }

  /** Paint both variants and blit them with frames. shakeX offsets both. */
  draw(ctx, sceneId, t, shakeX = 0) {
    paintScene(this.left.getContext('2d'), sceneId, 0, t);
    paintScene(this.right.getContext('2d'), sceneId, 1, t);
    this.blit(ctx, this.left, PANEL_LEFT_X + shakeX, 'ORIGINAL');
    this.blit(ctx, this.right, PANEL_RIGHT_X + shakeX, 'ECHO');
  }

  blit(ctx, source, x, tag) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    roundBox(ctx, x - 6, PANEL_Y - 6, PANEL + 12, PANEL + 12, 18, '#fff8e7');
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, PANEL_Y, PANEL, PANEL, 12);
    ctx.clip();
    ctx.drawImage(source, x, PANEL_Y);
    ctx.restore();
    // corner tag so the pair reads as two pictures at a glance
    roundBox(ctx, x + 12, PANEL_Y + 12, 118, 30, 15, 'rgba(23,50,74,0.82)');
    label(ctx, tag, x + 71, PANEL_Y + 28, 16, '#ffd23f', 'center', 900);
  }

  /** Circular magnifier centred on stage point (mx, my), zooming that panel. */
  drawLens(ctx, mx, my, zoom = 1.9, radius = 104) {
    const side = mx < PANEL_RIGHT_X ? 0 : 1;
    const panelX = side === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X;
    const source = side === 0 ? this.left : this.right;
    const px = mx - panelX;
    const py = my - PANEL_Y;
    if (px < 0 || px > PANEL || py < 0 || py > PANEL) return;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 16;
    disc(ctx, mx, my, radius + 7, '#17324a');
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, radius, 0, Math.PI * 2);
    ctx.clip();
    const src = (radius * 2) / zoom;
    ctx.drawImage(source, px - src / 2, py - src / 2, src, src,
      mx - radius, my - radius, radius * 2, radius * 2);
    ctx.restore();
    ring(ctx, mx, my, radius + 3, '#ffd23f', 5);
    // handle
    ctx.strokeStyle = '#17324a';
    ctx.lineWidth = 17;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx + radius * 0.72, my + radius * 0.72);
    ctx.lineTo(mx + radius * 1.12, my + radius * 1.12);
    ctx.stroke();
    ctx.strokeStyle = '#e63b5f';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(mx + radius * 0.78, my + radius * 0.78);
    ctx.lineTo(mx + radius * 1.12, my + radius * 1.12);
    ctx.stroke();
    label(ctx, `${zoom.toFixed(1)}x`, mx, my - radius - 16, 17, '#ffd23f', 'center', 900);
  }
}
