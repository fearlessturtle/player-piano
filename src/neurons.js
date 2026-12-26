import * as THREE from 'three';
import data from './neurons.json';
import { damp, v3 } from './kit.js';
import { SONATA } from './music.js';

// Two networks from NeuroScope (python -m neuroscope piano). Both are simulated, no living cell is in them.
//   data.takes, data.sleep   a simulated culture that learned four bars, and its last sleep
//   data.composer            a recurrent neural network, written from scratch, that learned the whole roll
const BEAT = 60 / 55, STEP = BEAT / 3, BAR = 12;

// ── what the culture played, before its lessons and after them
export function cells(when) {
  const notes = data.takes[when].map((f) => ({ t: f.time_s, d: STEP * 0.95, m: data.keys[f.key], v: 0.42, h: 'R', f: [1, 2, 4][f.step % 3], spikes: f.spikes }));
  return { id: 'cells', when, notes, length: data.takes[when].length * STEP + 1.6 };
}

// ── the artificial network composes. It starts where the sonata ends, and draws every note from its own guesses.
//    It dreams a while before anyone hears it: the music opens at a bar with a melody, away from the first chord.
const AHEAD = 24, OPENING = SONATA.notes.filter((n) => n.h === 'L' && n.t < 0.01).map((n) => n.m).sort((a, b) => a - b);
export function compose(bars = 16, freedom = 1.5, random = Math.random) {
  const { hand, bass, tune, last, weights: w } = data.composer, parts = [hand, bass, tune], heads = ['hand', 'bass', 'tune'];
  let state = w.bias.map(() => 0), before = last;
  let music = [];
  for (let t = 0; t < (bars + AHEAD) * BAR; t++) {
    const on = []; // the inputs that are 1: the last word of every part, and the place in the bar
    let at = 0;
    parts.forEach((p, i) => { on.push(at + before[i]); at += p.length; });
    on.push(at + (t % BAR));
    state = w.bias.map((b, j) => { let x = b; for (const i of on) x += w.in[i][j]; for (let i = 0; i < state.length; i++) x += state[i] * w.again[i][j]; return Math.tanh(x); });
    before = heads.map((h) => {
      const x = w[`${h}_bias`].map((b, j) => state.reduce((sum, s, i) => sum + s * w[`${h}_out`][i][j], b) / freedom), most = Math.max(...x), p = x.map((v) => Math.exp(v - most));
      let left = random() * p.reduce((a, b) => a + b), k = 0;
      while (k < p.length - 1 && (left -= p[k]) > 0) k++;
      return k;
    });
    music.push(before);
  }
  const chordAt = (t) => { while (t > 0 && !bass[music[t][1]].length) t--; return music[t][1]; }, home = bass.findIndex((c) => c.length && String(c) === String(OPENING));
  const starts = Array.from({ length: AHEAD - 1 }, (_, b) => (b + 1) * BAR), sings = (t) => tune[music[t][2]] > 0, away = (t) => chordAt(t) !== home;
  const from = starts.find((t) => sings(t) && away(t)) ?? starts.find(away) ?? BAR, chord = chordAt(from);
  music = music.slice(from, from + bars * BAR);
  music[0] = [music[0][0], chord, music[0][2]];
  const notes = [], sung = [];
  const until = (i, t) => { let e = t + 1; while (e < music.length && [].concat(parts[i][music[e][i]]).every((m) => !m)) e++; return (e - t) * STEP; };
  music.forEach(([, b, s], t) => {
    const chord = bass[b];
    chord.forEach((m, k) => notes.push({ t: t * STEP, d: until(1, t) * 0.97, m, v: 0.44, h: 'L', f: k === 0 ? 5 : k === chord.length - 1 ? 1 : 2 }));
    if (tune[s]) sung.push({ t: t * STEP, d: Math.min(until(2, t), 3 * BEAT) * 0.95, m: tune[s], v: 0.5, h: 'R', f: 5 });
  });
  music.forEach(([h], t) => {
    const n = { t: t * STEP, d: STEP * 1.08, m: hand[h], v: t % 3 ? 0.27 : 0.31, h: 'R', f: [1, 2, 4][t % 3] };
    if (!sung.some((s) => s.m === n.m && n.t >= s.t - 0.01 && n.t < s.t + s.d)) notes.push(n);
  });
  return { id: 'dream', notes: [...notes, ...sung].sort((a, b) => a.t - b.t), length: bars * BAR * STEP };
}

