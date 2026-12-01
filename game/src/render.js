// Everything the player sees: the header with the season calendar, the
// garden beds with their crops, the toolbar with tools, seed packets and
// the harvest basket, and the watering can that follows the mouse. It
// reads the garden state and draws it — it never changes the state.
import {
  BEDS_ACROSS, BEDS_DOWN, BED_GAP, BED_PAD, CANVAS_H, CANVAS_W,
  CROP_ORDER, CROPS, GARDEN_H, GARDEN_Y, GOAL_COINS, HEADER_H, MAX_DAY,
  PLOTS_ACROSS, PLOTS_DOWN, PLOT_GAP, SEASON_DAYS, STATUS_Y,
  TOOLBAR_Y, UI,
} from './config.js';
import { cropOf, drawPlant, isMature, stageOf, STAGE_NAMES } from './crops.js';
import { basketCount, basketValue, dayInSeason, seasonOf, weatherLabel } from './garden.js';

const GARDEN_X = 24;
const GARDEN_W = CANVAS_W - 48;

/** Geometry of every clickable thing, in canvas pixels. */
export function computeLayout() {
  const bedW = (GARDEN_W - BED_GAP) / BEDS_ACROSS;
  const bedH = (GARDEN_H - BED_GAP) / BEDS_DOWN;
  const plotW = (bedW - BED_PAD * 2 - PLOT_GAP * (PLOTS_ACROSS - 1)) / PLOTS_ACROSS;
  const plotH = (bedH - BED_PAD * 2 - PLOT_GAP * (PLOTS_DOWN - 1)) / PLOTS_DOWN;
  const plots = [];
  for (let b = 0; b < BEDS_ACROSS * BEDS_DOWN; b++) {
    const bx = GARDEN_X + (b % BEDS_ACROSS) * (bedW + BED_GAP);
    const by = GARDEN_Y + Math.floor(b / BEDS_ACROSS) * (bedH + BED_GAP);
    const bedPlots = [];
    for (let p = 0; p < PLOTS_ACROSS * PLOTS_DOWN; p++) {
      const px = bx + BED_PAD + (p % PLOTS_ACROSS) * (plotW + PLOT_GAP);
      const py = by + BED_PAD + Math.floor(p / PLOTS_ACROSS) * (plotH + PLOT_GAP);
      bedPlots.push({ x: px, y: py, w: plotW, h: plotH });
    }
    plots.push({ x: bx, y: by, w: bedW, h: bedH, plots: bedPlots });
  }
  const tools = [
    { id: 'plant', label: 'Plant', key: 'E', x: 24, y: TOOLBAR_Y + 12, w: 120, h: 64 },
    { id: 'water', label: 'Water', key: 'Q', x: 152, y: TOOLBAR_Y + 12, w: 120, h: 64 },
    { id: 'harvest', label: 'Harvest', key: 'R', x: 280, y: TOOLBAR_Y + 12, w: 120, h: 64 },
  ];
  const seeds = CROP_ORDER.map((id, i) => ({
    id, x: 424 + i * 118, y: TOOLBAR_Y + 12, w: 110, h: 64,
  }));
  return {
    beds: plots,
    tools,
    seeds,
    buyButtons: CROP_ORDER.map((id, i) => ({
      id, x: 424 + i * 118 + 76, y: TOOLBAR_Y + 16, w: 30, h: 22,
    })),
    // The basket is a strip along the toolbar's second row; Sell and End
    // Day sit at the right, clear of it.
    sellButton: { x: 1022, y: TOOLBAR_Y + 84, w: 234, h: 80 },
    endDayButton: { x: 1022, y: TOOLBAR_Y + 12, w: 234, h: 64 },
    basket: { x: 424, y: TOOLBAR_Y + 84, w: 582, h: 80 },
    status: { x: 24, y: STATUS_Y, w: CANVAS_W - 48, h: 24 },
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = '600', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// ---------------------------------------------------------------- header

function drawWeatherGlyph(ctx, kind, x, y, s) {
  if (kind === 'sunny') {
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(x, y, s * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e0a800';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * s * 0.75, y + Math.sin(a) * s * 0.75);
      ctx.lineTo(x + Math.cos(a) * s * 1.05, y + Math.sin(a) * s * 1.05);
      ctx.stroke();
    }
    return;
  }
  ctx.fillStyle = '#eef2f5';
  ctx.beginPath();
  ctx.arc(x - s * 0.3, y, s * 0.42, 0, Math.PI * 2);
  ctx.arc(x + s * 0.25, y - s * 0.12, s * 0.5, 0, Math.PI * 2);
  ctx.arc(x + s * 0.45, y + s * 0.1, s * 0.35, 0, Math.PI * 2);
  ctx.fill();
  if (kind === 'rainy') {
    ctx.strokeStyle = '#5b9bd5';
    ctx.lineWidth = 2;
    for (const dx of [-0.4, 0, 0.4]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * s, y + s * 0.5);
      ctx.lineTo(x + dx * s - 2, y + s * 0.85);
      ctx.stroke();
    }
  }
}

function drawHeader(ctx, garden) {
  const season = seasonOf(garden.day);
  ctx.fillStyle = UI.headerBg;
  ctx.fillRect(0, 0, CANVAS_W, HEADER_H);
  ctx.fillStyle = season.color;
  ctx.fillRect(0, HEADER_H - 4, CANVAS_W, 4);
  text(ctx, 'Sprout & Season', 24, 26, 26, UI.headerText, '800');
  text(ctx, 'a garden that pays off on its own schedule', 24, 54, 13, '#b9d3ae', '400');
  // Coins and goal.
  text(ctx, `◉ ${garden.coins}`, 420, 26, 24, UI.headerAccent, '800');
  text(ctx, `Goal ${GOAL_COINS} ◉ · earned ${garden.earned}`, 420, 54, 13, '#b9d3ae', '400');
  // Season calendar: seven day cells, today ringed in gold.
  const calX = 640;
  text(ctx, `${season.id} · Day ${garden.day} of ${MAX_DAY}`, calX, 22, 17, UI.headerText, '700');
  drawWeatherGlyph(ctx, garden.weather, calX + 250, 22, 11);
  text(ctx, weatherLabel(garden), calX + 268, 22, 15, UI.headerText, '600');
  const cellW = 34;
  const cellH = 26;
  const startDay = garden.day - dayInSeason(garden.day) + 1;
  for (let i = 0; i < SEASON_DAYS; i++) {
    const d = startDay + i;
    const x = calX + i * (cellW + 6);
    const y = 36;
    const isToday = d === garden.day;
    ctx.fillStyle = isToday ? '#ffe9a8' : 'rgba(255,255,255,0.14)';
    roundRect(ctx, x, y, cellW, cellH, 6);
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = UI.headerAccent;
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, cellW, cellH, 6);
      ctx.stroke();
    }
    text(ctx, String(d), x + cellW / 2, y + cellH / 2, 14, isToday ? '#234d2c' : UI.headerText, '700', 'center');
  }
  text(ctx, 'calendar', calX + 7 * (cellW + 6) + 8, 49, 12, '#b9d3ae', '400');
}

