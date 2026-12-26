// Music as data. A roll is { notes, length, letters? }, and a note is
// { t: second, d: seconds, m: MIDI number, v: 0..1, h: 'L' or 'R', f: finger 1..5 }.

const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const num = (s) => {
  const [, l, a, o] = /^([A-G])([#b]?)(\d)$/.exec(s);
  return 12 * (+o + 1) + STEP[l] + (a === '#' ? 1 : a === 'b' ? -1 : 0);
};

// ── What she plays: the opening of Beethoven's sonata op. 27 no. 2, led back
//    into its own first bar, so that it never ends.
//    A bar is [bass notes with their beats], [four triplets], [melody].
const BARS = [
  [[['C#2 C#3', 4]], 'G#3 C#4 E4|G#3 C#4 E4|G#3 C#4 E4|G#3 C#4 E4', []],
  [[['B1 B2', 4]], 'G#3 C#4 E4|G#3 C#4 E4|G#3 C#4 E4|G#3 C#4 E4', []],
  [[['A1 A2', 2], ['F#1 F#2', 2]], 'A3 C#4 E4|A3 C#4 E4|A3 D4 F#4|A3 D4 F#4', []],
  [[['G#1 G#2', 2], ['G#1 G#2', 2]], 'G#3 B#3 F#4|G#3 C#4 E4|G#3 C#4 D#4|F#3 B#3 D#4', []],
  [[['C#2 G#2 C#3', 4]], 'E3 G#3 C#4|G#3 C#4 E4|G#3 C#4 E4|G#3 C#4 E4', [['G#4', 3, 0.75], ['G#4', 3.75, 0.25]]],
  [[['B#1 G#2 B#2', 4]], 'G#3 D#4 F#4|G#3 D#4 F#4|G#3 D#4 F#4|G#3 D#4 F#4', [['G#4', 0, 3], ['G#4', 3, 0.75], ['G#4', 3.75, 0.25]]],
  [[['C#2 C#3', 2], ['F#1 F#2', 2]], 'G#3 C#4 E4|G#3 C#4 E4|A3 C#4 F#4|A3 C#4 F#4', [['G#4', 0, 2], ['A4', 2, 2]]],
  [[['B1 B2', 2], ['B1 B2', 2]], 'G#3 B3 E4|G#3 B3 E4|A3 B3 D#4|A3 B3 D#4', [['G#4', 0, 2], ['F#4', 2, 1], ['B4', 3, 1]]],
  [[['E2 E3', 4]], 'G#3 B3 E4|G#3 B3 E4|G#3 B3 E4|G#3 B3 E4', [['E4', 0, 2]]],
  // the way back, which is not Beethoven's
  [[['A1 A2', 2], ['F#1 F#2', 2]], 'A3 C#4 E4|A3 C#4 E4|A3 C#4 F#4|A3 C#4 F#4', [['A4', 2, 2]]],
  [[['G#1 G#2', 4]], 'G#3 C#4 E4|G#3 C#4 E4|F#3 B#3 D#4|F#3 B#3 D#4', [['G#4', 0, 2], ['F#4', 2, 2]]],
  [[['C#2 C#3', 4]], 'G#3 C#4 E4|G#3 C#4 E4|G#3 C#4 E4|G#3 C#4 E4', [['E4', 0, 3]]],
];

function sonata() {
  const beat = 60 / 55, notes = [];
  // B# is the C above it
  const pitch = (s) => (s.startsWith('B#') ? num('C' + (+s.at(-1) + 1)) : num(s));
  BARS.forEach(([bass, triplets, melody], bar) => {
    const t0 = bar * 4 * beat;
    let b = 0;
    for (const [chord, beats] of bass) {
      const ps = chord.split(' ').map(pitch);
      ps.forEach((m, i) => notes.push({ t: t0 + b * beat, d: beats * beat * 0.97, m, v: 0.46, h: 'L', f: i === 0 ? 5 : i === ps.length - 1 ? 1 : 2 }));
      b += beats;
    }
    triplets.split('|').forEach((g, q) => g.split(' ').forEach((s, i) => {
      const m = pitch(s), t = (q + i / 3) * beat;
      if (melody.some(([p, at, len]) => pitch(p) === m && t >= at * beat - 0.01 && t < (at + len) * beat)) return;
      notes.push({ t: t0 + t, d: beat * 0.36, m, v: 0.27 + (i === 0 ? 0.04 : 0) + 0.02 * Math.sin(bar * 3 + q), h: 'R', f: i + 1 });
    }));
    for (const [p, at, len] of melody) notes.push({ t: t0 + at * beat, d: len * beat * 0.95, m: pitch(p), v: 0.52, h: 'R', f: 5 });
  });
  return { id: 'sonata', notes: notes.sort((a, b) => a.t - b.t), length: BARS.length * 4 * beat };
}
export const SONATA = sonata();

// ── A word as a roll. Every letter is its seven bits of ASCII. A 1 is a hole
//    and sounds, a 0 is paper and is silent. The chord under it moves on with every letter.
const CHORDS = [
  ['C#2', 'C#3', 'G#3', 'C#4', 'E4', 'G#4', 'C#5'],
  ['A1', 'A2', 'E3', 'C#4', 'E4', 'A4', 'C#5'],
  ['F#1', 'F#2', 'C#3', 'A3', 'C#4', 'F#4', 'A4'],
  ['G#1', 'G#2', 'D#3', 'C4', 'D#4', 'F#4', 'G#4'],
  ['C#2', 'C#3', 'G#3', 'C#4', 'E4', 'G#4', 'E5'],
  ['E2', 'E3', 'B3', 'E4', 'G#4', 'B4', 'E5'],
  ['D2', 'D3', 'A3', 'D4', 'F#4', 'A4', 'D5'],
  ['G#1', 'G#2', 'F#3', 'C4', 'D#4', 'G#4', 'C5'],
].map((c) => c.map(num));
const HAND = [['L', 5], ['L', 1], ['R', 1], ['R', 2], ['R', 3], ['R', 4], ['R', 5]];
export const SLOT = 0.17;

export const bits = (ch) => [6, 5, 4, 3, 2, 1, 0].map((b) => (ch.charCodeAt(0) >> b) & 1);
export const plain = (word) => word.replace(/ı/g, 'i').normalize('NFD').replace(/[^\x20-\x7e]/g, '');

export function punch(word) {
  const letters = [...plain(word)], notes = [];
  letters.forEach((ch, i) => bits(ch).forEach((on, s) => {
    if (!on) return;
    const [h, f] = HAND[s], t = (i * 8 + s) * SLOT;
    notes.push({ t, d: SLOT * (s < 2 ? 7.5 - s : Math.min(3.2, 7.8 - s)), m: CHORDS[i % 8][s], v: s === 0 ? 0.5 : 0.36 + 0.03 * s, h, f });
  }));
  // it closes on the first chord, and waits a moment before it starts over
  const end = letters.length * 8 * SLOT;
  CHORDS[0].slice(0, 6).forEach((m, s) => notes.push({ t: end + s * 0.035, d: 2.2, m, v: 0.34, h: HAND[s][0], f: HAND[s][1] }));
  return { id: 'word', word, letters, notes, length: end + 3 };
}

// ── A roll that chance may change: some notes of the right hand become another note of the same bar.
//    The dice are the ones in the visitor's own machine, and every call throws them again.
export function throwDice(roll, bar = (4 * 60) / 55) {
  const dice = crypto.getRandomValues(new Uint32Array(roll.notes.length * 2)), bars = new Map();
  for (const n of roll.notes) if (n.h === 'R') { const b = Math.floor(n.t / bar + 1e-6); if (!bars.has(b)) bars.set(b, new Set()); bars.get(b).add(n.m).add(n.m + 12); }
  return { ...roll, id: 'chance', notes: roll.notes.map((n, i) => {
    if (n.h !== 'R' || dice[i * 2] / 2 ** 32 > 0.55) return n;
    const others = [...bars.get(Math.floor(n.t / bar + 1e-6))];
    return { ...n, m: others[dice[i * 2 + 1] % others.length] };
  }) };
}

// ── The other side of a roll: the same holes, read from the end.
export const turnOver = ({ notes, length }) => ({ id: 'back', length, notes: notes.map((n) => ({ ...n, t: Math.max(0, length - n.t - n.d) })).sort((a, b) => a.t - b.t) });

// ── A dream of a roll. The piano counts what follows what in the notes it knows: which harmony comes after
//    which bass, which finger after which two, which melody note after which. Then it walks through those
//    counts at random and writes bars that nobody wrote. This is a Markov chain, the simplest kind of
//    machine that learns: it has no idea what it is doing, and that is the point.
export function dream(roll = SONATA, bars = 16, random = Math.random) {
  const beat = 60 / 55, half = 2 * beat, any = (a) => a[Math.floor(random() * a.length)];
  const learn = (list, back) => { // what came after the last `back` things
    const seen = new Map();
    list.forEach((x, i) => { const k = Array.from({ length: back }, (_, b) => list.at((i - back + b) % list.length)).join(); seen.set(k, [...(seen.get(k) ?? []), x]); });
    return seen;
  };
  // what it hears: half bars of harmony, the fingers of the triplets, and the tune
  const tune = roll.notes.filter((n) => n.f === 5 && n.h === 'R');
  const halves = Array.from({ length: Math.round(roll.length / half) }, (_, i) => {
    const here = roll.notes.filter((n) => n.t >= i * half - 0.01 && n.t < (i + 1) * half - 0.01);
    const before = roll.notes.filter((n) => n.h === 'L' && n.t <= i * half + 0.01), last = before.at(-1).t;
    const bass = before.filter((n) => Math.abs(n.t - last) < 0.01).map((n) => n.m), hand = here.filter((n) => n.h === 'R' && n.f < 5);
    return { bass, chord: [...new Set(hand.map((n) => n.m))].sort((a, b) => a - b), hand: hand.map((n) => n.f) };
  });
  const roots = halves.map((x) => x.bass[0] % 12), after = learn(halves.map((_, i) => i), 0).get('');
  const next = (root) => any(after.filter((i) => roots.at(i - 1) === root));
  const fingers = learn(halves.flatMap((x) => x.hand), 2), steps = learn(tune.map((_, i) => i), 1);
  // what it makes of it
  const notes = [], sung = [];
  let root = roots[0], f = [2, 3], at = any(Object.keys(tune).map(Number)), free = 2 * half;
  for (let i = 0; i < bars * 2; i++) {
    const t0 = i * half, ending = i > bars * 2 - 3, { bass, chord } = halves[i === 0 || ending ? 0 : next(root)];
    root = bass[0] % 12;
    bass.forEach((m, k) => notes.push({ t: t0, d: half * 0.97, m, v: 0.44, h: 'L', f: k === 0 ? 5 : k === bass.length - 1 ? 1 : 2 }));
    while (free < t0 + half - 0.01 && !ending) { // the tune goes on, bent to the harmony under it
      at = any(steps.get(String((at - 1 + tune.length) % tune.length)) ?? [at]);
      if (random() < 0.45) at = any(tune.map((_, k) => k).filter((k) => tune[k].m === tune[at].m)); // the same note, met somewhere else
      const n = tune[at], tones = [...chord, ...chord.map((m) => m + 12)].filter((m) => m > 62), m = tones.reduce((a, b) => (Math.abs(b - n.m) < Math.abs(a - n.m) ? b : a));
      sung.push({ t: free, d: n.d, m, v: 0.5, h: 'R', f: 5 });
      free += Math.max(beat / 4, Math.round((n.d / 0.95 / beat) * 4) * (beat / 4));
      if (random() < 0.18) free += beat; // it breathes, because the sonata does
      at = (at + 1) % tune.length;
    }
    for (let k = 0; k < 6; k++) {
      const finger = any(fingers.get(f.join()) ?? [1, 2, 3]);
      f = [f[1], finger];
      notes.push({ t: t0 + (k * beat) / 3, d: beat * 0.36, m: chord[Math.min(finger, chord.length) - 1], v: 0.28 + (k % 3 ? 0 : 0.04), h: 'R', f: finger });
    }
  }
  const quiet = notes.filter((n) => n.h === 'L' || !sung.some((s) => s.m === n.m && n.t >= s.t - 0.01 && n.t < s.t + s.d));
  return { id: 'dream', notes: [...quiet, ...sung].sort((a, b) => a.t - b.t), length: bars * 4 * beat };
}

// ── Any roll as a standard MIDI file, for a real piano or another program.
export function midi({ notes }) {
  const TICKS = 480, tick = (s) => Math.round(s * (55 / 60) * TICKS), out = [];
  const size = (n) => { const b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; }, four = (n) => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255];
  const events = notes.flatMap((n) => { const m = Math.round(n.m); return [[tick(n.t), 1, [0x90, m, Math.max(1, Math.min(127, Math.round(n.v * 127)))]], [Math.max(tick(n.t) + 1, tick(n.t + n.d)), 0, [0x80, m, 0]]]; });
  let now = 0;
  out.push(0, 0xff, 0x51, 3, ...four(Math.round(6e7 / 55)).slice(1));
  for (const [t, , bytes] of events.sort((a, b) => a[0] - b[0] || a[1] - b[1])) { out.push(...size(t - now), ...bytes); now = t; }
  out.push(0, 0xff, 0x2f, 0);
  return new Uint8Array([...'MThd'].map((c) => c.charCodeAt(0)).concat(four(6), [0, 0, 0, 1, TICKS >> 8, TICKS & 255], [...'MTrk'].map((c) => c.charCodeAt(0)), four(out.length), out));
}
