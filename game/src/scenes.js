// Posed, deterministic scene states for honest screenshots
// (?scene=cover | plant | harvest | autumn), built through the same
// garden the player plays in: beds, crops, moisture, coins and the
// calendar all come from real state — nothing is drawn just for a shot.
import { createGarden, endDay, plantSeed } from './garden.js';

/** Plant a crop at a bed/plot with an exact growth, moisture and wilt. */
function setCrop(garden, bed, plot, crop, growth, moisture, wilted = false) {
  // A posed scene plants more of a crop than the starter seed pouch holds,
  // so top the pouch up first: the scene is a photograph of a real garden,
  // and a plantSeed that silently fails would leave an empty plot.
  garden.seeds[crop] += 1;
  garden.selectedSeed = crop;
  plantSeed(garden, bed, plot);
  const p = garden.beds[bed].plots[plot];
  p.growth = growth;
  p.moisture = moisture;
  p.wilted = wilted;
  p.dryDays = wilted ? 2 : 0;
}

/** Grow the garden to a day by ending days with everything watered. */
function growToDay(garden, targetDay) {
  while (garden.day < targetDay) {
    for (const bed of garden.beds) {
      for (const plot of bed.plots) {
        if (plot.crop) plot.moisture = 100;
      }
    }
    endDay(garden);
  }
}