// ---------------------------------------------------------------- beds

function drawSoil(ctx, plot, r) {
  const dry = plot.moisture < 25;
  ctx.fillStyle = dry ? '#a97a4e' : '#7a4e2a';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  // Moisture: a blue strip along the bottom edge, fuller when wetter.
  if (plot.moisture > 0) {
    ctx.fillStyle = 'rgba(70, 140, 220, 0.55)';
    const mw = (r.w - 16) * (plot.moisture / 100);
    roundRect(ctx, r.x + 8, r.y + r.h - 12, mw, 6, 3);
    ctx.fill();
  }
  if (dry && !plot.crop) {
    // Dry, empty soil cracks: two short jagged lines.
    ctx.strokeStyle = 'rgba(90, 55, 25, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r.x + 24, r.y + 34);
    ctx.lineTo(r.x + 38, r.y + 42);
    ctx.lineTo(r.x + 52, r.y + 36);
    ctx.moveTo(r.x + 120, r.y + 62);
    ctx.lineTo(r.x + 134, r.y + 70);
    ctx.lineTo(r.x + 148, r.y + 64);
    ctx.stroke();
  }
}

function drawPlot(ctx, garden, bedIndex, plotIndex, r, hover) {
  const plot = garden.beds[bedIndex].plots[plotIndex];
  drawSoil(ctx, plot, r);
  if (plot.crop) drawPlant(ctx, plot, r.x + 6, r.y + 6, r.w - 12, r.h - 12);
  if (plot.crop) {
    const crop = cropOf(plot.crop);
    const stage = stageOf(plot);
    // Stage label under the plant, and a gold ring when ripe.
    if (isMature(plot)) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
      ctx.stroke();
      // A dark pill behind the label so it reads over the plant.
      ctx.fillStyle = 'rgba(35, 77, 44, 0.9)';
      roundRect(ctx, r.x + r.w / 2 - 27, r.y + 6, 54, 20, 10);
      ctx.fill();
      text(ctx, 'RIPE!', r.x + r.w / 2, r.y + 16, 13, '#ffd23f', '800', 'center');
    } else {
      text(ctx, `${crop.name} · ${STAGE_NAMES[stage]}`, r.x + r.w / 2, r.y + 14, 11, 'rgba(255,255,255,0.85)', '600', 'center');
    }
    if (plot.wilted) text(ctx, 'WILTED — water me', r.x + r.w / 2, r.y + r.h - 22, 11, '#ffb3a0', '700', 'center');
  } else if (hover) {
    text(ctx, 'empty — plant a seed', r.x + r.w / 2, r.y + r.h / 2, 12, 'rgba(255,255,255,0.9)', '600', 'center');
  }
  if (hover) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 10);
    ctx.stroke();
  }
  // Sparkles: a fresh plant, a watering, a harvest.
  for (const s of garden.sparkles) {
    if (s.bed !== bedIndex || s.plot !== plotIndex) continue;
    const a = Math.max(0, 1 - s.t);
    ctx.fillStyle = s.kind === 'water' ? `rgba(120,190,255,${a})` : `rgba(255,210,63,${a})`;
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + s.t * 2;
      const rad = 14 + s.t * 26;
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2 + Math.cos(ang) * rad, r.y + r.h / 2 + Math.sin(ang) * rad, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBeds(ctx, garden, layout, ui) {
  const season = seasonOf(garden.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, HEADER_H, CANVAS_W, GARDEN_H + 16);
  // A soft sun in the corner and drifting clouds, for the season's sky.
  ctx.fillStyle = 'rgba(255, 210, 63, 0.5)';
  ctx.beginPath();
  ctx.arc(CANVAS_W - 70, HEADER_H + 42, 26, 0, Math.PI * 2);
  ctx.fill();
  for (let b = 0; b < layout.beds.length; b++) {
    const bed = layout.beds[b];
    ctx.fillStyle = '#6b4a2b';
    roundRect(ctx, bed.x - 4, bed.y - 4, bed.w + 8, bed.h + 8, 12);
    ctx.fill();
    ctx.fillStyle = '#8a5a33';
    roundRect(ctx, bed.x, bed.y, bed.w, bed.h, 10);
    ctx.fill();
    for (let p = 0; p < bed.plots.length; p++) {
      const hover = ui.hoverBed === b && ui.hoverPlot === p;
      drawPlot(ctx, garden, b, p, bed.plots[p], hover);
    }
  }
}

// ---------------------------------------------------------------- toolbar

function drawToolIcon(ctx, id, x, y, s, selected) {
  const c = selected ? '#234d2c' : '#6b6350';
  if (id === 'plant') {
    // A trowel: handle and blade.
    ctx.strokeStyle = c;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 10);
    ctx.lineTo(x + 6, y - 6);
    ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x + 6, y - 10);
    ctx.lineTo(x + 16, y + 2);
    ctx.lineTo(x + 8, y + 8);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (id === 'water') {
    drawWateringCan(ctx, x, y, s * 1.1, c);
    return;
  }
  // Harvest: a basket.
  ctx.strokeStyle = c;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 2);
  ctx.lineTo(x + 12, y - 2);
  ctx.lineTo(x + 9, y + 10);
  ctx.lineTo(x - 9, y + 10);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 2, 9, Math.PI, 0);
  ctx.stroke();
}

