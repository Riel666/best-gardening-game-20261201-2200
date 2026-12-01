// Synthesized sound, no audio files: short WebAudio plucks for planting,
// watering, harvesting, buying, selling and the end of a day. The context
// is created on the first user gesture; until then every call is a no-op,
// so headless screenshots stay silent and error-free.
let ctx = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ac.currentTime + when;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch {
    // Sound never breaks the game.
  }
}

const SOUNDS = {
  click: () => tone(660, 0.06, 'sine', 0.08),
  plant: () => { tone(392, 0.12, 'triangle', 0.12); tone(523, 0.14, 'triangle', 0.1, 0.07); },
  water: () => { tone(880, 0.08, 'sine', 0.06); tone(740, 0.1, 'sine', 0.06, 0.09); tone(620, 0.12, 'sine', 0.05, 0.18); },
  harvest: () => { tone(523, 0.1, 'triangle', 0.12); tone(659, 0.1, 'triangle', 0.12, 0.08); tone(784, 0.18, 'triangle', 0.12, 0.16); },
  buy: () => { tone(1046, 0.09, 'sine', 0.08); tone(1318, 0.12, 'sine', 0.08, 0.07); },
  sell: () => { tone(784, 0.1, 'sine', 0.1); tone(988, 0.1, 'sine', 0.1, 0.08); tone(1175, 0.2, 'sine', 0.1, 0.16); },
  day: () => { tone(330, 0.16, 'triangle', 0.1); tone(440, 0.2, 'triangle', 0.1, 0.12); },
};

export function playSound(name) {
  const fn = SOUNDS[name];
  if (fn) fn();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
