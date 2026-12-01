// The garden: the whole game state and every rule that changes it.
// Planting, watering, harvesting, the day passing, weather, seasons and the
// coin economy live here. Nothing here touches the canvas or the mouse.
import {
  BEDS_ACROSS, BEDS_DOWN, PLOTS_ACROSS, PLOTS_DOWN,
  CROP_ORDER, CROPS, GOAL_COINS, MAX_DAY, MOISTURE_DECAY, MOISTURE_GROW_MIN,
  MOISTURE_WATERED, SEASONS, SEASON_DAYS, START_COINS, WEATHER,
  WILT_AFTER_DRY_DAYS,
} from './config.js';
import { isInSeason, isMature, sellValueOf } from './crops.js';
import { mulberry32, weightedPick } from './random.js';

export const TOOLS = ['plant', 'water', 'harvest'];

/** A fresh plot: no crop, dry-ish soil, never thirsty. */
export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 30, dryDays: 0, wilted: false, justPlanted: 0 };
}

/** A fresh game: 2x2 beds of 3x2 plots, starter seeds, starter coins. */
export function createGarden() {
  const beds = [];
  for (let b = 0; b < BEDS_ACROSS * BEDS_DOWN; b++) {
    const plots = [];
    for (let p = 0; p < PLOTS_ACROSS * PLOTS_DOWN; p++) plots.push(emptyPlot());
    beds.push({ label: 'ABCD'[b], plots });
  }
  const seeds = {};
  for (const id of CROP_ORDER) seeds[id] = { sunpetal: 6, embercarrot: 4, moonberry: 3, starmelon: 2, glowpumpkin: 1 }[id];
  return {
    beds,
    day: 1,
    weather: 'sunny',
    coins: START_COINS,
    earned: 0,
    seeds,
    basket: {},
    selectedSeed: 'sunpetal',
    tool: 'plant',
    message: 'Welcome to Sprout & Season — pick a seed, plant it, and water it.',
    over: false,
    won: false,
    sparkles: [],
    dayLog: [],
  };
}

export function plotAt(garden, bedIndex, plotIndex) {
  return garden.beds[bedIndex].plots[plotIndex];
}

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / SEASON_DAYS) % 4];
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}

export function weatherLabel(garden) {
  return WEATHER[garden.weather].label;
}

/** The weather a day rolls: seeded on the day number, so it never changes. */
export function weatherForDay(day) {
  const rng = mulberry32(0x5eed + day * 97);
  const chances = {};
  for (const [key, w] of Object.entries(WEATHER)) chances[key] = w.chance;
  return weightedPick(rng, chances);
}

/** Total coins the basket would sell for today (season bonus included). */
export function basketValue(garden) {
  let total = 0;
  for (const [id, n] of Object.entries(garden.basket)) total += sellValueOf(id, garden.day) * n;
  return total;
}

export function basketCount(garden) {
  return Object.values(garden.basket).reduce((a, b) => a + b, 0);
}

function sparkle(garden, bedIndex, plotIndex, kind) {
  garden.sparkles.push({ bed: bedIndex, plot: plotIndex, kind, t: 0 });
}

// ---------------------------------------------------------------- actions

/** Plant the selected seed on an empty plot. Returns true when it planted. */
export function plantSeed(garden, bedIndex, plotIndex) {
  const plot = plotAt(garden, bedIndex, plotIndex);
  if (plot.crop) {
    garden.message = 'That plot is already planted.';
    return false;
  }
  const id = garden.selectedSeed;
  if (garden.seeds[id] <= 0) {
    garden.message = `Out of ${CROPS[id].name} seeds — buy more below.`;
    return false;
  }
  garden.seeds[id] -= 1;
  plot.crop = id;
  plot.growth = 0;
  plot.moisture = 40;
  plot.dryDays = 0;
  plot.wilted = false;
  plot.justPlanted = 1;
  sparkle(garden, bedIndex, plotIndex, 'plant');
  garden.message = `Planted ${CROPS[id].name} — water it and it will grow.`;
  return true;
}

/** Water a plot: soil to full moisture, wilt cleared. */
export function waterPlot(garden, bedIndex, plotIndex) {
  const plot = plotAt(garden, bedIndex, plotIndex);
  if (!plot.crop) {
    garden.message = 'Nothing planted here to water — plant a seed first.';
    return false;
  }
  if (plot.moisture >= MOISTURE_WATERED && !plot.wilted) {
    garden.message = 'This soil is already soaked.';
    return false;
  }
  plot.moisture = MOISTURE_WATERED;
  plot.wilted = false;
  plot.dryDays = 0;
  sparkle(garden, bedIndex, plotIndex, 'water');
  garden.message = `Watered the ${CROPS[plot.crop].name}.`;
  return true;
}

