// Boot and the game loop: a fresh garden (or a posed ?scene= one for
// screenshots), input wired to it, and one frame a tick. The garden and
// its actions are exposed on window.__game so a play-test can drive the
// real game through the page.
import { CANVAS_H, CANVAS_W } from './config.js';
import { createGarden, endDay, resetGarden } from './garden.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { poseScene } from './scenes.js';
import { isMuted, playSound, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
let garden;
let ui;
if (scene) {
  const posed = poseScene(scene);
  garden = posed.garden;
  ui = {
    mouse: posed.mouse,
    hoverBed: posed.hoverBed,
    hoverPlot: posed.hoverPlot,
    cursorBed: posed.hoverBed >= 0 ? posed.hoverBed : 0,
    cursorPlot: posed.hoverPlot >= 0 ? posed.hoverPlot : 0,
    useKeyboardCursor: false,
  };
} else {
  garden = createGarden();
  ui = attachInput(canvas, garden, {
    play: playSound,
    endDay: () => { endDay(garden); playSound('day'); },
    // Reset by replacing the garden's contents, not the object: the input
    // handlers and window.__game both hold this same object.
    reset: () => { Object.assign(garden, resetGarden()); },
    toggleMute: () => toggleMute(),
  });
  // A posed scene never wires input, so only the live game gets it.
  window.__game = {
    garden,
    ui,
    endDay: () => endDay(garden),
    reset: () => { Object.assign(garden, resetGarden()); },
    muted: () => isMuted(),
  };
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  for (const s of garden.sparkles) s.t += dt * 1.4;
  garden.sparkles = garden.sparkles.filter((s) => s.t < 1);
  render(ctx, garden, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
