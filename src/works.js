import * as THREE from 'three';
import { Batch, canvas, damp, v3 } from './kit.js';
import { keyX } from './piano.js';

// What the glass shows. Above the keys: the harp, 88 strings, 88 hammers, and before them the barrel.
// The barrel is the program: every note is a streak of light on it, and sounds when it comes round.
// Below: the engine that turns it. The engine rests while a visitor plays; the hammers do not.

const STEEL = '#59636f', DIM = '#363d47', PALE = '#93a1b0', IRON = '#20262f';
const COLD = new THREE.Color('#2f9dff');
const NARROW = 0.82; // the action is a little narrower than the keyboard
const at = (m) => keyX(m) * NARROW;
const BARREL = { y: 1.062, z: -0.058, r: 0.027, meet: 0.35, speed: 1.15 };

function wheel(r, teeth, spokes, depth) {
  const s = new THREE.Shape(), n = teeth * 4;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = i % 4 > 1 ? r - 0.009 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  for (let i = 0; i < spokes; i++) {
    const h = new THREE.Path(), a = (i / spokes) * Math.PI * 2, w = Math.PI / spokes - 0.13, R = r * 0.78, q = r * 0.3;
    h.absarc(0, 0, R, a - w, a + w, false); h.absarc(0, 0, q, a + w * 0.7, a - w * 0.7, true); h.closePath();
    s.holes.push(h);
  }
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -depth / 2);
}

