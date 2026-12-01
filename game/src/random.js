// A tiny seeded RNG (mulberry32) so a day's weather and a posed scene are
// repeatable: the same day number always rolls the same weather.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one entry from a weighted table {key: chance} with the given RNG. */
export function weightedPick(rng, table) {
  let roll = rng();
  for (const [key, chance] of Object.entries(table)) {
    roll -= chance;
    if (roll <= 0) return key;
  }
  return Object.keys(table)[0];
}