// ── the culture under its glass bell, on the lid of the piano. When it does not play, it sleeps:
//    all cells are dark and then glow together, about once a second. These are the slow waves of data.sleep.
const COUNT = data.takes.after[0].spikes.length, NIGHT = data.sleep.at(-1).time_s + 1;
export function buildNeurons(scene, place = v3(0.34, 1.294, -0.23)) {
  const jar = new THREE.Group();
  jar.position.copy(place);
  const wood = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.022, 40).translate(0, 0.011, 0), new THREE.MeshStandardMaterial({ color: '#2a120c', roughness: 0.45 }));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.004, 10, 48).rotateX(Math.PI / 2).translate(0, 0.024, 0), new THREE.MeshStandardMaterial({ color: '#b98a4a', metalness: 0.9, roughness: 0.35 }));
  const bell = [[0.092, 0.022], [0.092, 0.15], [0.086, 0.19], [0.068, 0.222], [0.04, 0.24], [0.012, 0.246], [0, 0.246]].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(bell).getPoints(28), 48), new THREE.MeshStandardMaterial({ color: '#bfe2ff', transparent: true, opacity: 0.13, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 }));
  glass.renderOrder = 6;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.011, 16, 12).translate(0, 0.256, 0), glass.material);
  wood.castShadow = true;

  // the cells: an even cloud, always the same one
  const at = Array.from({ length: COUNT }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / COUNT, r = Math.sqrt(1 - y * y), a = i * 2.39996, far = 0.62 + 0.38 * ((i * 0.618) % 1);
    return v3(Math.cos(a) * r * 0.066 * far, 0.125 + y * 0.078 * far, Math.sin(a) * r * 0.066 * far);
  });
  const glow = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, ...o });
  const body = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), glow({}), COUNT);
  // their threads: each cell reaches for its three nearest neighbours, in a slight curve
  const points = [], owner = [];
  at.forEach((p, i) => {
    const near = at.map((q, j) => [p.distanceTo(q), j]).sort((a, b) => a[0] - b[0]).slice(1, 4);
    for (const [, j] of near) {
      const q = at[j], mid = p.clone().lerp(q, 0.5).add(v3(((i * 7 + j) % 5) - 2, ((i + j * 3) % 5) - 2, ((i * 3 + j * 5) % 5) - 2).multiplyScalar(0.0035)), c = new THREE.QuadraticBezierCurve3(p, mid, q).getPoints(6);
      for (let k = 0; k < 6; k++) { points.push(c[k], c[k + 1]); owner.push([i, j, k / 6], [i, j, (k + 1) / 6]); }
    }
  });
  const web = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), glow({ vertexColors: true })), paint = new Float32Array(points.length * 3);
  web.geometry.setAttribute('color', new THREE.BufferAttribute(paint, 3));
  jar.add(wood, rim, glass, knob, web, body);
  scene.add(jar);

  const hot = new Float32Array(COUNT), M = new THREE.Matrix4(), tint = new THREE.Color(), SLEEP = new THREE.Color('#2f7fe6'), WAKE = new THREE.Color('#ff8a3a'), DARK = new THREE.Color('#0a1a34');
  body.setColorAt(0, tint);
  let step = -1, awake = 0, wave = -1;
  const fire = (spikes, k) => { for (let i = 0; i < COUNT; i++) hot[i] = Math.min(0.9, hot[i] + spikes[i] * k); };
  return {
    jar, glass,
    update(dt, time, roll, pos) {
      const plays = roll?.id === 'cells';
      awake = damp(awake, plays ? 1 : 0, plays ? 4 : 0.8, dt);
      if (plays) {
        const n = roll.notes.findLastIndex((x) => x.t <= pos);
        if (n >= 0 && n !== step) fire(roll.notes[n].spikes, 0.2);
        step = n;
      } else {
        const t = time % NIGHT, n = data.sleep.findLastIndex((f) => f.time_s <= t);
        if (n >= 0 && n !== wave) fire(data.sleep[n].spikes, 0.16);
        wave = n; step = -1;
      }
      const fade = Math.exp(-dt * (plays ? 5.5 : 3.2));
      for (let i = 0; i < COUNT; i++) {
        hot[i] *= fade;
        const size = 0.0058 + 0.0042 * hot[i];
        M.makeScale(size, size, size).setPosition(at[i]);
        body.setMatrixAt(i, M);
        body.setColorAt(i, tint.copy(SLEEP).lerp(WAKE, awake).multiplyScalar(0.16 + 1.15 * hot[i]));
      }
      owner.forEach(([i, j, s], k) => { tint.copy(SLEEP).lerp(WAKE, awake * 0.8).multiplyScalar((0.75 - 0.45 * awake) * (hot[i] * (1 - s) + hot[j] * s)).add(DARK); paint.set([tint.r, tint.g, tint.b], k * 3); });
      body.instanceMatrix.needsUpdate = body.instanceColor.needsUpdate = web.geometry.attributes.color.needsUpdate = true;
    },
  };
}