export function buildWorks(group) {
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), rod = (r, l, n = 12) => new THREE.CylinderGeometry(r, r, l, n);
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.35, envMapIntensity: 1.2 });
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), tint = new THREE.Color();
  const still = new Batch(), light = new Batch(), halo = new Batch();
  const add = (m) => { m.castShadow = m.receiveShadow = false; m.frustumCulled = false; group.add(m); return m; };
  const pipe = (pts, r = 0.009, c = STEEL) => {
    still.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => v3(...p)), false, 'catmullrom', 0.12), pts.length * 9, r, 9), c);
    for (const p of [pts[0], pts.at(-1)]) still.at(new THREE.SphereGeometry(r * 1.45, 10, 8), DIM, ...p);
  };
  // a tube of light, with collars and the glow around it
  const neon = (x, y, z, len, across, r = 0.0065) => {
    const rz = across ? Math.PI / 2 : 0;
    light.at(rod(r, len, 10), '#ffffff', x, y, z, 0, 0, rz);
    halo.at(new THREE.PlaneGeometry(r * 17, len + r * 15), '#ffffff', x, y, z + 0.004, 0, 0, rz);
    for (const e of [-1, 1]) still.at(rod(r * 1.7, 0.016, 12), STEEL, x + (across ? e * (len / 2 + 0.006) : 0), y + (across ? 0 : e * (len / 2 + 0.006)), z, 0, 0, rz);
  };

  // ── above: the plate and the harp
  still.at(box(1.4, 0.4, 0.01), '#111823', 0, 1.08, -0.34);
  still.at(box(0.026, 0.21, 0.035), STEEL, -0.155, 1.155, -0.19, 0, 0, 0.42);
  pipe([[-0.1, 1.236, -0.2], [0.05, 1.215, -0.2], [0.22, 1.165, -0.2], [0.42, 1.14, -0.2]], 0.011, PALE);
  pipe([[-0.49, 1.215, -0.2], [-0.35, 1.2, -0.2], [-0.21, 1.175, -0.2]], 0.01, PALE);
  still.at(new THREE.TorusGeometry(0.04, 0.007, 8, 28), DIM, -0.1, 1.19, -0.25); still.at(new THREE.TorusGeometry(0.02, 0.005, 8, 20), DIM, -0.075, 1.21, -0.24);
  const bridge = (x) => (x < -0.15 ? 1.215 - (x + 0.49) * 0.14 : 1.236 - Math.max(0, x + 0.1) * 0.19);
  for (let i = 0; i < 150; i++) { // tuning pins, thick above the long bridge
    const x = i < 40 ? -0.48 + (i % 20) * 0.0135 : 0.0 + ((i - 40) % 22) * 0.0185, row = i < 40 ? (i / 20) | 0 : ((i - 40) / 22) | 0;
    const y = bridge(x) + 0.017 + row * 0.0125 + (i % 2) * 0.005;
    if (y < 1.255) still.at(rod(0.0028, 0.03, 6), i % 3 ? PALE : STEEL, x + row * 0.004, y, -0.185, Math.PI / 2);
  }
  const strings = add(new THREE.InstancedMesh(box(1, 1, 0.0016), new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.4, envMapIntensity: 1.6 }), 88));
  const parts = new Batch();
  parts.at(box(0.0034, 0.2, 0.0034), PALE, 0, 0.1, 0);
  parts.at(box(0.0096, 0.03, 0.034), '#a9b6c4', 0, 0.205, -0.01); parts.at(box(0.0088, 0.016, 0.012), '#dfe6ec', 0, 0.206, -0.032);
  parts.at(box(0.0075, 0.02, 0.014), STEEL, 0, 0.004, 0);
  const hammers = add(new THREE.InstancedMesh(parts.mesh(metal).geometry, metal, 88));
  const jack = new Batch(); // the small levers below the barrel
  jack.at(box(0.0032, 0.09, 0.0032), PALE, 0, 0, 0); jack.at(box(0.0092, 0.018, 0.016), STEEL, 0, 0.012, 0); jack.at(box(0.006, 0.012, 0.01), DIM, 0, -0.034, 0);
  const jacks = add(new THREE.InstancedMesh(jack.mesh(metal).geometry, metal, 88));
  const notes = Array.from({ length: 88 }, (_, i) => ({ m: 21 + i, at: -9, a: 0, ring: 0, wide: i < 26 ? 0.0027 : i < 50 ? 0.0019 : 0.0013 }));
  const calmString = new THREE.Color('#7d8b9a'), hotString = new THREE.Color('#5cc4ff');
  const pose = (n, i, t) => {
    const x = at(n.m), lean = x < -0.15 ? -0.055 : 0.03, top = bridge(x + lean), h = top - 1.0;
    M.makeTranslation(x, 0.913, -0.095).multiply(R.makeRotationX(-0.27 * n.a)); hammers.setMatrixAt(i, M);
    M.makeTranslation(x, 0.975 + n.a * 0.011, -0.066); jacks.setMatrixAt(i, M);
    M.makeTranslation(x + lean / 2 + Math.sin(t * 190 + i) * 0.0009 * n.ring, 1.0 + h / 2, -0.19).multiply(R.makeRotationZ(-Math.atan2(lean, h))).multiply(R.makeScale(n.wide * (1 + n.ring), Math.hypot(h, lean), 1));
    strings.setMatrixAt(i, M); strings.setColorAt(i, tint.copy(calmString).lerp(hotString, n.ring).multiplyScalar(1 + n.ring * 4));
  };
  notes.forEach((n, i) => pose(n, i, 0));
  still.at(box(1.08, 0.022, 0.03), DIM, 0, 0.918, -0.085); still.at(box(1.06, 0.008, 0.012), STEEL, 0, 1.012, -0.06);

  // ── the barrel
  const barrel = new Batch();
  barrel.at(rod(BARREL.r, 1.05, 40), '#46505c', 0, 0, 0, 0, 0, Math.PI / 2);
  for (const x of [-0.53, -0.505, 0.505, 0.53, 0.16]) barrel.at(rod(BARREL.r + 0.004, 0.012, 32), PALE, x, 0, 0, 0, 0, Math.PI / 2);
  for (const e of [-1, 1]) for (let i = 0; i < 6; i++) barrel.at(box(0.026, 0.006, 0.006), DIM, e * 0.518, Math.cos(i * 1.047) * (BARREL.r + 0.003), Math.sin(i * 1.047) * (BARREL.r + 0.003));
  const drum = add(barrel.mesh(metal)); drum.position.set(0, BARREL.y, BARREL.z);
  for (const e of [-1, 1]) { still.at(box(0.018, 0.17, 0.04), STEEL, e * 0.548, 0.985, BARREL.z); still.at(rod(0.014, 0.03), PALE, e * 0.556, BARREL.y, BARREL.z, 0, 0, Math.PI / 2); }
  const MARKS = 420, ARC = 0.17;
  const marks = add(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), MARKS));
  marks.setColorAt(0, tint);

  // ── the tubes and pipes at the sides of the upper glass
  for (const e of [-1, 1]) {
    neon(e * 0.618, 1.055, -0.075, 0.2, false, 0.0085); neon(e * 0.585, 1.035, -0.1, 0.17, false, 0.0085);
    neon(e * 0.35, 1.222, -0.13, 0.15, true, 0.0045); neon(e * 0.6, 0.918, -0.06, 0.03, true, 0.0045);
    pipe([[e * 0.618, 1.17, -0.075], [e * 0.618, 1.222, -0.09], [e * 0.45, 1.222, -0.13]], 0.007);
    pipe([[e * 0.545, 1.03, -0.09], [e * 0.545, 1.15, -0.09]], 0.007); pipe([[e * 0.63, 0.965, -0.13], [e * 0.52, 0.965, -0.13]], 0.007);
    pipe([[e * 0.655, 0.91, -0.12], [e * 0.655, 1.24, -0.12]], 0.006, DIM);
  }
  neon(0.16, 0.985, -0.035, 0.085, false, 0.004);

  // ── turbines: a ring of light behind turning vanes
  const discMap = canvas(256, 256, (g) => {
    const s = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    s.addColorStop(0, '#ffffff'); s.addColorStop(0.1, '#9fe2ff'); s.addColorStop(0.22, '#12528f'); s.addColorStop(0.45, '#0a2f5c'); s.addColorStop(0.68, '#1f86e0'); s.addColorStop(0.8, '#8fdcff'); s.addColorStop(0.9, '#1a6cc0'); s.addColorStop(1, '#041226');
    g.fillStyle = s; g.fillRect(0, 0, 256, 256);
  });
  const discs = [], turning = [];
  const turbine = (x, y, z, r, vanes) => {
    const d = add(new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ map: discMap, toneMapped: false }))); d.position.set(x, y, z); discs.push(d);
    halo.at(new THREE.PlaneGeometry(r * 4.6, r * 4.6), '#8a8a8a', x, y, z + 0.012);
    still.at(new THREE.TorusGeometry(r * 1.06, r * 0.1, 10, 48), STEEL, x, y, z + 0.002); still.at(new THREE.TorusGeometry(r * 1.24, r * 0.035, 8, 48), PALE, x, y, z);
    for (let i = 0; i < 8; i++) still.at(rod(r * 0.05, 0.012, 8), PALE, x + Math.cos(i * 0.785) * r * 1.15, y + Math.sin(i * 0.785) * r * 1.15, z + 0.006, Math.PI / 2);
    const b = new Batch();
    b.at(new THREE.TorusGeometry(r * 0.56, r * 0.035, 8, 40), DIM, 0, 0, 0); b.at(new THREE.TorusGeometry(r * 0.24, r * 0.04, 8, 30), STEEL, 0, 0, 0);
    for (let i = 0; i < vanes; i++) { const a = (i / vanes) * Math.PI * 2; b.at(box(r * 0.74, r * 0.055, 0.004), DIM, Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, 0, 0.5, 0, a); }
    const v = add(b.mesh(metal)); v.position.set(x, y, z + 0.009); turning.push([v, 6 / vanes]);
  };
  turbine(0.475, 1.19, -0.15, 0.044, 6);

  // ── below: the engine
  still.at(box(1.4, 0.44, 0.01), '#0e141e', 0, 0.36, -0.34);
  turbine(0, 0.365, -0.09, 0.084, 10);
  for (const e of [-1, 1]) {
    neon(e * 0.545, 0.39, -0.07, 0.2, false, 0.0085);
    pipe([[e * 0.1, 0.44, -0.12], [e * 0.16, 0.5, -0.12], [e * 0.24, 0.517, -0.12], [e * 0.5, 0.517, -0.12]], 0.011);
    pipe([[e * 0.085, 0.29, -0.13], [e * 0.13, 0.225, -0.13], [e * 0.5, 0.225, -0.13]], 0.009, DIM);
    pipe([[e * 0.52, 0.2, -0.16], [e * 0.52, 0.5, -0.16]], 0.008, DIM);
    still.at(box(1.12 / 2, 0.008, 0.02), DIM, e * 0.28, 0.2, -0.05);
  }
  neon(-0.265, 0.3, -0.075, 0.075, true); neon(0.275, 0.432, -0.075, 0.2, true); neon(0, 0.196, -0.045, 0.05, true, 0.005); neon(-0.33, 0.44, -0.1, 0.05, true, 0.004);
  pipe([[-0.5, 0.455, -0.08], [-0.27, 0.455, -0.08]], 0.014, STEEL); still.at(box(0.085, 0.085, 0.06), STEEL, -0.205, 0.425, -0.09); still.at(rod(0.018, 0.012, 20), PALE, -0.205, 0.43, -0.056, Math.PI / 2);
  pipe([[-0.46, 0.22, -0.07], [-0.455, 0.33, -0.07], [-0.4, 0.375, -0.07], [-0.32, 0.38, -0.07], [-0.315, 0.24, -0.07]], 0.012, STEEL);
  pipe([[0.16, 0.23, -0.07], [0.22, 0.285, -0.07], [0.3, 0.32, -0.07], [0.39, 0.32, -0.07]], 0.013, STEEL);
  for (const [x, h] of [[0.4, 0.14], [0.425, 0.15], [0.45, 0.13]]) still.at(rod(0.0105, h, 14), PALE, x, 0.21 + h / 2, -0.075);
  still.at(new THREE.SphereGeometry(0.031, 20, 16), PALE, 0.49, 0.32, -0.07); still.at(new THREE.TorusGeometry(0.033, 0.004, 8, 26), STEEL, 0.49, 0.32, -0.07, 1.2);
  // two pistons that push while the engine runs
  const piston = new Batch(); piston.at(rod(0.0065, 0.09, 12), '#c2ccd6', 0, 0, 0, 0, 0, Math.PI / 2); piston.at(rod(0.015, 0.014, 16), PALE, 0.045, 0, 0, 0, 0, Math.PI / 2);
  const pistons = [[-0.4, 0.3, 0], [-0.4, 0.27, Math.PI]].map(([x, y, p]) => { const m = add(piston.mesh(metal)); m.position.set(x, y, -0.085); still.at(rod(0.012, 0.09, 14), STEEL, x - 0.06, y, -0.085, 0, 0, Math.PI / 2); return { m, x, p }; });
  // cogs that show in the side windows
  for (const e of [-1, 1]) for (const [y, z, r, t, k] of [[0.36, -0.2, 0.115, 36, e], [0.47, -0.315, 0.04, 13, (-e * 36) / 13], [1.07, -0.24, 0.085, 28, e]]) {
    const b = new Batch(); b.at(wheel(r, t, 6, 0.014), y > 1 ? STEEL : PALE, 0, 0, 0); b.at(rod(r * 0.16, 0.03), DIM, 0, 0, 0, Math.PI / 2);
    const g = add(b.mesh(metal)); g.position.set(e * 0.69, y, z); g.rotation.y = Math.PI / 2; turning.push([g, k * 0.5]);
  }

  add(still.mesh(metal));
  const glow = add(light.mesh(new THREE.MeshBasicMaterial({ toneMapped: false })));
  const air = add(halo.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide, map: canvas(128, 128, (g) => {
    const p = g.createImageData(128, 128); // soft at every edge, strongest along the middle
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const u = Math.abs(x - 63.5) / 64, w = Math.abs(y - 63.5) / 64, k = (Math.max(0, 1 - u) ** 2.6) * Math.min(1, (1 - w) * 3.2) ** 1.6, o = (y * 128 + x) * 4; p.data[o] = p.data[o + 1] = p.data[o + 2] = 255 * k; p.data[o + 3] = 255; }
    g.putImageData(p, 0, 0);
  }) })));

  const lamps = [[0, 1.16, 0.2], [0, 0.4, 0.24]].map((p) => { const l = new THREE.PointLight('#3aa2ff', 0.5, 2.6, 1.8); l.position.set(...p); group.add(l); return l; });

  let angle = 0, speed = 0, open = 0.8;
  return {
    // `shown` is how openly the secret is lit
    update(dt, time, keys, roll, pos, shown, pulse, calm) {
      const run = roll && !roll.live;
      speed = damp(speed, run ? 1 : 0, run ? 1.6 : 1.1, dt);
      angle += speed * dt;
      for (const [m, k] of turning) m.rotation.z = angle * 1.5 * k;
      for (const p of pistons) p.m.position.x = p.x + Math.sin(angle * 3.2 + p.p) * 0.022;
      open = damp(open, shown, 1.2, dt);
      const breath = calm ? 1 : 1 + 0.05 * Math.sin(time * 1.7) + 0.02 * Math.sin(time * 23), k = open * breath * (0.72 + 0.16 * speed);
      glow.material.color.setRGB(0.42, 0.8, 1).multiplyScalar(k * (0.95 + pulse * 0.8));
      air.material.color.copy(COLD).multiplyScalar(k * (0.48 + pulse * 0.45));
      discs.forEach((d) => d.material.color.setScalar(k * (0.7 + pulse * 1.1)));
      lamps[0].intensity = k * (0.34 + pulse * 0.32); lamps[1].intensity = k * (0.3 + pulse * 0.28);

      let changed = false;
      notes.forEach((n, i) => {
        const key = keys[n.m];
        if (key.held && !n.held) { n.at = time; n.ring = 1; }
        n.held = key.held;
        const since = time - n.at, want = !n.held ? 0 : since < 0.07 ? 1 : 0.42;
        if (n.a === want && n.ring === 0) return;
        n.a = Math.abs(n.a - want) < 0.004 ? want : damp(n.a, want, since < 0.07 ? 50 : 14, dt);
        n.ring = n.ring < 0.01 ? 0 : n.ring * Math.exp(-dt * (n.held ? 1.3 : 9));
        pose(n, i, time);
        changed = true;
      });
      if (changed) for (const m of [hammers, jacks, strings]) m.instanceMatrix.needsUpdate = true;
      if (changed) strings.instanceColor.needsUpdate = true;

      // the streaks of light come over the top of the barrel and go down in front
      let c = 0;
      if (roll) {
        drum.rotation.x = pos * BARREL.speed;
        const lo = -1.35, hi = 1.6, B = BARREL;
        for (const turn of roll.live ? [0] : [-1, 0, 1]) for (const n of roll.notes) {
          const from = n.t + turn * roll.length, to = from + Math.min(n.d, roll.live ? Math.max(0.08, pos - n.t) : 9);
          let a = B.meet + (from - pos) * B.speed, z = B.meet + (to - pos) * B.speed - 0.05;
          if (z < lo || a > hi || (turn === -1 && pos > 6)) continue;
          a = Math.max(a, lo); z = Math.max(a + 0.05, Math.min(z, hi));
          const live = from <= pos && to >= pos, count = Math.ceil((z - a) / ARC), step = (z - a) / count;
          for (let i = 0; i < count && c < MARKS; i++) {
            const q = a + step * (i + 0.5), r = B.r + 0.0008;
            M.makeRotationX(-q).multiply(R.makeScale(0.0052, step * r * 1.06, 1)).setPosition(at(n.m), B.y + Math.sin(q) * r, B.z + Math.cos(q) * r);
            marks.setMatrixAt(c, M); marks.setColorAt(c++, live ? tint.setRGB(0.75, 1.15, 1.4) : tint.setRGB(0.05, 0.34, 0.72));
          }
        }
      }
      marks.count = c;
      marks.instanceMatrix.needsUpdate = marks.instanceColor.needsUpdate = true;
    },
  };
}
