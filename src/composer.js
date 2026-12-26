import data from './neurons.json';
import { SCORE } from './music.js';

// The artificial neural network that composes: 40 recurrent cells, written from scratch in NeuroScope and trained there on the sonata.
// Every value here is computed in the browser. `trace` keeps them all, so that the screen can show what the network really does.
export const BEAT = 60 / 55, STEP = BEAT / 3, BAR = 12;
const { hand, bass, tune, last, weights: w } = data.composer;
export const PARTS = [hand, bass, tune]; // what each part can play. The first word of the bass and of the tune is "nothing new"
const HEADS = ['hand', 'bass', 'tune'], STARTS = [0, hand.length, hand.length + bass.length, hand.length + bass.length + tune.length];
export const CELLS = w.bias.length, INPUTS = STARTS[3] + BAR;
export const silent = new Set(); // cells that the visitor has switched off

const softmax = (x) => { const most = Math.max(...x), p = x.map((v) => Math.exp(v - most)), sum = p.reduce((a, b) => a + b); return p.map((v) => v / sum); };
export const best = (p) => p.indexOf(Math.max(...p));

// One step: the last words and the place in the bar go in, the state changes, and three guesses about the next words come out.
export function think(state, words, place) {
  const on = words.flatMap((k, i) => (k < 0 ? [] : [STARTS[i] + k])).concat(STARTS[3] + (place % BAR));
  const next = w.bias.map((b, j) => {
    if (silent.has(j)) return 0;
    let x = b;
    for (const i of on) x += w.in[i][j];
    for (let i = 0; i < CELLS; i++) x += state[i] * w.again[i][j];
    return Math.tanh(x);
  });
  return { on, state: next, guess: HEADS.map((h) => softmax(w[`${h}_bias`].map((b, j) => next.reduce((sum, s, i) => sum + s * w[`${h}_out`][i][j], b)))) };
}
// how strongly an input speaks to a cell, and a cell to a word
export const intoCell = (input, cell) => w.in[input][cell];
export const outOfCell = (cell, part, word) => w[`${HEADS[part]}_out`][cell][word];

// ── composing: it draws every word from its own guesses, and hears what it drew
function dreamOn(before, count, place, freedom = 1.5, random = Math.random) {
  const trace = [];
  let { state, words } = before;
  for (let i = 0; i < count; i++) {
    const t = think(state, words, place + i);
    words = t.guess.map((p) => {
      const q = p.map((v) => v ** (1 / freedom));
      let left = random() * q.reduce((a, b) => a + b), k = 0;
      while (k < q.length - 1 && (left -= q[k]) > 0) k++;
      return k;
    });
    state = t.state;
    trace.push({ ...t, words });
  }
  return trace;
}
function roll(trace) {
  const notes = [], sung = [], until = (i, t) => { let e = t + 1; while (e < trace.length && !trace[e].words[i]) e++; return (e - t) * STEP; };
  trace.forEach(({ words: [, b, s] }, t) => {
    const chord = bass[b];
    chord.forEach((m, k) => notes.push({ t: t * STEP, d: until(1, t) * 0.97, m, v: 0.44, h: 'L', f: k === 0 ? 5 : k === chord.length - 1 ? 1 : 2 }));
    if (tune[s]) sung.push({ t: t * STEP, d: Math.min(until(2, t), 3 * BEAT) * 0.95, m: tune[s], v: 0.5, h: 'R', f: 5 });
  });
  trace.forEach(({ words: [h] }, t) => {
    const n = { t: t * STEP, d: STEP * 1.08, m: hand[h], v: t % 3 ? 0.27 : 0.31, h: 'R', f: [1, 2, 4][t % 3] };
    if (!sung.some((s) => s.m === n.m && n.t >= s.t - 0.01 && n.t < s.t + s.d)) notes.push(n);
  });
  return { id: 'dream', trace, notes: [...notes, ...sung].sort((a, b) => a.t - b.t), length: trace.length * STEP };
}
// It starts where the sonata ends, and dreams a while before anyone hears it: the music opens at a bar with a melody, away from the first chord.
const AHEAD = 24;
export function compose(bars = 16, freedom, random) {
  const all = dreamOn({ state: w.bias.map(() => 0), words: last }, (bars + AHEAD) * BAR, 0, freedom, random);
  const chordAt = (t) => { while (t > 0 && !all[t].words[1]) t--; return all[t].words[1]; }, home = SCORE[0][1];
  const starts = Array.from({ length: AHEAD - 1 }, (_, b) => (b + 1) * BAR), sings = (t) => all[t].words[2] > 0, away = (t) => chordAt(t) !== bass.findIndex((c) => String(c) === String(home));
  const from = starts.find((t) => sings(t) && away(t)) ?? starts.find(away) ?? BAR, trace = all.slice(from, from + bars * BAR), first = trace[0].words;
  trace[0] = { ...trace[0], words: [first[0], chordAt(from), first[2]] };
  return roll(trace);
}
// The same dream up to a step, and a new one after it: what a cell that fell silent changes can be heard.
export const dreamAnew = ({ trace }, step) => ({ ...roll([...trace.slice(0, step + 1), ...dreamOn(trace[step], trace.length - step - 1, step + 1)]), from: step });

// ── listening: any other roll as words. What the network has no word for, it does not hear
const same = (list, chord) => list.findIndex((c) => String(c) === String(chord));
function wordsOf(r) {
  if (r.id === 'sonata') return SCORE.map(([h, b, s]) => [hand.indexOf(h), same(bass, b), tune.indexOf(s)]);
  const steps = Array.from({ length: Math.max(1, Math.round(r.length / STEP)) }, () => [0, [], 0]);
  for (const n of r.notes) { const s = steps[Math.round(n.t / STEP)]; if (!s) continue; if (n.h === 'L') s[1].push(n.m); else s[n.f === 5 ? 2 : 0] = n.m; }
  return steps.map(([h, b, s]) => [hand.indexOf(h), same(bass, b.sort((x, y) => x - y)), tune.indexOf(s)]);
}
// each entry: what it expected, before it heard the words that came
export function listen(r) {
  const words = wordsOf(r);
  let state = w.bias.map(() => 0), before = last, trace;
  for (let turn = 0; turn < 2; turn++) trace = words.map((now, t) => { const s = think(state, before, t); state = s.state; before = now; return { ...s, words: now }; });
  return trace;
}
export const heardKey = (m) => (hand.includes(m) ? [hand.indexOf(m), 0, 0] : tune.includes(m) ? [-1, 0, tune.indexOf(m)] : [-1, 0, 0]);