/** Harvest a mature crop into the basket. Returns true when it harvested. */
export function harvestPlot(garden, bedIndex, plotIndex) {
  const plot = plotAt(garden, bedIndex, plotIndex);
  if (!plot.crop) {
    garden.message = 'Nothing to harvest here.';
    return false;
  }
  if (!isMature(plot)) {
    garden.message = `${CROPS[plot.crop].name} is not ripe yet — give it more watered days.`;
    return false;
  }
  const id = plot.crop;
  garden.basket[id] = (garden.basket[id] ?? 0) + 1;
  sparkle(garden, bedIndex, plotIndex, 'harvest');
  garden.message = `Harvested ${CROPS[id].name}! Sell it from the basket.`;
  garden.beds[bedIndex].plots[plotIndex] = emptyPlot();
  return true;
}

/** Buy one seed of a kind, when the coins cover it. */
export function buySeed(garden, id) {
  const crop = CROPS[id];
  if (garden.coins < crop.seedPrice) {
    garden.message = `Not enough coins for ${crop.name} seeds (${crop.seedPrice} each).`;
    return false;
  }
  garden.coins -= crop.seedPrice;
  garden.seeds[id] += 1;
  garden.selectedSeed = id;
  garden.message = `Bought a ${crop.name} seed for ${crop.seedPrice} coins.`;
  return true;
}

/** Sell the whole basket at today's prices. */
export function sellBasket(garden) {
  const value = basketValue(garden);
  if (value <= 0) {
    garden.message = 'The basket is empty — harvest something ripe first.';
    return false;
  }
  garden.coins += value;
  garden.earned += value;
  garden.basket = {};
  garden.message = `Sold the harvest for ${value} coins!`;
  if (garden.earned >= GOAL_COINS) garden.won = true;
  return true;
}

// ---------------------------------------------------------------- the day

/**
 * End the day: the weather rolls, rain waters everything, watered crops
 * grow (two steps in their favourite season), dry soil dries out and a
 * crop thirsty two days running wilts. Then the day and season advance.
 */
export function endDay(garden) {
  if (garden.over) return;
  const weather = weatherForDay(garden.day + 1);
  garden.weather = weather;
  const rainy = WEATHER[weather].rain;
  const grown = [];
  const wiltedNow = [];
  for (let b = 0; b < garden.beds.length; b++) {
    for (let p = 0; p < garden.beds[b].plots.length; p++) {
      const plot = garden.beds[b].plots[p];
      plot.justPlanted = 0;
      if (!plot.crop) {
        plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY);
        continue;
      }
      if (rainy) plot.moisture = MOISTURE_WATERED;
      const watered = plot.moisture >= MOISTURE_GROW_MIN;
      if (watered) {
        const crop = CROPS[plot.crop];
        let steps = 1;
        if (isInSeason(crop, garden.day)) steps = 2;
        const before = plot.growth;
        plot.growth = Math.min(crop.days, plot.growth + steps);
        if (plot.growth > before) grown.push(CROPS[plot.crop].name);
        plot.dryDays = 0;
        plot.wilted = false;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= WILT_AFTER_DRY_DAYS && !plot.wilted) {
          plot.wilted = true;
          wiltedNow.push(CROPS[plot.crop].name);
        }
      }
      plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY);
    }
  }
  garden.day += 1;
  const season = seasonOf(garden.day);
  const bits = [];
  if (rainy) bits.push('Rain watered every bed');
  if (grown.length > 0) bits.push(`${grown.length} crop${grown.length > 1 ? 's' : ''} grew`);
  if (wiltedNow.length > 0) bits.push(`${wiltedNow.join(', ')} wilted — water them!`);
  garden.dayLog.push({ day: garden.day - 1, weather, grown: grown.length, wilted: wiltedNow.length });
  garden.message = `Day ${garden.day} — ${season.id}, ${WEATHER[weather].label}. ${bits.join(' · ') || 'A quiet day in the garden.'}`;
  if (garden.day > MAX_DAY) {
    garden.over = true;
    garden.won = garden.earned >= GOAL_COINS;
    garden.message = garden.won
      ? `Season over — ${garden.earned} coins earned. Goal reached!`
      : `Season over — ${garden.earned} of ${GOAL_COINS} coins. The garden keeps growing; press R to play again.`;
  }
}

/** Start over with a fresh garden (same starter seeds and coins). */
export function resetGarden() {
  return createGarden();
}