export function poseScene(scene) {
  const garden = createGarden();

  if (scene === 'cover') {
    // Spring Day 6, sunny: every stage on show, the can in hand.
    // (Days 1-7 are Spring; Day 12 would already be Summer.)
    growToDay(garden, 6);
    garden.weather = 'sunny';
    garden.coins = 86;
    garden.earned = 74;
    garden.basket = { sunpetal: 3, embercarrot: 1 };
    setCrop(garden, 0, 0, 'sunpetal', 2, 90);      // mature, gold ring
    setCrop(garden, 0, 1, 'sunpetal', 1.5, 70);    // budding
    setCrop(garden, 0, 2, 'moonberry', 1.2, 60);   // growing
    setCrop(garden, 0, 3, 'embercarrot', 0.4, 45); // sprout
    setCrop(garden, 0, 4, 'starmelon', 0, 40);     // seed
    setCrop(garden, 0, 5, 'moonberry', 3.6, 80);   // budding
    setCrop(garden, 1, 0, 'embercarrot', 3, 85);   // mature
    setCrop(garden, 1, 1, 'glowpumpkin', 2.4, 55); // growing
    setCrop(garden, 1, 2, 'sunpetal', 2, 95);      // mature
    setCrop(garden, 1, 3, 'moonberry', 0, 35);     // seed
    setCrop(garden, 1, 4, 'embercarrot', 1.8, 30); // growing
    setCrop(garden, 1, 5, 'starmelon', 4.2, 75);   // budding
    setCrop(garden, 2, 0, 'moonberry', 4, 90);     // mature
    setCrop(garden, 2, 1, 'sunpetal', 0.8, 50);    // sprout
    setCrop(garden, 2, 2, 'glowpumpkin', 4.8, 65); // budding
    setCrop(garden, 2, 3, 'embercarrot', 2.2, 20); // growing, thirsty
    setCrop(garden, 2, 4, 'starmelon', 1.5, 45);   // growing
    setCrop(garden, 2, 5, 'moonberry', 2.2, 60);   // growing
    setCrop(garden, 3, 0, 'sunpetal', 2, 88);      // mature
    setCrop(garden, 3, 1, 'moonberry', 2.8, 60);   // budding
    setCrop(garden, 3, 2, 'embercarrot', 0, 40);   // seed
    setCrop(garden, 3, 3, 'glowpumpkin', 1.2, 55); // sprout
    setCrop(garden, 3, 4, 'sunpetal', 0.8, 50);    // sprout
    setCrop(garden, 3, 5, 'embercarrot', 1.6, 45); // growing
    garden.tool = 'water';
    garden.message = 'Day 6 — Spring, sunny. The beds are full: water the thirsty plots, harvest the ripe ones.';
    return { garden, mouse: { x: 690, y: 300 }, hoverBed: 1, hoverPlot: 3 };
  }

  if (scene === 'plant') {
    // Spring Day 5: a seed packet chosen, a sprout just planted.
    growToDay(garden, 5);
    garden.weather = 'sunny';
    garden.coins = 31;
    garden.selectedSeed = 'moonberry';
    garden.tool = 'plant';
    setCrop(garden, 0, 0, 'sunpetal', 2, 80);
    setCrop(garden, 0, 1, 'embercarrot', 1.5, 60);
    setCrop(garden, 0, 2, 'moonberry', 0, 40);
    garden.beds[0].plots[2].justPlanted = 1;
    garden.sparkles.push({ bed: 0, plot: 2, kind: 'plant', t: 0.25 });
    setCrop(garden, 0, 3, 'embercarrot', 2.2, 65);
    setCrop(garden, 0, 4, 'sunpetal', 1.0, 50);
    setCrop(garden, 0, 5, 'moonberry', 0, 40);
    setCrop(garden, 1, 0, 'sunpetal', 1.2, 55);
    setCrop(garden, 1, 1, 'sunpetal', 2, 80);
    setCrop(garden, 1, 2, 'embercarrot', 0.6, 45);
    setCrop(garden, 1, 3, 'starmelon', 1.8, 60);
    setCrop(garden, 1, 4, 'moonberry', 2.6, 70);
    setCrop(garden, 1, 5, 'glowpumpkin', 0.8, 50);
    setCrop(garden, 2, 0, 'moonberry', 1.4, 55);
    setCrop(garden, 2, 2, 'sunpetal', 0.4, 40);
    garden.message = 'Planted Moonberry — water it and it will grow. Moonberries love summer soil.';
    return { garden, mouse: { x: 526, y: 148 }, hoverBed: 0, hoverPlot: 2 };
  }

  if (scene === 'harvest') {
    // Summer Day 12: ripe crops everywhere, a full basket, harvest in hand.
    // (Days 8-14 are Summer.)
    growToDay(garden, 12);
    garden.weather = 'sunny';
    garden.coins = 148;
    garden.earned = 163;
    garden.basket = { sunpetal: 5, moonberry: 3, starmelon: 1 };
    setCrop(garden, 0, 0, 'starmelon', 5, 90);
    setCrop(garden, 0, 1, 'moonberry', 4, 85);
    setCrop(garden, 0, 2, 'sunpetal', 2, 80);
    setCrop(garden, 0, 3, 'moonberry', 4, 92);
    setCrop(garden, 0, 4, 'embercarrot', 3, 75);
    setCrop(garden, 0, 5, 'starmelon', 5, 88);
    setCrop(garden, 1, 0, 'moonberry', 4, 90);
    setCrop(garden, 1, 1, 'sunpetal', 2, 70);
    setCrop(garden, 1, 2, 'starmelon', 3.8, 65);
    setCrop(garden, 1, 3, 'moonberry', 4, 95);
    setCrop(garden, 1, 4, 'sunpetal', 2, 82);
    setCrop(garden, 1, 5, 'embercarrot', 3, 78);
    setCrop(garden, 2, 0, 'starmelon', 5, 86);
    setCrop(garden, 2, 1, 'moonberry', 2.2, 60);
    setCrop(garden, 2, 2, 'sunpetal', 2, 84);
    setCrop(garden, 2, 3, 'starmelon', 5, 88);
    setCrop(garden, 2, 4, 'moonberry', 4, 90);
    setCrop(garden, 2, 5, 'embercarrot', 3, 80);
    setCrop(garden, 3, 0, 'sunpetal', 2, 85);
    setCrop(garden, 3, 1, 'starmelon', 5, 92);
    setCrop(garden, 3, 2, 'moonberry', 4, 88);
    setCrop(garden, 3, 3, 'embercarrot', 3, 82);
    setCrop(garden, 3, 4, 'sunpetal', 2, 86);
    setCrop(garden, 3, 5, 'moonberry', 2.6, 70);
    garden.tool = 'harvest';
    garden.message = 'Day 12 — Summer, sunny. The beds are bursting — harvest the ripe ones, then sell the basket.';
    return { garden, mouse: { x: 328, y: 148 }, hoverBed: 0, hoverPlot: 1 };
  }

  if (scene === 'autumn') {
    // Autumn Day 20, rainy: pumpkins and carrots, rain watering the beds.
    // (Days 15-21 are Autumn.)
    growToDay(garden, 20);
    garden.weather = 'rainy';
    garden.coins = 121;
    garden.earned = 142;
    garden.basket = { embercarrot: 2, glowpumpkin: 1 };
    setCrop(garden, 0, 0, 'glowpumpkin', 6, 100);
    setCrop(garden, 0, 1, 'embercarrot', 3, 100);
    setCrop(garden, 0, 2, 'glowpumpkin', 4.2, 100);
    setCrop(garden, 0, 3, 'embercarrot', 3, 100);
    setCrop(garden, 0, 4, 'sunpetal', 2, 100);
    setCrop(garden, 0, 5, 'glowpumpkin', 1.8, 100);
    setCrop(garden, 1, 0, 'embercarrot', 3, 100);
    setCrop(garden, 1, 1, 'glowpumpkin', 6, 100);
    setCrop(garden, 1, 2, 'moonberry', 4, 100);
    setCrop(garden, 1, 3, 'embercarrot', 1.6, 100);
    setCrop(garden, 1, 4, 'glowpumpkin', 3.6, 100);
    setCrop(garden, 2, 0, 'embercarrot', 3, 100);
    setCrop(garden, 2, 1, 'sunpetal', 1.4, 100);
    setCrop(garden, 2, 2, 'glowpumpkin', 5.4, 100);
    setCrop(garden, 2, 4, 'embercarrot', 2.4, 100);
    setCrop(garden, 2, 5, 'glowpumpkin', 3.0, 100);
    setCrop(garden, 3, 0, 'glowpumpkin', 6, 100);
    setCrop(garden, 3, 1, 'embercarrot', 3, 100);
    setCrop(garden, 3, 2, 'starmelon', 5, 100);
    setCrop(garden, 3, 3, 'moonberry', 4, 100);
    setCrop(garden, 3, 4, 'sunpetal', 2, 100);
    setCrop(garden, 3, 5, 'glowpumpkin', 2.4, 100);
    garden.tool = 'water';
    garden.message = 'Day 20 — Autumn, rainy. Rain watered every bed — pumpkins love this soil.';
    return { garden, mouse: { x: 200, y: 440 }, hoverBed: 2, hoverPlot: 0 };
  }

  return { garden, mouse: { x: -1, y: -1 }, hoverBed: -1, hoverPlot: -1 };
}
