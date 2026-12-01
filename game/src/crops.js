// Crops: what a planted crop is, how far along it is, and how it looks at
// every stage. Pure functions over a plot — no canvas state lives here
// except the drawing itself.
import { CROPS, SEASONS } from './config.js';

/** The five growth stages, 0 seed to 4 mature. */
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Mature'];

export function cropOf(id) {
  return CROPS[id] ?? null;
}

/** A crop's favourite season index (0 Spring .. 3 Winter), or -1. */
export function seasonIndexOf(crop) {
  return SEASONS.findIndex((s) => s.id === crop.season);
}

/** True when the crop is in its favourite season on this day. */
export function isInSeason(crop, day) {
  const seasonIndex = Math.floor((day - 1) / 7) % 4;
  return seasonIndex === seasonIndexOf(crop);
}

/**
 * Stage of a plot's crop from its growth points: progress runs 0..days,
 * stage is progress spread over the five stages. A wilted crop shows stage
 * but is drawn drooping.
 */
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = cropOf(plot.crop);
  const frac = Math.min(1, plot.growth / crop.days);
  return Math.min(4, Math.floor(frac * 5));
}

export function isMature(plot) {
  return plot.crop !== null && plot.growth >= cropOf(plot.crop).days;
}

/** What one harvest sells for: base price, +25% in the crop's season. */
export function sellValueOf(cropId, day) {
  const crop = cropOf(cropId);
  const bonus = isInSeason(crop, day) ? 1.25 : 1;
  return Math.round(crop.sellPrice * bonus);
}

