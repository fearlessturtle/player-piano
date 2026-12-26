import * as THREE from 'three';
import { Batch, canvas, lancet, v3 } from './kit.js';

// A small stage in the dark: a round plinth of black marble, a pointed arch, candles, and white roses that have climbed over it.
const STONE = '#504f55', BRONZE = '#6a4d2c', GOLD = '#8a6638', WAX = '#e9dcc0', BLACK = '#121013';
export const PLINTH = { r: 1.66, z: 0.2 };

const seeded = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
const lathe = (pts, n = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
const tube = (pts, r, n = 24, sides = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, sides);
// the outline of a pointed arch, as a rail
const rail = (w, h, x, y, z, r, n = 40) => { const p = lancet(THREE.Path, w, h, x, y).getPoints(6).slice(1, -1), c = new THREE.CurvePath(); for (let i = 1; i < p.length; i++) c.add(new THREE.LineCurve3(v3(p[i - 1].x, p[i - 1].y, z), v3(p[i].x, p[i].y, z))); return new THREE.TubeGeometry(c, n, r, 7); };

function marble() {
  const t = canvas(512, 256, (g, w, h) => {
    const R = seeded(5);
    g.fillStyle = '#17151a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, r = 5 + R() * 26; g.fillStyle = R() < 0.5 ? 'rgba(62,58,70,.16)' : 'rgba(4,3,6,.3)'; g.beginPath(); g.ellipse(x, y, r, r * 0.6, R() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 34; i++) { let x = R() * w, y = R() * h; g.strokeStyle = `rgba(150,146,160,${0.08 + R() * 0.16})`; g.lineWidth = 0.6 + R(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) g.lineTo(x += (R() - 0.5) * 60, y += (R() - 0.4) * 40); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 1);
  return t;
}

function rose() { // petals in rings around a tight heart, each with a lip that rolls outward
  const pos = [], idx = [], col = [], N = 6, V = 5;
  [[2, 0.09, 0.8, 1.9], [3, 0.2, 0.82, 1.35], [3, 0.33, 0.79, 1.25], [4, 0.47, 0.72, 1.0], [5, 0.62, 0.61, 0.8], [5, 0.78, 0.46, 0.76], [6, 0.94, 0.3, 0.64]].forEach(([n, r, h, wide], ring) => {
    for (let k = 0; k < n; k++) {
      const o = pos.length / 3, a = (k / n) * Math.PI * 2 + ring * 0.9, lip = 0.05 + ring * 0.026;
      for (let j = 0; j <= V; j++) for (let i = 0; i <= N; i++) {
        const u = (i / N) * 2 - 1, t = j / V, round = 1 - 0.3 * u ** 4;
        const q = a + u * wide * (0.55 + 0.45 * Math.sin(t * 1.9)), rr = r * (0.3 + 0.7 * Math.sin(t * 1.5)) * (1 + 0.1 * u) + lip * Math.max(0, t - 0.6) ** 1.5 * 4, y = h * t * round - lip * Math.max(0, t - 0.75) * 2.4;
        pos.push(Math.sin(q) * rr, y - 0.15, Math.cos(q) * rr);
        const c = 0.12 + 0.88 * t ** 1.6; col.push(0.2 + 0.68 * c, 0.13 + 0.69 * c, 0.08 + 0.64 * c);
      }
      for (let j = 0; j < V; j++) for (let i = 0; i < N; i++) { const p = o + j * (N + 1) + i, l = p + N + 1; idx.push(p, p + 1, l, l, p + 1, l + 1); }
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function leaf() {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.42, 0.15, 0.42, 0.65, 0, 1); s.bezierCurveTo(-0.42, 0.65, -0.42, 0.15, 0, 0);
  const g = new THREE.ShapeGeometry(s, 5), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.45 - (p.getY(i) - 0.4) ** 2 * 0.35);
  g.computeVertexNormals();
  return g;
}

export function buildSetting(scene) {
  const R = seeded(11), group = new THREE.Group(), stone = new Batch(), brass = new Batch(), wax = new Batch(), dark = new Batch(), flames = [];
  scene.add(group);
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), Z0 = PLINTH.z;

  // ── the plinth
  const side = new THREE.Mesh(lathe([[0, 0], [0.025, -0.008], [0.03, -0.03], [0, -0.045], [-0.02, -0.05], [-0.02, -0.235], [0.01, -0.245], [0.06, -0.262], [0.07, -0.3], [0.07, -0.42]].map(([d, y]) => [PLINTH.r + d, y]), 96), new THREE.MeshStandardMaterial({ map: marble(), roughness: 0.24, envMapIntensity: 1.3 }));
  side.position.z = Z0; side.receiveShadow = true; group.add(side);
  for (const [r, y, t] of [[PLINTH.r + 0.005, -0.05, 0.008], [PLINTH.r, -0.236, 0.01], [PLINTH.r + 0.063, -0.264, 0.006]]) brass.at(new THREE.TorusGeometry(r, t, 6, 120), GOLD, 0, y, Z0, Math.PI / 2);
  for (let i = 0; i < 54; i++) { // tracery all around it
    const a = ((i + 0.5) / 54) * Math.PI * 2;
    if (Math.cos(a) < -0.35 || Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.2) continue;
    const m = new THREE.Matrix4().makeRotationY(a).setPosition(Math.sin(a) * (PLINTH.r - 0.015), 0, Math.cos(a) * (PLINTH.r - 0.015) + Z0);
    brass.add(rail(0.17, 0.165, 0, -0.232, 0, 0.0055, 26), BRONZE, m);
    brass.add(new THREE.TorusGeometry(0.022, 0.003, 5, 14).translate(0, -0.128, 0), GOLD, m);
    if (i % 2) brass.add(box(0.007, 0.075, 0.006).translate(0, -0.185, 0), GOLD, m), brass.add(box(0.036, 0.007, 0.006).translate(0, -0.168, 0), GOLD, m);
    else brass.add(rail(0.075, 0.09, 0, -0.232, 0, 0.0035, 16), BRONZE, m);
  }
  // a medallion and her name in front
  brass.at(new THREE.TorusGeometry(0.078, 0.007, 8, 40), GOLD, 0, -0.142, Z0 + PLINTH.r - 0.01); brass.at(new THREE.TorusGeometry(0.062, 0.003, 6, 36), BRONZE, 0, -0.142, Z0 + PLINTH.r - 0.01);
  brass.at(box(0.012, 0.09, 0.01), GOLD, 0, -0.142, Z0 + PLINTH.r - 0.01); brass.at(box(0.054, 0.012, 0.01), GOLD, 0, -0.127, Z0 + PLINTH.r - 0.01);
  for (const s of [-1, 1]) for (const [dy, k] of [[0.02, 1], [-0.03, -1]]) brass.add(tube([v3(s * 0.085, -0.142 + dy, PLINTH.r - 0.012), v3(s * 0.15, -0.142 + dy + k * 0.035, PLINTH.r - 0.016), v3(s * 0.22, -0.142 + dy, PLINTH.r - 0.022), v3(s * 0.19, -0.142 + dy - k * 0.018, PLINTH.r - 0.018), v3(s * 0.165, -0.142 + dy + k * 0.004, PLINTH.r - 0.014)], 0.005).translate(0, 0, Z0), GOLD);
  const plate = canvas(512, 128, (g, w, h) => { g.fillStyle = '#0e0c10'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a37a43'; g.lineWidth = 7; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#c9a165'; g.font = "500 82px 'Grenze Gotisch Variable', serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Milena', w / 2, h / 2 + 6); });
  const name = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.085), new THREE.MeshStandardMaterial({ map: plate, roughness: 0.4, emissive: '#ffffff', emissiveMap: plate, emissiveIntensity: 0.22 }));
  name.position.set(0, -0.325, Z0 + PLINTH.r + 0.076); group.add(name);

  // ── the arch behind the piano, and two slender towers beside it
  const Zb = -0.74;
  const pier = (x, z, h, w) => {
    stone.at(box(w * 1.7, 0.12, w * 1.7), STONE, x, 0.06, z); stone.at(box(w * 1.35, 0.05, w * 1.35), STONE, x, 0.145, z);
    stone.at(box(w, h - 0.17, w), STONE, x, 0.17 + (h - 0.17) / 2, z);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) stone.at(new THREE.CylinderGeometry(w * 0.2, w * 0.2, h - 0.17, 8), '#625f64', x + (a * w) / 2, 0.17 + (h - 0.17) / 2, z + (b * w) / 2);
    stone.at(box(w * 1.6, 0.03, w * 1.6), '#625f64', x, h, z); stone.at(box(w * 1.35, 0.025, w * 1.35), STONE, x, h - 0.03, z);
  };
  const spire = (x, y, z, w) => {
    stone.at(box(w, 0.16, w), STONE, x, y + 0.08, z);
    for (const [ax, az, ry] of [[0, 1, 0], [1, 0, 1.571], [-1, 0, -1.571]]) brass.add(rail(w * 0.6, 0.13, 0, 0, 0, 0.004, 18), BRONZE, new THREE.Matrix4().makeRotationY(ry).setPosition(x + (ax * w) / 2, y + 0.015, z + (az * w) / 2));
    stone.at(new THREE.ConeGeometry(w * 0.72, 0.22, 4), STONE, x, y + 0.27, z, 0, Math.PI / 4);
    brass.at(new THREE.SphereGeometry(0.014, 10, 8), BRONZE, x, y + 0.385, z); brass.at(new THREE.ConeGeometry(0.008, 0.05, 6), BRONZE, x, y + 0.415, z);
  };
  for (const s of [-1, 1]) {
    pier(s * 0.62, Zb, 1.3, 0.1);
    pier(s * 1.02, Zb + 0.05, 1.52, 0.1); spire(s * 1.02, 1.53, Zb + 0.05, 0.1);
  }
  for (const [w, h, r, z] of [[1.24, 1.02, 0.036, 0], [1.13, 0.955, 0.017, 0.03], [1.34, 1.075, 0.017, 0.02]]) stone.add(rail(w, h, 0, 1.3, Zb + z, r, 70), z ? '#625f64' : STONE);
  for (const s of [-1, 1]) { stone.add(rail(0.5, 0.62, s * 0.27, 1.24, Zb, 0.014, 40), '#625f64'); stone.add(rail(0.24, 0.36, s * 0.27 - 0.125, 1.2, Zb, 0.009, 26), STONE); stone.add(rail(0.24, 0.36, s * 0.27 + 0.125, 1.2, Zb, 0.009, 26), STONE); }
  stone.at(new THREE.CylinderGeometry(0.017, 0.017, 1.3, 8), '#625f64', 0, 0.95, Zb);
  for (let i = 0; i < 4; i++) stone.at(new THREE.TorusGeometry(0.062, 0.011, 6, 20), '#625f64', Math.sin(i * 1.571) * 0.066, 1.965 + Math.cos(i * 1.571) * 0.066, Zb);
  stone.at(new THREE.TorusGeometry(0.148, 0.013, 6, 36), STONE, 0, 1.965, Zb);
  brass.at(new THREE.SphereGeometry(0.03, 12, 9), BRONZE, 0, 2.38, Zb); brass.at(new THREE.ConeGeometry(0.018, 0.11, 8), BRONZE, 0, 2.45, Zb);

  // ── candles
  const candle = (x, y, z, h, r = 0.017) => {
    const g = lathe([[0, h - 0.004], [r * 0.6, h - 0.005], [r, h], [r * 1.04, h * 0.8], [r, 0], [0, 0]], 14);
    wax.at(g, WAX, x, y, z);
    for (let i = 0; i < 3; i++) { const a = R() * 6.28, l = h * (0.2 + R() * 0.4); wax.at(new THREE.CapsuleGeometry(r * 0.2, l, 3, 6), WAX, x + Math.sin(a) * r, y + h - l / 2 - 0.004, z + Math.cos(a) * r); }
    dark.at(new THREE.CylinderGeometry(0.0012, 0.0012, 0.014, 5), BLACK, x, y + h + 0.005, z);
    flames.push([x, y + h + 0.008, z, 0.75 + R() * 0.35]);
  };
  const cup = (x, y, z, k = 1) => brass.at(lathe([[0, -0.03 * k], [0.008 * k, -0.028 * k], [0.012 * k, -0.012 * k], [0.03 * k, 0], [0.034 * k, 0.007 * k], [0.02 * k, 0.005 * k], [0.02 * k, 0.018 * k], [0, 0.018 * k]], 16), GOLD, x, y, z);
  const candelabra = (x, y, z, k, high) => {
    brass.at(lathe([[0, 0], [0.062, 0], [0.06, 0.012], [0.03, 0.025], [0.014, 0.05], [0.024, 0.075], [0.012, 0.1], [0.011, 0.17], [0.022, 0.19], [0.01, 0.21], [0.009, 0.29], [0, 0.29]].map(([r, q]) => [r * k, q * k]), 18), GOLD, x, y, z);
    cup(x, y + 0.3 * k, z, k); candle(x, y + 0.31 * k, z, high * 1.1, 0.017 * k);
    for (let i = 0; i < 4; i++) {
      if (k < 0.8 && i % 2) continue;
      const a = i * 1.571 + (k < 0.8 ? 1.571 : 0.785), sx = Math.sin(a), sz = Math.cos(a), P = (r, q) => v3(x + sx * r * k, y + q * k, z + sz * r * k);
      brass.add(tube([P(0.01, 0.19), P(0.05, 0.135), P(0.1, 0.15), P(0.115, 0.205)], 0.0062 * k, 22), GOLD);
      brass.add(tube([P(0.02, 0.2), P(0.05, 0.225), P(0.07, 0.2), P(0.055, 0.182)], 0.004 * k, 14, 5), BRONZE);
      cup(x + sx * 0.115 * k, y + 0.225 * k, z + sz * 0.115 * k, k); candle(x + sx * 0.115 * k, y + 0.235 * k, z + sz * 0.115 * k, high * (0.75 + R() * 0.3), 0.016 * k);
    }
  };
  for (const s of [-1, 1]) { pier(s * 1.3, -0.42, 1.12, 0.13); candelabra(s * 1.3, 1.135, -0.42, 1.15, 0.13); }
  candelabra(-0.38, 1.294, -0.24, 0.72, 0.085);
  // a lantern and candles on the floor
  const lx = 1.12, lz = 0.62;
  brass.at(lathe([[0, 0], [0.085, 0], [0.085, 0.018], [0.07, 0.028], [0, 0.028]], 6), GOLD, lx, 0, lz); brass.at(lathe([[0.075, 0], [0.08, 0.012], [0.045, 0.06], [0.012, 0.09], [0, 0.092]], 6), GOLD, lx, 0.21, lz);
  brass.at(new THREE.TorusGeometry(0.02, 0.004, 6, 18), GOLD, lx, 0.32, lz);
  for (let i = 0; i < 6; i++) { const a = i * 1.0472; brass.at(new THREE.CylinderGeometry(0.0045, 0.0045, 0.19, 6), GOLD, lx + Math.sin(a) * 0.072, 0.12, lz + Math.cos(a) * 0.072); brass.add(rail(0.062, 0.17, 0, 0.032, 0, 0.0028, 16), BRONZE, new THREE.Matrix4().makeRotationY(a + 0.5236).setPosition(lx + Math.sin(a + 0.5236) * 0.064, 0, lz + Math.cos(a + 0.5236) * 0.064)); }
  candle(lx, 0.03, lz, 0.085, 0.022);
  for (const [x, z, h] of [[-1.4, 0.06, 0.13], [-1.47, 0.17, 0.08], [1.3, 0.14, 0.12], [1.39, 0.25, 0.07]]) { cup(x, 0.03, z, 1.2); candle(x, 0.045, z, h, 0.024); }

  // ── old books on the lid and on the floor
  const book = (x, y, z, w, d, h, ry, c) => { const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); dark.add(box(w, h * 0.16, d).translate(0, h * 0.08, 0), c, m); dark.add(box(w, h * 0.16, d).translate(0, h * 0.92, 0), c, m); dark.add(box(0.008, h, d).translate(-w / 2 + 0.004, h / 2, 0), c, m); dark.add(box(w - 0.014, h * 0.7, d - 0.012).translate(0.002, h / 2, 0), '#a08a66', m); for (const q of [-0.3, 0, 0.3]) brass.add(box(0.0035, h * 1.02, 0.006).translate(-w / 2 - 0.001, h / 2, q * d), GOLD, m); };
  book(0.34, 1.294, -0.25, 0.19, 0.25, 0.034, 1.5, '#2a1512'); book(0.345, 1.328, -0.25, 0.17, 0.23, 0.028, 1.7, '#171a24'); book(0.34, 1.356, -0.25, 0.15, 0.2, 0.024, 1.42, '#2b2013');
  book(0.98, 0, 0.86, 0.19, 0.25, 0.042, 0.5, '#2a1512'); book(0.985, 0.042, 0.86, 0.17, 0.22, 0.034, 0.8, '#1b1712');

  // ── white roses
  const vines = new Batch(), roses = [], leaves = [], E = new THREE.Euler(), Q = new THREE.Quaternion(), up = v3(0, 1, 0);
  const put = (list, p, n, s, spin) => list.push(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(up, n.normalize()).multiply(Q.setFromAxisAngle(up, spin)), v3(s, s, s)));
  const grow = (pts, count, flowers, size = 0.045) => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => v3(...p))), p = v3(), n = v3();
    vines.add(new THREE.TubeGeometry(c, 60, 0.0065, 6), '#2a2a1c');
    for (let i = 0; i < count; i++) { c.getPointAt((i + 0.5) / count, p); n.set(R() - 0.5, R() * 0.7, 0.35 + R() * 0.7); p.addScaledVector(n, 0.02); put(leaves, p.clone(), n.clone().add(v3(0, 0.2, 0)), 0.045 + R() * 0.035, R() * 6.28); }
    for (let i = 0; i < flowers; i++) { c.getPointAt(Math.min(0.99, ((i >> 1) + 0.25 + R() * 0.5 + (i % 2) * 0.14) / Math.ceil(flowers / 2)), p); n.set(R() * 0.9 - 0.45, 0.1 + R() * 0.55, 0.8); p.addScaledVector(n, 0.04); p.x += (i % 2 ? 1 : -1) * size * 0.55; put(roses, p.clone(), n.clone(), size * (0.62 + R() * 0.62), R() * 6.28); }
  };
  for (const s of [-1, 1]) {
    grow([[s * 1.1, 0, -0.6], [s * 1.04, 0.4, -0.6], [s * 1.0, 0.8, -0.6], [s * 1.08, 1.2, -0.6], [s * 0.96, 1.55, -0.62], [s * 0.7, 1.72, -0.68], [s * 0.52, 1.95, -0.7], [s * 0.3, 2.2, -0.7]], 70, 13);
    grow([[s * 1.42, 0, -0.32], [s * 1.35, 0.35, -0.31], [s * 1.22, 0.62, -0.31], [s * 1.36, 0.95, -0.31], [s * 1.25, 1.1, -0.32]], 34, 7);
    grow([[s * 1.5, 0.02, -0.2], [s * 1.44, 0.09, -0.12], [s * 1.33, 0.12, -0.18], [s * 1.2, 0.09, -0.14], [s * 1.06, 0.03, -0.12]], 30, 6, 0.055);
  }
  grow([[1.5, 0.02, 0.42], [1.38, 0.1, 0.46], [1.27, 0.08, 0.5]], 14, 4, 0.052);
  grow([[-0.62, 1.32, -0.2], [-0.72, 1.33, -0.14], [-0.78, 1.25, -0.08], [-0.8, 1.12, -0.05]], 12, 3, 0.04);
  const fill = (geo, list, material) => { const m = new THREE.InstancedMesh(geo, material, list.length); list.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); return m; };
  fill(rose(), roses, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.65, envMapIntensity: 0.6 }));
  fill(leaf(), leaves, new THREE.MeshStandardMaterial({ color: '#26301f', side: THREE.DoubleSide, roughness: 0.45, envMapIntensity: 1 }));
  const petals = [];
  for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = 0.85 + R() * 0.6; petals.push(new THREE.Matrix4().compose(v3(Math.sin(a) * r, 0.006, Z0 + Math.abs(Math.cos(a)) * r), new THREE.Quaternion().setFromEuler(E.set(-1.45 + R() * 0.25, 0, R() * 6.28, 'YXZ')), v3(0.034, 0.034, 0.034))); }
  fill(leaf(), petals, new THREE.MeshStandardMaterial({ color: '#d8ccb8', side: THREE.DoubleSide, roughness: 0.7 }));

  // ── all of it
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  group.add(stone.mesh(std({ roughness: 0.75, envMapIntensity: 0.8 })), brass.mesh(std({ roughness: 0.42, metalness: 0.7, envMapIntensity: 1.9 })), dark.mesh(std({ roughness: 0.6 })), vines.mesh(std({ roughness: 0.9 })));
  const candles = wax.mesh(std({ roughness: 0.5, emissive: '#ff9a4a', emissiveIntensity: 0.16 })); candles.castShadow = false; group.add(candles);

  // ── flames: small quads that always face the visitor
  const quad = new THREE.InstancedBufferGeometry(); quad.setIndex([0, 1, 2, 0, 2, 3]);
  quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  quad.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(flames.flat()), 4)); quad.instanceCount = flames.length;
  const fire = new THREE.Mesh(quad, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, move: { value: 1 }, lit: { value: 1 } },
    vertexShader: 'attribute vec4 at; uniform float t, move; varying vec2 p; varying float s; void main(){ p = position.xy; s = at.x * 31. + at.z * 17.; vec4 v = viewMatrix * modelMatrix * vec4(at.xyz + vec3(0., .012, 0.), 1.); v.xy += p * .085 * at.w; v.x += move * sin(t * 2.3 + s) * .002 * (p.y + 1.); v.z += .02; gl_Position = projectionMatrix * v; }',
    fragmentShader: `uniform float t, move, lit; varying vec2 p; varying float s; void main(){
      float beat = 1. + move * (.1 * sin(t * 9. + s) + .07 * sin(t * 23. + s * 2.));
      vec2 q = vec2(p.x, p.y + .1) * vec2(1., 1. / beat); float y = (q.y + .06) / .42, w = .085 * sqrt(max(0., y)) * (1. - y) * 2.6;
      float body = smoothstep(w, w * .35, abs(q.x)) * step(0., y) * step(y, 1.);
      vec3 c = mix(vec3(1., .42, .1), vec3(1., .86, .56), smoothstep(1., .1, y)) * body * 1.5 + vec3(.1, .2, .5) * body * smoothstep(.25, 0., y);
      float d = length(p); c += vec3(1., .5, .18) * .3 * beat * pow(max(0., 1. - d), 3.);
      gl_FragColor = vec4(c * lit, 1.); }` }));
  fire.frustumCulled = false; fire.renderOrder = 3; group.add(fire);
  const lights = [[-1.25, 1.55, -0.2, 0.9], [1.25, 1.55, -0.2, 0.9], [-0.3, 1.62, 0.05, 0.4], [1.25, 0.32, 0.6, 0.32], [0.9, 0.12, 2.7, 1.9]].map(([x, y, z, k]) => { const l = new THREE.PointLight('#ff9d52', k, 3.4, 1.7); l.position.set(x, y, z); l.userData.k = k; group.add(l); return l; });

  // the letters on the plate need their typeface, which arrives a moment later
  document.fonts?.load("500 82px 'Grenze Gotisch Variable'", 'Milena').then(() => { const g = plate.image.getContext('2d'); g.fillStyle = '#0e0c10'; g.fillRect(22, 22, 468, 84); g.fillStyle = '#c9a165'; g.font = "500 82px 'Grenze Gotisch Variable', serif"; g.fillText('Milena', 256, 70); plate.needsUpdate = true; }).catch(() => {});

  return { group, update(t, calm, night = 0) {
    fire.material.uniforms.lit.value = 1 - night; fire.visible = night < 0.99; candles.material.emissiveIntensity = 0.16 * (1 - night);
    fire.material.uniforms.t.value = t; fire.material.uniforms.move.value = calm ? 0 : 1;
    lights.forEach((l, i) => { l.intensity = (1 - night) * l.userData.k * (calm ? 1 : 1 + 0.07 * Math.sin(t * 7.3 + i * 2) + 0.05 * Math.sin(t * 17.1 + i * 5)); });
  } };
}

