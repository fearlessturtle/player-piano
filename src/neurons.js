import * as THREE from 'three';
import data from './neurons.json';
import { damp, v3 } from './kit.js';
import { STEP } from './composer.js';

// neurons.json holds two networks from NeuroScope (python -m neuroscope piano). Both are simulated, no living cell is in them.
//   takes, sleep   a simulated culture that learned four bars, and its last sleep: this file
//   composer       a recurrent neural network, written from scratch, that learned the whole roll: composer.js

// ── what the culture played, before its lessons and after them
export function cells(when) {
  const notes = data.takes[when].map((f) => ({ t: f.time_s, d: STEP * 0.95, m: data.keys[f.key], v: 0.42, h: 'R', f: [1, 2, 4][f.step % 3], spikes: f.spikes }));
  return { id: 'cells', when, notes, length: data.takes[when].length * STEP + 1.6 };
}

// ── the culture under its glass bell, on the lid of the piano. When it does not play, it sleeps:
//    all cells are dark and then glow together, about once a second. These are the slow waves of data.sleep.
export const COUNT = data.takes.after[0].spikes.length, NIGHT = data.sleep.at(-1).time_s + 1;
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
  const spikes = []; // the last ones, for the screen
  const fire = (counts, k, time, awake) => { spikes.push({ time, counts, awake }); if (spikes.length > 90) spikes.shift(); for (let i = 0; i < COUNT; i++) hot[i] = Math.min(0.9, hot[i] + counts[i] * k); };
  return {
    jar, glass, spikes,
    update(dt, time, roll, pos) {
      const plays = roll?.id === 'cells';
      awake = damp(awake, plays ? 1 : 0, plays ? 4 : 0.8, dt);
      if (plays) {
        const n = roll.notes.findLastIndex((x) => x.t <= pos);
        if (n >= 0 && n !== step) fire(roll.notes[n].spikes, 0.2, time, true);
        step = n;
      } else {
        const t = time % NIGHT, n = data.sleep.findLastIndex((f) => f.time_s <= t);
        if (n >= 0 && n !== wave) fire(data.sleep[n].spikes, 0.16, time);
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