/** A watering can, drawn in code: body, spout, handle, drops. */
export function drawWateringCan(ctx, x, y, s, color = '#2e7d32') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.fillStyle = color;
  // Body.
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(8, -6);
  ctx.lineTo(10, 8);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  // Spout.
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -2);
  ctx.lineTo(18, -10);
  ctx.stroke();
  // Handle.
  ctx.beginPath();
  ctx.arc(-4, -6, 8, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  // Drops.
  ctx.fillStyle = '#5b9bd5';
  for (const [dx, dy] of [[18, -4], [22, 0], [16, 2]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawToolbar(ctx, garden, layout, ui) {
  ctx.fillStyle = UI.toolbarBg;
  ctx.fillRect(0, TOOLBAR_Y, CANVAS_W, CANVAS_H - TOOLBAR_Y);
  ctx.fillStyle = UI.toolbarLine;
  ctx.fillRect(0, TOOLBAR_Y, CANVAS_W, 2);

  // Tools.
  for (const t of layout.tools) {
    const selected = garden.tool === t.id;
    ctx.fillStyle = selected ? UI.selectedBg : UI.buttonBg;
    roundRect(ctx, t.x, t.y, t.w, t.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? UI.selectedLine : UI.buttonLine;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, t.x, t.y, t.w, t.h, 10);
    ctx.stroke();
    drawToolIcon(ctx, t.id, t.x + 26, t.y + 26, 22, selected);
    text(ctx, t.label, t.x + 52, t.y + 22, 15, UI.text, '700');
    text(ctx, `key ${t.key}`, t.x + 52, t.y + 44, 11, UI.muted, '400');
  }

  // Seed packets: icon and count on the top row, the name across the
  // bottom row so a long name (Glow Pumpkin) is never cut off.
  for (const s of layout.seeds) {
    const crop = CROPS[s.id];
    const selected = garden.tool === 'plant' && garden.selectedSeed === s.id;
    ctx.fillStyle = selected ? UI.selectedBg : UI.buttonBg;
    roundRect(ctx, s.x, s.y, s.w, s.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? UI.selectedLine : UI.buttonLine;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, s.x, s.y, s.w, s.h, 10);
    ctx.stroke();
    ctx.fillStyle = crop.bloom;
    ctx.beginPath();
    ctx.arc(s.x + 16, s.y + 18, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.heart;
    ctx.beginPath();
    ctx.arc(s.x + 16, s.y + 18, 4, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `×${garden.seeds[s.id]} · ${crop.seedPrice}◉`, s.x + 30, s.y + 14, 12, UI.text, '700');
    text(ctx, `key ${crop.key}`, s.x + 30, s.y + 32, 11, UI.muted, '400');
    text(ctx, crop.name, s.x + 10, s.y + 52, 12, UI.text, '700');
    // Buy button (+).
    const buy = layout.buyButtons.find((b) => b.id === s.id);
    ctx.fillStyle = '#e8f5e9';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fill();
    ctx.strokeStyle = UI.good;
    ctx.lineWidth = 1.5;
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.stroke();
    text(ctx, '+', buy.x + buy.w / 2, buy.y + buy.h / 2 + 1, 16, UI.good, '800', 'center');
  }

  // Harvest basket: a strip listing what is in it, left to right.
  const basket = layout.basket;
  ctx.fillStyle = UI.buttonBg;
  roundRect(ctx, basket.x, basket.y, basket.w, basket.h, 10);
  ctx.fill();
  ctx.strokeStyle = UI.buttonLine;
  ctx.lineWidth = 1.5;
  roundRect(ctx, basket.x, basket.y, basket.w, basket.h, 10);
  ctx.stroke();
  text(ctx, `Harvest basket (${basketCount(garden)})`, basket.x + 12, basket.y + 18, 13, UI.text, '700');
  if (basketCount(garden) === 0) {
    text(ctx, 'Nothing yet — harvest a ripe, gold-ringed crop.', basket.x + 12, basket.y + 48, 12, UI.muted, '400');
  } else {
    let bx = basket.x + 12;
    for (const id of CROP_ORDER) {
      const n = garden.basket[id] ?? 0;
      if (n === 0) continue;
      const crop = CROPS[id];
      ctx.fillStyle = crop.bloom;
      ctx.beginPath();
      ctx.arc(bx + 6, basket.y + 48, 6, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `${crop.name} ×${n}`, bx + 16, basket.y + 48, 12, UI.text, '600');
      bx += 16 + ctx.measureText(`${crop.name} ×${n}`).width + 22;
    }
    text(ctx, 'Sell it with the green button →', basket.x + 12, basket.y + 68, 11, UI.muted, '400');
  }
  const sell = layout.sellButton;
  const canSell = basketValue(garden) > 0;
  ctx.fillStyle = canSell ? '#2e7d32' : '#c9c2ae';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 10);
  ctx.fill();
  text(ctx, canSell ? `Sell all · ${basketValue(garden)}◉` : 'Sell all', sell.x + sell.w / 2, sell.y + sell.h / 2, 17, '#ffffff', '800', 'center');

  // End Day.
  const end = layout.endDayButton;
  ctx.fillStyle = '#234d2c';
  roundRect(ctx, end.x, end.y, end.w, end.h, 10);
  ctx.fill();
  text(ctx, 'End Day  →', end.x + end.w / 2, end.y + 22, 18, '#ffffff', '800', 'center');
  text(ctx, 'Space · crops grow overnight', end.x + end.w / 2, end.y + 44, 11, '#b9d3ae', '400', 'center');
}

// ---------------------------------------------------------------- cursor

function drawCursor(ctx, garden, ui) {
  if (ui.mouse.x < 0) return;
  const hoverPlot = ui.hoverBed >= 0 && ui.hoverPlot >= 0;
  if (garden.tool === 'water') {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 20, 40, '#2e7d32');
    if (hoverPlot) {
      ctx.fillStyle = 'rgba(91, 155, 213, 0.85)';
      for (const [dx, dy] of [[14, 4], [20, 10], [10, 12]]) {
        ctx.beginPath();
        ctx.arc(ui.mouse.x + dx, ui.mouse.y + dy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }
  if (garden.tool === 'plant') {
    const crop = CROPS[garden.selectedSeed];
    ctx.fillStyle = crop.bloom;
    ctx.beginPath();
    ctx.arc(ui.mouse.x, ui.mouse.y - 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.heart;
    ctx.beginPath();
    ctx.arc(ui.mouse.x, ui.mouse.y - 10, 3.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Harvest cursor: a small basket.
  ctx.strokeStyle = '#6b4a2b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(ui.mouse.x - 11, ui.mouse.y - 14);
  ctx.lineTo(ui.mouse.x + 11, ui.mouse.y - 14);
  ctx.lineTo(ui.mouse.x + 8, ui.mouse.y - 4);
  ctx.lineTo(ui.mouse.x - 8, ui.mouse.y - 4);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ui.mouse.x, ui.mouse.y - 14, 8, Math.PI, 0);
  ctx.stroke();
}

function drawStatus(ctx, garden) {
  text(ctx, garden.message, 24, STATUS_Y + 12, 14, UI.text, '500');
  const ripe = garden.beds.flatMap((b) => b.plots).filter((p) => p.crop && isMature(p)).length;
  if (ripe > 0) text(ctx, `${ripe} crop${ripe > 1 ? 's' : ''} ripe — harvest with the basket tool (R)`, CANVAS_W - 24, STATUS_Y + 12, 13, UI.good, '700', 'right');
}

function drawSeasonOver(ctx, garden) {
  ctx.fillStyle = 'rgba(20, 40, 22, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#f5efdc';
  roundRect(ctx, 340, 250, 600, 260, 16);
  ctx.fill();
  text(ctx, garden.won ? 'Goal reached!' : 'Season over', 640, 300, 34, UI.text, '800', 'center');
  text(ctx, `You earned ${garden.earned} of ${GOAL_COINS} coins in ${MAX_DAY} days.`, 640, 350, 18, UI.text, '500', 'center');
  text(ctx, `Basket value left: ${basketValue(garden)} coins · Coins in hand: ${garden.coins}`, 640, 384, 15, UI.muted, '500', 'center');
  text(ctx, 'Press R to plant a new season.', 640, 440, 16, UI.good, '700', 'center');
}

/** Draw one frame of the game. `ui` carries the mouse and hover state. */
export function render(ctx, garden, ui) {
  const layout = computeLayout();
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#eef3e6';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawHeader(ctx, garden);
  drawBeds(ctx, garden, layout, ui);
  drawStatus(ctx, garden);
  drawToolbar(ctx, garden, layout, ui);
  drawCursor(ctx, garden, ui);
  if (garden.over) drawSeasonOver(ctx, garden);
}