// ---------------------------------------------------------------- drawing

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function petal(ctx, x, y, angle, len, wid, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, wid / 2, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one leaf at (x, y), pointing along `angle`, in `color`. */
function leaf(ctx, x, y, angle, len, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draw the plant of `plot` inside its soil rect (x, y, w, h). The plant is
 * drawn from its crop and stage only, so the same plot always looks the
 * same: seed dots, a sprout, a leafy stem, a bud, then the crop's own
 * fruit or flower. A wilted plant droops and greys.
 */
export function drawPlant(ctx, plot, x, y, w, h) {
  const crop = cropOf(plot.crop);
  if (!crop) return;
  const stage = stageOf(plot);
  const cx = x + w / 2;
  const ground = y + h - 10;
  const wilted = plot.wilted;
  const leafColor = wilted ? '#8a7d5a' : crop.leaf;
  const stemColor = wilted ? '#7a6a4a' : crop.stem;
  const lean = wilted ? 0.35 : 0;

  ctx.save();
  if (stage === 0) {
    // Seeds: three dots pressed into the soil.
    ctx.fillStyle = '#5d4030';
    ellipse(ctx, cx - 12, ground - 4, 4, 3);
    ellipse(ctx, cx + 2, ground - 7, 4, 3);
    ellipse(ctx, cx + 14, ground - 4, 4, 3);
    ctx.restore();
    return;
  }

  const height = [0, 16, 34, 52, 64][stage] * (h / 96);
  const top = ground - height;
  // Stem, leaning when wilted.
  ctx.strokeStyle = stemColor;
  ctx.lineWidth = Math.max(3, w * 0.03);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, ground);
  ctx.quadraticCurveTo(cx + lean * 30, ground - height / 2, cx + lean * 44, top);
  ctx.stroke();

  if (stage === 1) {
    leaf(ctx, cx + lean * 10, ground - 8, -0.7, 16, leafColor);
    leaf(ctx, cx + lean * 10, ground - 8, Math.PI + 0.7, 16, leafColor);
    ctx.restore();
    return;
  }

  leaf(ctx, cx + lean * 18, ground - height * 0.35, -0.6, 22, leafColor);
  leaf(ctx, cx + lean * 18, ground - height * 0.35, Math.PI + 0.6, 22, leafColor);
  if (stage >= 3) {
    leaf(ctx, cx + lean * 30, ground - height * 0.65, -0.5, 20, leafColor);
    leaf(ctx, cx + lean * 30, ground - height * 0.65, Math.PI + 0.5, 20, leafColor);
  }

  const hx = cx + lean * 44;
  const hy = top;
  if (stage === 2) {
    // Growing: a small green tip.
    ctx.fillStyle = leafColor;
    ellipse(ctx, hx, hy, 6, 8);
    ctx.restore();
    return;
  }
  if (stage === 3) {
    // Budding: a closed bud in the crop's bloom colour.
    ctx.fillStyle = crop.bloom;
    ellipse(ctx, hx, hy, 8, 11);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ellipse(ctx, hx - 2, hy - 3, 3, 4);
    ctx.restore();
    return;
  }

  // Mature: each crop shows its own fruit or flower.
  drawMatureCrop(ctx, crop, hx, hy, w, wilted);
  ctx.restore();
}

function drawMatureCrop(ctx, crop, x, y, w, wilted) {
  const s = Math.max(0.8, w / 150);
  if (crop.id === 'sunpetal') {
    for (let i = 0; i < 8; i++) petal(ctx, x, y, (i / 8) * Math.PI * 2, 26 * s, 12 * s, wilted ? '#c9a86a' : crop.bloom);
    ctx.fillStyle = wilted ? '#8a6a3a' : crop.heart;
    ellipse(ctx, x, y, 9 * s, 9 * s);
    return;
  }
  if (crop.id === 'embercarrot') {
    // Orange shoulders peeking out of the soil, green fronds above.
    leaf(ctx, x, y - 6, -1.1, 22 * s, crop.leaf);
    leaf(ctx, x, y - 6, -1.9, 22 * s, crop.leaf);
    leaf(ctx, x, y - 6, -2.6, 22 * s, crop.leaf);
    ctx.fillStyle = wilted ? '#c98a5a' : crop.bloom;
    ctx.beginPath();
    ctx.moveTo(x - 11 * s, y - 4);
    ctx.quadraticCurveTo(x - 13 * s, y + 14 * s, x, y + 20 * s);
    ctx.quadraticCurveTo(x + 13 * s, y + 14 * s, x + 11 * s, y - 4);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (crop.id === 'moonberry') {
    // A cluster of purple berries on a short branch.
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + 4);
    ctx.lineTo(x, y - 14 * s);
    ctx.stroke();
    const berry = wilted ? '#7a6a8a' : crop.bloom;
    const spots = [[-10, -10], [8, -14], [0, -2], [-2, -20], [12, -2]];
    for (const [dx, dy] of spots) {
      ctx.fillStyle = berry;
      ellipse(ctx, x + dx * s, y + dy * s, 6 * s, 6 * s);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ellipse(ctx, x + dx * s - 2, y + dy * s - 2, 2 * s, 2 * s);
    }
    return;
  }
  if (crop.id === 'starmelon') {
    // A big striped melon resting on the soil.
    ctx.fillStyle = wilted ? '#8aa06a' : crop.bloom;
    ellipse(ctx, x, y + 6 * s, 20 * s, 15 * s);
    ctx.strokeStyle = wilted ? '#6a7a5a' : crop.heart;
    ctx.lineWidth = 2.5;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y + 6 * s, 5 * s, 14 * s, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd23f';
    petal(ctx, x + 14 * s, y - 10 * s, 0.5, 8 * s, 5 * s, '#ffd23f');
    return;
  }
  // glowpumpkin: a glowing orange pumpkin with ridges.
  ctx.fillStyle = 'rgba(255, 190, 80, 0.35)';
  ellipse(ctx, x, y + 8 * s, 30 * s, 24 * s);
  ctx.fillStyle = wilted ? '#c98a4a' : crop.bloom;
  ellipse(ctx, x, y + 8 * s, 22 * s, 18 * s);
  ctx.strokeStyle = wilted ? '#8a5a2a' : crop.heart;
  ctx.lineWidth = 2;
  for (const dx of [-11, 0, 11]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + 8 * s, 7 * s, 17 * s, 0, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - 8 * s);
  ctx.quadraticCurveTo(x + 4, y - 16 * s, x + 8, y - 16 * s);
  ctx.stroke();
}