// a bench with a buttoned leather seat, on turned legs
export function buildBench() {
  const W = 0.46, D = 0.28, H = 0.43, seat = new THREE.PlaneGeometry(W, D, 52, 30).rotateX(-Math.PI / 2), p = seat.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), u = x / 0.087, w = z / 0.075, a = Math.abs(Math.sin(((u + w) * Math.PI) / 2)), b = Math.abs(Math.sin(((u - w) * Math.PI) / 2));
    const edge = Math.min(1, Math.min(W / 2 - Math.abs(x), D / 2 - Math.abs(z)) / 0.035);
    p.setY(i, H + (0.016 + 0.014 * Math.min(a, b) ** 0.6) * Math.sqrt(Math.max(0, edge)));
  }
  seat.computeVertexNormals();
  const b = new Batch(), box = (w, h, d) => new THREE.BoxGeometry(w, h, d), WOOD = '#3a2019';
  b.add(seat, '#17141a'); b.at(box(W, 0.034, D), '#141116', 0, H - 0.016, 0); b.at(box(W + 0.02, 0.05, D + 0.02), WOOD, 0, H - 0.058, 0); b.at(box(W + 0.034, 0.012, D + 0.034), WOOD, 0, H - 0.031, 0);
  for (const s of [-1, 1]) for (const t of [-1, 1]) b.at(lathe([[0, 0], [0.018, 0], [0.024, 0.02], [0.014, 0.04], [0.018, 0.1], [0.03, 0.2], [0.032, 0.235], [0.018, 0.262], [0.03, 0.28], [0.028, 0.35], [0, 0.35]], 14), WOOD, s * (W / 2 - 0.025), 0, t * (D / 2 - 0.025));
  for (const s of [-1, 1]) b.at(box(0.05, 0.018, 0.006), GOLD, s * 0.09, H - 0.058, D / 2 + 0.012);
  return b.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36 }));
}
