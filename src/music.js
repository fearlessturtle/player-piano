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

// B# is the C above it
const pitch = (s) => (s.startsWith('B#') ? num('C' + (+s.at(-1) + 1)) : num(s));
function sonata() {
  const beat = 60 / 55, notes = [];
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
      notes.push({ t: t0 + t, d: beat * 0.36, m, v: 0.27 + (i === 0 ? 0.04 : 0) + 0.02 * Math.sin(bar * 3 + q), h: 'R', f: [1, 2, 4][i] });
    }));
    for (const [p, at, len] of melody) notes.push({ t: t0 + at * beat, d: len * beat * 0.95, m: pitch(p), v: 0.52, h: 'R', f: 5 });
  });
  return { id: 'sonata', notes: notes.sort((a, b) => a.t - b.t), length: BARS.length * 4 * beat };
}
export const SONATA = sonata();

// The same music as the network reads it, twelve steps to a bar: [note of the triplets, new bass chord, new note of the melody], 0 for nothing new.
export const SCORE = BARS.flatMap(([bass, triplets, melody]) => {
  const steps = triplets.replaceAll('|', ' ').split(' ').map((s) => [pitch(s), [], 0]);
  let b = 0;
  for (const [chord, beats] of bass) { steps[b * 3][1] = chord.split(' ').map(pitch); b += beats; }
  for (const [p, at] of melody) steps[Math.floor(at * 3)][2] = pitch(p);
  return steps;
});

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
    const b = Math.floor(n.t / bar + 1e-6); // the first bar changes completely, so that the difference is heard at once
    if (n.h !== 'R' || (b && dice[i * 2] / 2 ** 32 > 0.55)) return n;
    const others = [...bars.get(b)].filter((m) => b || m !== n.m);
    return { ...n, m: others[dice[i * 2 + 1] % others.length] };
  }) };
}

// ── The other side of a roll: the same holes, read from the end.
export const turnOver = ({ notes, length }) => ({ id: 'back', length, notes: notes.map((n) => ({ ...n, t: Math.max(0, length - n.t - n.d) })).sort((a, b) => a.t - b.t) });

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
