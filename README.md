# best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Riel666/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Riel666/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sprout &amp; Season — a gardening game. Four beds, twenty-four plots, five
original crops on different schedules: Sunpetal is ready in two watered
days, Glow Pumpkin takes six. Water carries between days, dry soil wilts a
crop, rain waters every bed, and each crop pays a bonus in its favourite
season. Plant, water, harvest, sell — and earn 250 coins before the 28-day
year ends.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or run the entry program, which copies `game/` and `screenshots/` and writes the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## What it is

- **A complete garden**: 4 beds × 6 plots, crops at five visible growth
  stages (seed, sprout, growing, budding, mature), a watering can in hand,
  a seed inventory and a harvest basket, and the season's calendar on
  screen — every day of the week with its weather.
- **Real planting choices**: five crops that pay off on different
  schedules (2–6 watered days), seed prices against sell prices, and a
  season bonus — a crop planted in its season grows twice as fast and
  sells for 25% more. Water and soil moisture carry between days; a crop
  left thirsty two days running wilts until watered.
- **Feel**: planting, watering and harvesting answer at once with sparkles
  and synthesized WebAudio plucks (no audio files); a day ends cleanly
  with rain, growth and wilting reported in one line; growth is visible
  between screenshots.
- **Look**: its own palette — deep green header, cream toolbar, season
  skies — and plants recognisable at every stage, each crop with its own
  flower, root, berry, melon or pumpkin, drawn in code.

## Controls

Mouse: click a plot to use the tool in hand; click a tool, a seed packet
(+ buys one more seed) or the Sell / End Day buttons. Keyboard: E plant ·
Q water · R harvest · 1–5 select a seed · Space ends the day · arrows move
between plots, Enter uses the tool · M mutes · R restarts after the season
ends.

## Verification

`node main.ts` with `MAKEFUN_OUTPUT_DIR` set copies `game/` and
`screenshots/` and writes `dossier.json` (810,718 bytes), byte-identical
across two runs and byte-identical to a fresh `buildDossier` run over the
output. Screenshots are real renders of the game in headless Chromium at
1280x800: `1-cover.png` (137,854 bytes), `2-plant.png` (111,126 bytes),
`3-harvest.png` (157,601 bytes), `4-autumn.png` (156,625 bytes) — each under
the 256 KiB cap. A live browser play-test plants, waters, ends the day,
watches growth change (0 → 2, mature in one watered in-season day),
harvests into the basket and sells it (40 → 50 coins), with no console
errors and no network requests (only the game's own files from localhost).

## License

MIT — see LICENSE.
