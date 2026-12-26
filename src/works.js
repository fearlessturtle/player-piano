import * as THREE from 'three';
import { Batch, canvas, damp } from './kit.js';
import { keyX } from './piano.js';

// What moves behind the glass. Above the keys: 88 hammers, the strings they wake, and before them the barrel.
// The barrel is the program: every note is a streak of light on it, and sounds when it comes round.
// Below: the engine that turns it. The engine rests while a visitor plays; the hammers do not.

const COLD = new THREE.Color('#2f9dff');
const NARROW = 0.945; // the action is a little narrower than the keyboard
const at = (m) => keyX(m) * NARROW;
const BARREL = { y: 0.9754, z: -0.0576, r: 0.0306, meet: 0.35, speed: 1.15 };

export function buildWorks(group, wheels) {
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), rod = (r, l, n = 12) => new THREE.CylinderGeometry(r, r, l, n);
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.3, envMapIntensity: 1.2 });
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), tint = new THREE.Color();
  const light = new Batch(), halo = new Batch(), caps = new Batch();
  const add = (m) => { m.castShadow = m.receiveShadow = false; m.frustumCulled = false; group.add(m); return m; };
  // a tube of light, with collars and the glow around it
  const neon = (x, y, z, len, across, r = 0.0065) => {
    const rz = across ? Math.PI / 2 : 0;
    light.at(rod(r, len, 10), '#ffffff', x, y, z, 0, 0, rz);
    halo.at(new THREE.PlaneGeometry(r * 17, len + r * 15), '#ffffff', x, y, z + 0.004, 0, 0, rz);
    for (const e of [-1, 1]) caps.at(rod(r * 1.7, 0.016, 12), '#59636f', x + (across ? e * (len / 2 + 0.006) : 0), y + (across ? 0 : e * (len / 2 + 0.006)), z, 0, 0, rz);
  };
  neon(0.672, 0.985, -0.066, 0.2, false, 0.0085); neon(-0.672, 0.985, -0.066, 0.2, false, 0.0085);
  neon(0.362, 0.3255, -0.0665, 0.17, true, 0.009); neon(0.62, 0.3, -0.07, 0.17, false, 0.006);

  // ── hammers, and a light along the string that each one strikes
  const parts = new Batch();
  parts.at(box(0.0032, 0.19, 0.0032), '#93a1b0', 0, 0.095, 0);
  parts.at(box(0.0106, 0.036, 0.03), '#c9ccd0', 0, 0.208, 0.004); parts.at(box(0.0092, 0.02, 0.008), '#f0eee8', 0, 0.208, -0.014);
  const hammers = add(new THREE.InstancedMesh(parts.mesh(metal).geometry, metal, 88));
  const strings = add(new THREE.InstancedMesh(box(1, 1, 0.001), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 88));
  const notes = Array.from({ length: 88 }, (_, i) => ({ m: 21 + i, at: -9, a: 0, ring: 0 }));
  const steel = new THREE.Color('#ffffff'), hot = new THREE.Color('#58bcff');
  const pose = (n, i, t) => {
    const x = at(n.m), lean = x < -0.12 ? -0.05 : 0.04;
    M.makeTranslation(x, 0.822 + n.a * 0.012, -0.094).multiply(R.makeRotationX(0.03 - 0.105 * n.a)); hammers.setMatrixAt(i, M);
    hammers.setColorAt(i, tint.copy(steel).lerp(hot, n.a * 0.75));
    M.makeTranslation(x + lean / 2 + Math.sin(t * 190 + i) * 0.0009 * n.ring, 1.115, -0.108).multiply(R.makeRotationZ(-lean / 0.16)).multiply(R.makeScale(n.ring ? 0.0022 : 0, 0.165, 1));
    strings.setMatrixAt(i, M); strings.setColorAt(i, tint.copy(hot).multiplyScalar(n.ring * 1.3));
  };
  notes.forEach((n, i) => pose(n, i, 0));
  const MARKS = 420, ARC = 0.17;
  const marks = add(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), MARKS));
  marks.setColorAt(0, tint);

  // the two turbines breathe light
  for (const [x, y, z, r] of [[0.1045, 0.2737, -0.03, 0.105], [0.573, 1.114, -0.04, 0.055]]) halo.at(new THREE.PlaneGeometry(r * 4.2, r * 4.2), '#8a8a8a', x, y, z);

  add(caps.mesh(metal));
  const glow = add(light.mesh(new THREE.MeshBasicMaterial({ toneMapped: false })));
  const air = add(halo.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide, map: canvas(128, 128, (g) => {
    const p = g.createImageData(128, 128); // soft at every edge, strongest along the middle
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const u = Math.abs(x - 63.5) / 64, w = Math.abs(y - 63.5) / 64, k = (Math.max(0, 1 - u) ** 2.6) * Math.min(1, (1 - w) * 3.2) ** 1.6, o = (y * 128 + x) * 4; p.data[o] = p.data[o + 1] = p.data[o + 2] = 255 * k; p.data[o + 3] = 255; }
    g.putImageData(p, 0, 0);
  }) })));
  const lamps = [[0, 1.12, 0.1], [0.1, 0.33, 0.14]].map((p) => { const l = new THREE.PointLight('#3aa2ff', 0.5, 2.4, 1.8); l.position.set(...p); group.add(l); return l; });

  // which wheel turns how fast, and around which axis
  const turning = [['rotor', 'z', 0.6], ['g2', 'z', 1], ['g1', 'z', -1.55], ['g3', 'z', -0.92], ['g4', 'z', 1.8], ['sl', 'x', 0.7], ['sr', 'x', 0.7], ['sl1.06', 'x', -0.6], ['sr1.06', 'x', -0.6], ['sl0.36', 'x', 1.77], ['sr0.36', 'x', 1.77]];

  let angle = 0, speed = 0, open = 0.8;
  return {
    // `shown` is how openly the secret is lit
    update(dt, time, keys, roll, pos, shown, pulse, calm) {
      const run = roll && !roll.live;
      speed = damp(speed, run ? 1 : 0, run ? 1.6 : 1.1, dt);
      angle += speed * dt;
      for (const [id, axis, k] of turning) wheels[id].rotation[axis] = angle * k;
      open = damp(open, shown, 1.2, dt);
      const breath = calm ? 1 : 1 + 0.05 * Math.sin(time * 1.7) + 0.02 * Math.sin(time * 23), k = open * breath * (0.72 + 0.16 * speed);
      glow.material.color.setRGB(0.42, 0.8, 1).multiplyScalar(k * (0.95 + pulse * 0.8));
      air.material.color.copy(COLD).multiplyScalar(k * (0.42 + pulse * 0.45));
      lamps[0].intensity = k * (0.42 + pulse * 0.4); lamps[1].intensity = k * (0.32 + pulse * 0.3);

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
      if (changed) for (const m of [hammers, strings]) m.instanceMatrix.needsUpdate = true;
      if (changed) strings.instanceColor.needsUpdate = hammers.instanceColor.needsUpdate = true;

      // the streaks of light come over the top of the barrel and go down in front
      let c = 0;
      if (roll) {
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
      return k;
    },
  };
}
