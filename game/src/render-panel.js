// Exhibit rendering: paints each painted variant into an offscreen canvas,
// mounts it in a brass museum frame with an engraved plaque, and draws the
// magnifier lens over the live picture.
//
// Restoration: the ECHO print is the eroded one. Each found difference is
// painted back to its ORIGINAL form on the ECHO side (the painters take a
// `restored` set of difference indexes), crossfading over ~0.8s with a
// golden shimmer, so progress is visible in the picture itself. The lens
// is a past-view glass: over the ECHO it shows the ORIGINAL painting.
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

export function paintScene(ctx, sceneId, variant, t, restored) {
  (PAINTERS[sceneId] || paintHarborTown)(ctx, variant, t, restored);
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
    this.temp = makeCanvas(); // crossfade source while a spot restores
  }

  /**
   * Paint both variants and mount them in frames. shakeX offsets both.
   * `restoring` lists found differences as { index, progress, x, y, r }:
   * progress 1 means fully restored on the ECHO; below 1 the spot is
   * mid-crossfade back to its original form, with a golden shimmer.
   */
  draw(ctx, sceneId, t, shakeX = 0, restoring = []) {
    paintScene(this.left.getContext('2d'), sceneId, 0, t);
    const settled = new Set(restoring.filter((s) => s.progress >= 1).map((s) => s.index));
    const rightCtx = this.right.getContext('2d');
    paintScene(rightCtx, sceneId, 1, t, settled);
    // A restoring spot fades from its changed form to the original. The two
    // paintings are pixel-identical outside the changed element, so fading
    // the whole restored print over the base only moves that element.
    for (const spot of restoring) {
      if (spot.progress >= 1 || spot.progress <= 0) continue;
      const withSpot = new Set(settled);
      withSpot.add(spot.index);
      paintScene(this.temp.getContext('2d'), sceneId, 1, t, withSpot);
      rightCtx.save();
      rightCtx.globalAlpha = spot.progress;
      rightCtx.drawImage(this.temp, 0, 0);
      rightCtx.restore();
    }
    this.blit(ctx, this.left, PANEL_LEFT_X + shakeX, 'ORIGINAL');
    this.blit(ctx, this.right, PANEL_RIGHT_X + shakeX, 'ECHO');
    for (const spot of restoring) {
      if (spot.progress >= 1 || spot.progress <= 0) continue;
      this.shimmer(ctx, PANEL_RIGHT_X + shakeX + spot.x, PANEL_Y + spot.y, spot);
    }
  }

  /** Golden restoration shimmer over a spot that is fading back. */
  shimmer(ctx, cx, cy, spot) {
    const p = spot.progress;
    const glow = Math.sin(p * Math.PI); // strongest mid-fade
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, spot.r + 34);
    g.addColorStop(0, `rgba(255,226,150,${0.68 * glow})`);
    g.addColorStop(0.65, `rgba(255,196,80,${0.34 * glow})`);
    g.addColorStop(1, 'rgba(255,196,80,0)');
    disc(ctx, cx, cy, spot.r + 34, g);
    ring(ctx, cx, cy, spot.r + 6 + p * 34, `rgba(255,214,110,${0.95 * glow})`,
      6.5 * (1 - p) + 1.6);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + p * 2.4;
      const dist = spot.r * (0.35 + p * 0.95);
      const sx = cx + Math.cos(a) * dist;
      const sy = cy + Math.sin(a) * dist - p * 16;
      const s = 5.2 * glow + 0.8;
      line(ctx, sx - s, sy, sx + s, sy, `rgba(255,240,190,${glow})`, 2.6);
      line(ctx, sx, sy - s, sx, sy + s, `rgba(255,240,190,${glow})`, 2.6);
    }
    ctx.restore();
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

  /**
   * Circular past-view lens centred on stage point (mx, my). Over the ECHO
   * it reveals the ORIGINAL painting beneath the erosion; over the ORIGINAL
   * it simply magnifies.
   */
  drawLens(ctx, mx, my, zoom = 1.9, radius = 94) {
    const side = mx < PANEL_RIGHT_X ? 0 : 1;
    const panelX = side === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X;
    const pastView = side === 1;
    const source = this.left; // the original print, whichever panel is under the glass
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
    if (pastView) {
      // warm ghost tint: this is the past showing through the glass
      const ghost = ctx.createRadialGradient(mx, my, radius * 0.2, mx, my, radius);
      ghost.addColorStop(0, 'rgba(255,220,150,0.05)');
      ghost.addColorStop(0.78, 'rgba(255,205,110,0.13)');
      ghost.addColorStop(1, 'rgba(190,130,40,0.34)');
      ctx.fillStyle = ghost;
      ctx.fillRect(mx - radius, my - radius, radius * 2, radius * 2);
    }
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
    if (pastView) {
      // brass tag naming the glass, so the trick needs no guessing
      const tagW = 168;
      const tx = Math.max(tagW / 2 + 8, Math.min(1280 - tagW / 2 - 8, mx));
      const ty = my - radius - 24;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      const brass = ctx.createLinearGradient(tx, ty - 15, tx, ty + 15);
      brass.addColorStop(0, '#e8c268');
      brass.addColorStop(0.5, '#c9a227');
      brass.addColorStop(1, '#9a7a1c');
      roundBox(ctx, tx - tagW / 2, ty - 15, tagW, 30, 8, brass);
      ctx.restore();
      ctx.strokeStyle = '#6e5510';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(tx - tagW / 2, ty - 15, tagW, 30, 8);
      ctx.stroke();
      disc(ctx, tx - tagW / 2 + 12, ty, 3, '#6e5510');
      disc(ctx, tx + tagW / 2 - 12, ty, 3, '#6e5510');
      displayLabel(ctx, `PAST VIEW ${zoom.toFixed(1)}x`, tx, ty + 1, 17, '#2a1f16');
    } else {
      displayLabel(ctx, `${zoom.toFixed(1)}x`, mx, my - radius - 18, 19, '#e8c268');
    }
  }
}
