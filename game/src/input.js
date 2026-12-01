// Mouse and keyboard into game actions: one small state (the mouse
// position, the hovered plot, the keyboard cursor), and clicks that plant,
// water, harvest, buy, sell or end the day. Pure wiring — the rules live
// in garden.js, the rectangles in render.js.
import { CROP_ORDER } from './config.js';
import { computeLayout } from './render.js';
import { buySeed, harvestPlot, plantSeed, sellBasket, waterPlot } from './garden.js';

/** UI state the renderer reads: mouse, hover, and the keyboard cursor. */
export function createUi() {
  return {
    mouse: { x: -1, y: -1 },
    hoverBed: -1,
    hoverPlot: -1,
    cursorBed: 0,
    cursorPlot: 0,
    useKeyboardCursor: false,
  };
}

function inside(r, x, y) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function pickPlot(layout, x, y) {
  for (let b = 0; b < layout.beds.length; b++) {
    for (let p = 0; p < layout.beds[b].plots.length; p++) {
      if (inside(layout.beds[b].plots[p], x, y)) return { bed: b, plot: p };
    }
  }
  return null;
}

function applyTool(garden, bed, plot, play) {
  if (garden.tool === 'plant') return plantSeed(garden, bed, plot) && play('plant');
  if (garden.tool === 'water') return waterPlot(garden, bed, plot) && play('water');
  return harvestPlot(garden, bed, plot) && play('harvest');
}

/**
 * Wire a canvas to a garden. `hooks` carries the sound player and the
 * end-day / reset callbacks, so this file never imports the audio module
 * or the game loop. Returns the UI state the renderer needs.
 */
export function attachInput(canvas, garden, hooks) {
  const ui = createUi();
  const layout = computeLayout();
  const play = (name) => hooks.play(name);

  function updateHover(x, y) {
    ui.mouse.x = x;
    ui.mouse.y = y;
    const found = pickPlot(layout, x, y);
    ui.hoverBed = found ? found.bed : -1;
    ui.hoverPlot = found ? found.plot : -1;
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    updateHover(e.clientX - rect.left, e.clientY - rect.top);
    ui.useKeyboardCursor = false;
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    updateHover(x, y);
    // Toolbar buttons first.
    for (const t of layout.tools) {
      if (inside(t, x, y)) {
        garden.tool = t.id;
        garden.message = t.id === 'plant' ? 'Planting — pick a seed, then click an empty plot.'
          : t.id === 'water' ? 'Watering can in hand — click a planted plot to water it.'
          : 'Harvest basket in hand — click a ripe, gold-ringed crop.';
        play('click');
        return;
      }
    }
    for (const buy of layout.buyButtons) {
      if (inside(buy, x, y)) {
        buySeed(garden, buy.id) && play('buy');
        return;
      }
    }
    for (const s of layout.seeds) {
      if (inside(s, x, y)) {
        garden.selectedSeed = s.id;
        garden.tool = 'plant';
        garden.message = `Selected ${s.id} seeds — click an empty plot to plant.`;
        play('click');
        return;
      }
    }
    if (inside(layout.sellButton, x, y)) {
      sellBasket(garden) && play('sell');
      return;
    }
    if (inside(layout.endDayButton, x, y)) {
      hooks.endDay();
      return;
    }
    const found = pickPlot(layout, x, y);
    if (found) applyTool(garden, found.bed, found.plot, play);
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    if (key === ' ') {
      e.preventDefault();
      hooks.endDay();
      return;
    }
    if (key === 'q') { garden.tool = 'water'; play('click'); return; }
    if (key === 'e') { garden.tool = 'plant'; play('click'); return; }
    if (key === 'r') {
      if (garden.over) hooks.reset();
      else { garden.tool = 'harvest'; play('click'); }
      return;
    }
    if (key === 'm') { hooks.toggleMute(); return; }
    const seedIndex = CROP_ORDER.findIndex((id, i) => key === String(i + 1));
    if (seedIndex >= 0) {
      garden.selectedSeed = CROP_ORDER[seedIndex];
      garden.tool = 'plant';
      play('click');
      return;
    }
    // Arrow keys move the keyboard cursor between plots; Enter uses the tool.
    const moves = { arrowleft: [0, -1], arrowright: [0, 1], arrowup: [-1, 0], arrowdown: [1, 0] };
    if (moves[key]) {
      e.preventDefault();
      ui.useKeyboardCursor = true;
      const [db, dp] = moves[key];
      const beds = garden.beds.length;
      const plots = garden.beds[0].plots.length;
      let bed = ui.cursorBed;
      let plot = ui.cursorPlot + dp;
      if (plot < 0 || plot >= plots) {
        bed = (bed + db + beds) % beds;
        plot = Math.max(0, Math.min(plots - 1, plot));
      }
      if (db !== 0) bed = (bed + db + beds) % beds;
      ui.cursorBed = bed;
      ui.cursorPlot = plot;
      const r = layout.beds[bed].plots[plot];
      ui.hoverBed = bed;
      ui.hoverPlot = plot;
      ui.mouse.x = r.x + r.w / 2;
      ui.mouse.y = r.y + r.h / 2;
      return;
    }
    if (key === 'enter') {
      applyTool(garden, ui.cursorBed, ui.cursorPlot, play);
    }
  });

  return ui;
}
