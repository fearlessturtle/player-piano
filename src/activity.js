import { CELLS, INPUTS, PARTS, STEP, best, heardKey, intoCell, listen, outOfCell, silent, think } from './composer.js';
import { COUNT } from './neurons.js';
import { damp } from './kit.js';
import { t, ui } from './words.js';
import { $, el } from './ui.js';

// The screen that shows what the two networks do while the music plays. Nothing on it is made up:
// the values are the ones composer.js computes for this very note, and the spikes are the ones that neurons.js fires.
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], name = (m) => NAMES[m % 12] + (Math.floor(m / 12) - 1);
const WORD = PARTS.map((part) => part.map((w) => (Array.isArray(w) ? (w.length ? name(w[0]) : '–') : w ? name(w) : '–')));
const COLS = 5, ROW = 14.5, TOP = 30, PAST = 72;
const WARM = [255, 168, 92], COLD = [74, 160, 255];
const paint = (v, k = 1) => { const c = v < 0 ? COLD : WARM, a = Math.min(1, Math.abs(v)) * k; return `rgb(${c.map((x) => Math.round(16 + (x - 16) * a)).join()})`; };

export function buildActivity({ close, changed }) {
  const box = $('#net'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const g = el('canvas', { id: 'brain' }).getContext('2d'), past = el('canvas', { width: PAST, height: CELLS, className: 'past' }), h = past.getContext('2d'), s = el('canvas', { className: 'spikes' }).getContext('2d');
  const now = el('p', { className: 'expects' }), score = el('p', {}), off = el('p', {}), all = el('button', { type: 'button', className: 'all', onclick: () => { silent.clear(); touched(); } }), stage = el('div', { className: 'stage' }, g.canvas);
  const cells = Array.from({ length: CELLS }, (_, i) => el('button', { type: 'button', onclick: () => { if (!silent.delete(i)) silent.add(i); touched(); }, onpointerenter: () => { over = i; }, onpointerleave: () => { over = -1; }, onfocus: () => { over = i; }, onblur: () => { over = -1; } }));
  stage.append(...cells);
  let heard = null, roll, trace = [], step = -1, over = -1, shown = new Float32Array(CELLS), size = [0, 0], live = null, hits = [];
  const texts = {};
  const part = (key, ...nodes) => [texts[key] = el('h3'), texts[`${key}Note`] = el('p', { className: 'small' }), ...nodes];
  box.replaceChildren(el('button', { className: 'shut', onclick: close }), el('h2'), texts.lead = el('p', { className: 'small' }), stage, now, score, el('div', { className: 'silence' }, off, all), ...part('past', past), ...part('cells', s.canvas));

  function write() {
    box.querySelector('.shut').textContent = t(ui.close);
    box.querySelector('h2').textContent = t(ui.net.title);
    for (const k of ['lead', 'past', 'pastNote', 'cells', 'cellsNote']) texts[k].textContent = t(ui.net[k]);
    all.textContent = t(ui.net.wake);
    count();
  }
  function count() {
    off.textContent = t(ui.net.silent(silent.size));
    all.hidden = !silent.size;
    cells.forEach((b, i) => { b.setAttribute('aria-pressed', silent.has(i)); b.setAttribute('aria-label', t(ui.net.cell(i + 1))); });
  }
  function touched() { count(); const next = changed(step); if (next === roll) trace = roll.trace ?? listen(roll); }
  function note(e) { // one more column of the past
    h.globalCompositeOperation = 'copy'; h.drawImage(past, -1, 0); h.globalCompositeOperation = 'source-over';
    e.state.forEach((v, i) => { h.fillStyle = silent.has(i) ? '#000' : paint(v); h.fillRect(PAST - 1, i, 1, 1); });
    const p = e.guess[0], k = best(p), real = e.words[0];
    now.textContent = t(ui.net.expects(WORD[0][k], Math.round(p[k] * 100), real < 0 ? null : WORD[0][real]));
    if (real >= 0) { hits.push(k === real); if (hits.length > 48) hits.shift(); }
    score.textContent = hits.length > 3 ? t(ui.net.score(hits.filter(Boolean).length, hits.length)) : '';
  }
  // the visitor plays: the network hears every key, and expects the next one
  function key(m) {
    const words = heardKey(m);
    live ??= { state: shown.map((v) => v), n: 0, guess: null };
    const before = live.guess, e = think([...live.state], words, live.n++);
    if (before) note({ ...e, guess: before, words });
    Object.assign(live, { state: e.state, guess: e.guess });
    heard = { ...e, words };
  }

  function draw(dt, spikes, time) {
    const e = live ? heard : trace[step], w = stage.clientWidth, high = Math.ceil(TOP + PARTS.flat().length * ROW + 44), px = Math.min(2, devicePixelRatio);
    if (size[0] !== w || size[1] !== px) {
      size = [w, px]; g.canvas.width = w * px; g.canvas.height = high * px; g.canvas.style.height = `${high}px`;
      s.canvas.width = w * px; s.canvas.height = COUNT * 4 * px; s.canvas.style.height = `${COUNT * 4}px`;
      cells.forEach((b, i) => { const [x, y] = at(i); b.style.transform = `translate(${x - 15}px, ${y - 15}px)`; });
    }
    g.setTransform(px, 0, 0, px, 0, 0); g.clearRect(0, 0, w, high);
    g.font = '15px Grenze, serif'; g.textBaseline = 'middle';
    const label = (text, x, y, color = '#b9a98f', align = 'left') => { g.fillStyle = color; g.textAlign = align; g.fillText(text, x, y); };
    [ui.net.hears, ui.net.neurons, ui.net.guesses].forEach((x, i) => label(t(x), [0, w * 0.48, w][i], 9, '#fff6e2', ['left', 'center', 'right'][i]));
    // what goes in
    const inX = w * 0.17, outX = w * 0.8, rowsIn = (i) => TOP + 6 + i * ((high - TOP - 14) / INPUTS);
    // its last words and the place in the bar
    for (let i = 0; i < INPUTS; i++) { const lit = e?.on.includes(i); g.fillStyle = lit ? '#fff6e2' : '#3a3036'; g.beginPath(); g.arc(inX, rowsIn(i), lit ? 4 : 2, 0, 7); g.fill(); }
    let first = 0;
    [...PARTS.map((p) => p.length), 12].forEach((n, k) => { label(t(ui.net.parts[k]), 0, rowsIn(first + (n - 1) / 2)); first += n; });
    if (e) for (let i = 0; i < CELLS; i++) shown[i] = calm ? e.state[i] : damp(shown[i], e.state[i], 14, dt);
    // the threads that carry most just now
    const rowOut = (k, j) => TOP + 6 + (PARTS.slice(0, k).flat().length + j) * ROW + k * 14;
    const thread = (x0, y0, x1, y1, v, focus) => { const a = Math.min(0.85, Math.abs(v) * 0.3); if (a < (focus ? 0.03 : 0.16)) return; g.strokeStyle = `rgba(${(v < 0 ? COLD : WARM).join()},${focus ? Math.max(0.35, a) : a * 0.75})`; g.lineWidth = focus ? 1.5 : 1; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, x1, y1); g.stroke(); };
    if (e) for (let i = 0; i < CELLS; i++) {
      if (silent.has(i) || (over >= 0 && over !== i)) continue;
      const [x, y] = at(i);
      for (const k of e.on) thread(inX + 5, rowsIn(k), x, y, intoCell(k, i), over === i);
      e.guess.forEach((p, k) => { const j = best(p); thread(x, y, outX - 34, rowOut(k, j), shown[i] * outOfCell(i, k, j), over === i); });
    }
    // the cells
    for (let i = 0; i < CELLS; i++) {
      const [x, y] = at(i), v = shown[i], out = silent.has(i);
      g.beginPath(); g.arc(x, y, 10, 0, 7); g.fillStyle = out ? '#000' : paint(v); g.fill();
      g.lineWidth = over === i ? 2.5 : 1; g.strokeStyle = over === i ? '#fff6e2' : out ? '#8d2a3e' : '#57494f'; g.stroke();
      if (out) { g.strokeStyle = '#c24a62'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.stroke(); }
    }
    // what it expects next
    PARTS.forEach((p, k) => p.forEach((_, j) => {
      const y = rowOut(k, j), v = e?.guess[k][j] ?? 0, real = e?.words[k] === j;
      label(WORD[k][j], outX - 6, y, real ? '#fff6e2' : '#9d8f86', 'right');
      g.fillStyle = '#251c22'; g.fillRect(outX, y - 4, w - outX, 8);
      g.fillStyle = real ? '#ffa85c' : '#4aa0ff'; g.fillRect(outX, y - 4, (w - outX) * v, 8);
    }));
    if (over >= 0 && e) label(silent.has(over) ? t(ui.net.isSilent(over + 1)) : t(ui.net.value(over + 1, shown[over].toFixed(2))), w * 0.5, high - 8, '#fff6e2', 'center');
    // the other network: every line is a cell of the culture, every mark a spike count
    s.setTransform(px, 0, 0, px, 0, 0); s.fillStyle = '#0c0a10'; s.fillRect(0, 0, w, COUNT * 4);
    for (const { time: at0, counts, awake } of spikes) { const x = w - ((time - at0) / 8) * w; if (x > 0) counts.forEach((n, i) => { if (n) { s.fillStyle = paint(awake ? 1 : -1, Math.min(1, 0.25 + n / 9)); s.fillRect(x - 2, i * 4, 2.5, 3); } }); }
  }
  const at = (i) => [size[0] * 0.48 + ((i % COLS) - (COLS - 1) / 2) * Math.min(30, size[0] * 0.08), TOP + 26 + Math.floor(i / COLS) * 46];

  return {
    write, key,
    update(dt, playing, pos, spikes, time) {
      if (box.hidden) return;
      if (!playing?.live) {
        live = null;
        if (playing && playing !== roll) { const go = roll?.id === 'dream' && playing.id === 'dream' && playing.from; roll = playing; trace = roll.trace ?? listen(roll); if (!go) { hits = []; step = -1; } }
        const i = playing ? Math.min(trace.length - 1, Math.floor(pos / STEP + 0.02)) : -1;
        if (i >= 0 && i !== step) { step = i; note(trace[i]); }
      }
      draw(dt, spikes, time);
    },
  };
}
