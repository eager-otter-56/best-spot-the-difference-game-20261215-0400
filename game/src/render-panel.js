// Exhibit rendering: paints each painted variant into an offscreen canvas,
// mounts it in a brass museum frame with an engraved plaque, and draws the
// magnifier lens over the live picture.
import { paintFestivalStreet } from './scene-festival.js';
import { paintHarborTown } from './scene-harbor.js';
import { paintIslandObservatory } from './scene-observatory.js';
import { paintRiversideVillage } from './scene-riverside.js';
import { paintMountainShrine } from './scene-shrine.js';
import { PANEL, PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_Y } from './layout.js';
import { disc, displayLabel, line, ring, roundBox } from './paint-kit.js';

const PAINTERS = {
  harbor: paintHarborTown,
  shrine: paintMountainShrine,
  festival: paintFestivalStreet,
  riverside: paintRiversideVillage,
  observatory: paintIslandObservatory,
};

export function paintScene(ctx, sceneId, variant, t) {
  (PAINTERS[sceneId] || paintHarborTown)(ctx, variant, t);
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

  /** Paint both variants and mount them in frames. shakeX offsets both. */
  draw(ctx, sceneId, t, shakeX = 0) {
    paintScene(this.left.getContext('2d'), sceneId, 0, t);
    paintScene(this.right.getContext('2d'), sceneId, 1, t);
    this.blit(ctx, this.left, PANEL_LEFT_X + shakeX, 'ORIGINAL');
    this.blit(ctx, this.right, PANEL_RIGHT_X + shakeX, 'ECHO');
  }

  blit(ctx, source, x, tag) {
    // walnut mount + brass inner frame, like a museum vitrine
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    roundBox(ctx, x - 9, PANEL_Y - 9, PANEL + 18, PANEL + 18, 14, '#2a1f16');
    ctx.restore();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 9, PANEL_Y - 9, PANEL + 18, PANEL + 18, 14);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, PANEL_Y, PANEL, PANEL, 8);
    ctx.clip();
    ctx.drawImage(source, x, PANEL_Y);
    // glass sheen across the vitrine
    const sheen = ctx.createLinearGradient(x, PANEL_Y, x + PANEL, PANEL_Y + PANEL);
    sheen.addColorStop(0, 'rgba(255,255,255,0.10)');
    sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = sheen;
    ctx.fillRect(x, PANEL_Y, PANEL, PANEL);
    ctx.restore();
    ctx.strokeStyle = 'rgba(201,162,39,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, PANEL_Y, PANEL, PANEL, 8);
    ctx.stroke();
    // brass corner brackets with screws, like a screwed-down exhibit case
    for (const [cx, cy, sx, sy] of [
      [x - 9, PANEL_Y - 9, 1, 1], [x + PANEL + 9, PANEL_Y - 9, -1, 1],
      [x - 9, PANEL_Y + PANEL + 9, 1, -1], [x + PANEL + 9, PANEL_Y + PANEL + 9, -1, -1],
    ]) {
      ctx.strokeStyle = '#c9a227';
      ctx.lineWidth = 7;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(cx + sx * 44, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * 44);
      ctx.stroke();
      disc(ctx, cx + sx * 30, cy, 4.4, '#8a6d1f');
      disc(ctx, cx, cy + sy * 30, 4.4, '#8a6d1f');
      line(ctx, cx + sx * 27, cy + 2, cx + sx * 33, cy - 2, '#5e4a10', 1.8);
      line(ctx, cx - 2, cy + sy * 33, cx + 2, cy + sy * 27, '#5e4a10', 1.8);
    }
    // engraved brass plaque, bottom centre of the frame
    const plaqueW = tag === 'ORIGINAL' ? 168 : 112;
    const px = x + PANEL / 2 - plaqueW / 2;
    const py = PANEL_Y + PANEL - 40;
    const brass = ctx.createLinearGradient(px, py, px, py + 30);
    brass.addColorStop(0, '#e8c268');
    brass.addColorStop(0.5, '#c9a227');
    brass.addColorStop(1, '#9a7a1c');
    roundBox(ctx, px, py, plaqueW, 30, 6, brass);
    ctx.strokeStyle = '#6e5510';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px, py, plaqueW, 30, 6);
    ctx.stroke();
    for (const sx of [px + 10, px + plaqueW - 10]) {
      disc(ctx, sx, py + 15, 3, '#6e5510');
    }
    displayLabel(ctx, tag.split('').join(' '), x + PANEL / 2, py + 16, 17, '#2a1f16');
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
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 16;
    disc(ctx, mx, my, radius + 8, '#2a1f16');
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, radius, 0, Math.PI * 2);
    ctx.clip();
    const src = (radius * 2) / zoom;
    ctx.drawImage(source, px - src / 2, py - src / 2, src, src,
      mx - radius, my - radius, radius * 2, radius * 2);
    ctx.restore();
    ring(ctx, mx, my, radius + 4, '#c9a227', 6);
    ring(ctx, mx, my, radius + 8, '#6e5510', 2);
    // turned-wood handle
    ctx.strokeStyle = '#2a1f16';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx + radius * 0.72, my + radius * 0.72);
    ctx.lineTo(mx + radius * 1.14, my + radius * 1.14);
    ctx.stroke();
    ctx.strokeStyle = '#7a4a26';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(mx + radius * 0.78, my + radius * 0.78);
    ctx.lineTo(mx + radius * 1.14, my + radius * 1.14);
    ctx.stroke();
    displayLabel(ctx, `${zoom.toFixed(1)}x`, mx, my - radius - 18, 19, '#e8c268');
  }
}
