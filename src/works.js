import * as THREE from 'three';
import { Batch, damp, v3 } from './kit.js';
import { keyX } from './piano.js';

// What the glass shows: hammers and strings above the keys, and below them the wind motor,
// the bellows and the wheels that turn the roll. All of it moves only while the paper runs,
// except the hammers, which also answer the visitor.

const BRASS = '#a07838', IRON = '#3a3634', WOOD = '#5c3a22', FELT = '#e4dac4', LEATHER = '#6b2a20';
const SHAFT = { y: 0.475, z: -0.15, throw: 0.05 }, ROD = 0.13;
// three bellows and the five cylinders of the motor, all on one crankshaft
const CRANKS = [-0.56, -0.43, -0.3, -0.16, -0.08, 0, 0.08, 0.16].map((x, i) => ({ x, bellows: i < 3, phase: i < 3 ? (i * Math.PI * 2) / 3 : ((i - 3) * 2 * Math.PI * 2) / 5 }));

function wheel(r, teeth, spokes, depth) {
  const s = new THREE.Shape(), n = teeth ? teeth * 4 : 48;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = teeth && i % 4 > 1 ? r - 0.009 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  for (let i = 0; i < spokes; i++) {
    const h = new THREE.Path(), a = (i / spokes) * Math.PI * 2, w = Math.PI / spokes - 0.13, R = r * 0.78, q = r * 0.26;
    h.absarc(0, 0, R, a - w, a + w, false); h.absarc(0, 0, q, a + w * 0.7, a - w * 0.7, true); h.closePath();
    s.holes.push(h);
  }
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -depth / 2);
}

export function buildWorks(group) {
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.55, envMapIntensity: 1.5 });
  const soft = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, envMapIntensity: 0.5, side: THREE.DoubleSide });
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), tint = new THREE.Color();
  const still = new Batch(), wood = new Batch();
  const add = (mesh) => { mesh.castShadow = false; mesh.receiveShadow = false; group.add(mesh); return mesh; };

  // ── above the keys: a cast plate, 88 strings, 88 hammers
  still.at(box(1.36, 0.42, 0.01), '#2e2013', 0, 1.06, -0.33);
  for (const x of [-0.42, -0.2, 0.2, 0.42]) still.at(box(0.018, 0.42, 0.03), '#8c6832', x, 1.06, -0.31);
  still.at(box(1.34, 0.022, 0.03), '#8c6832', 0, 1.235, -0.2);
  for (let m = 21; m <= 108; m++) still.at(new THREE.CylinderGeometry(0.0028, 0.0028, 0.016, 6), '#c9c2b4', keyX(m), 1.236, -0.178, Math.PI / 2);
  wood.at(box(1.32, 0.03, 0.035), WOOD, 0, 0.885, -0.085);
  wood.at(box(1.32, 0.012, 0.012), '#7a1a22', 0, 1.0, -0.066); // red felt where the hammers rest
  const strings = add(new THREE.InstancedMesh(box(1, 0.46, 0.0016), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.6, envMapIntensity: 1.8 }), 88));
  const hammerParts = new Batch();
  hammerParts.at(box(0.0036, 0.21, 0.0036), '#b98a55', 0, 0.105, 0);
  hammerParts.at(box(0.008, 0.02, 0.02), '#7a4a26', 0, 0.21, -0.006);
  hammerParts.at(new THREE.CylinderGeometry(0.0135, 0.0135, 0.0088, 10), FELT, 0, 0.21, -0.019, 0, 0, Math.PI / 2);
  hammerParts.at(box(0.007, 0.022, 0.014), '#7a4a26', 0, 0.004, 0);
  const hammers = add(new THREE.InstancedMesh(hammerParts.mesh(soft).geometry, soft, 88));
  hammers.frustumCulled = strings.frustumCulled = false;
  const notes = Array.from({ length: 88 }, (_, i) => ({ m: 21 + i, at: -9, a: 0, ring: 0, wide: i < 26 ? 0.0032 : i < 50 ? 0.0022 : 0.0015, color: i < 26 ? '#a8602c' : '#b9b4a8' }));
  const setHammer = (n, i) => { M.makeTranslation(keyX(n.m), 0.895, -0.085).multiply(R.makeRotationX(-0.3 * n.a)); hammers.setMatrixAt(i, M); };
  const setString = (n, i, t) => { M.makeScale(n.wide * (1 + n.ring * 0.7), 1, 1).setPosition(keyX(n.m) + Math.sin(t * 190 + i) * 0.0009 * n.ring, 1.02, -0.18); strings.setMatrixAt(i, M); strings.setColorAt(i, tint.set(n.color).multiplyScalar(1 + n.ring * 3)); };
  notes.forEach((n, i) => { setHammer(n, i); setString(n, i, 0); });

  // ── tubes that carry the breath of every hole
  for (let i = -12; i <= 12; i++) {
    const c = new THREE.CatmullRomCurve3([v3(i * 0.011, 0.66, -0.24), v3(i * 0.013, 0.56, -0.27), v3(i * 0.05, 0.42, -0.34), v3(i * 0.052, 0.1, -0.345)]);
    still.at(new THREE.TubeGeometry(c, 14, 0.0042, 5), i % 2 ? '#8a4f2a' : '#6e4a30', 0, 0, 0);
  }

  // ── the crankshaft
  const shaft = new Batch();
  shaft.at(new THREE.CylinderGeometry(0.0075, 0.0075, 1.26, 10), IRON, 0, 0, 0, 0, 0, Math.PI / 2);
  for (const c of CRANKS) {
    const y = Math.cos(c.phase) * SHAFT.throw, z = Math.sin(c.phase) * SHAFT.throw;
    shaft.at(new THREE.CylinderGeometry(0.007, 0.007, 0.026, 8), BRASS, c.x, y, z, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) shaft.at(box(0.006, SHAFT.throw * 1.5, 0.02), '#4a4440', c.x + s * 0.014, y * 0.5, z * 0.5, c.phase);
  }
  const crank = add(shaft.mesh(metal));
  crank.position.set(0, SHAFT.y, SHAFT.z);
  for (const x of [-0.63, -0.23, 0.215]) { wood.at(box(0.022, 0.4, 0.05), WOOD, x, 0.3, SHAFT.z); still.at(new THREE.TorusGeometry(0.016, 0.006, 8, 16), BRASS, x, SHAFT.y, SHAFT.z, 0, Math.PI / 2); }
  wood.at(box(1.32, 0.03, 0.2), WOOD, 0, 0.12, -0.16);

  const rods = add(new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0045, 0.0045, ROD, 7), new THREE.MeshStandardMaterial({ color: BRASS, roughness: 0.4, metalness: 0.6, envMapIntensity: 1.5 }), CRANKS.length));
  // leather bellows, and wooden slides over the five cylinders
  const folds = []; for (let i = 0; i <= 14; i++) folds.push(new THREE.Vector2(i % 2 ? 0.066 : 0.052, i / 14));
  const bellows = add(new THREE.InstancedMesh(new Batch().at(new THREE.LatheGeometry(folds, 4).toNonIndexed(), LEATHER, 0, 0, 0, 0, Math.PI / 4).mesh(soft).geometry, soft, 3));
  bellows.geometry.computeVertexNormals();
  const slide = new Batch();
  slide.at(box(0.052, 0.05, 0.075), '#744b28', 0, -0.02, 0); slide.at(box(0.054, 0.006, 0.077), BRASS, 0, 0.004, 0); slide.at(box(0.054, 0.006, 0.077), BRASS, 0, -0.04, 0);
  const slides = add(new THREE.InstancedMesh(slide.mesh(soft).geometry, soft, 5));
  const lids = add(new THREE.InstancedMesh(box(0.112, 0.01, 0.112), new THREE.MeshStandardMaterial({ color: '#744b28', roughness: 0.7 }), 3));
  for (const c of CRANKS) if (!c.bellows) {
    wood.at(box(0.058, 0.1, 0.05), '#5a351c', c.x, 0.185, SHAFT.z - 0.035);
    still.at(new THREE.CylinderGeometry(0.024, 0.024, 0.15, 16), BRASS, c.x, 0.21, SHAFT.z);
    for (const y of [0.15, 0.2, 0.25]) still.at(new THREE.TorusGeometry(0.0245, 0.002, 5, 18), '#5c4322', c.x, y, SHAFT.z, Math.PI / 2);
  }
  for (const m of [rods, bellows, slides, lids]) m.frustumCulled = false;

  // ── the wheels
  const turning = [];
  const gear = (x, y, z, r, teeth, spokes, color, speed, side) => {
    const b = new Batch(); b.at(wheel(r, teeth, spokes, side ? 0.022 : 0.012), color, 0, 0, 0); b.at(new THREE.CylinderGeometry(r * 0.13, r * 0.13, 0.034, 14), IRON, 0, 0, 0, Math.PI / 2);
    const g = add(b.mesh(metal)); g.position.set(x, y, z); if (side) g.rotation.y = Math.PI / 2;
    turning.push({ g, speed, side });
  };
  gear(0.375, 0.36, -0.09, 0.128, 40, 6, '#b08440', 1);
  gear(0.528, 0.232, -0.09, 0.075, 23, 5, '#8c5f2c', -40 / 23);
  gear(0.52, 0.475, -0.09, 0.0585, 18, 5, '#c49a52', -40 / 18);
  gear(0.262, 0.52, -0.115, 0.045, 14, 4, '#8c5f2c', -40 / 14);
  gear(0.6, 0.36, -0.215, 0.165, 0, 6, '#4c4642', 1.6, true); // flywheel, seen through the side
  gear(0.672, 1.0, -0.2, 0.1, 32, 6, '#b08440', -1.1, true); // two more behind the upper side window
  gear(0.655, 1.09, -0.295, 0.045, 15, 4, '#8c5f2c', 1.1 * 32 / 15, true);
  gear(-0.672, 1.0, -0.2, 0.1, 32, 6, '#b08440', 1.1, true);
  still.at(box(0.006, 0.36, 0.004), '#2c1a12', 0.225, 0.66, -0.115, 0, 0, 0.0); still.at(box(0.006, 0.36, 0.004), '#2c1a12', 0.3, 0.66, -0.115); // belt up to the roll

  add(still.mesh(metal)); add(wood.mesh(soft));

  const lamp = new THREE.PointLight('#ffae62', 0.3, 1.1, 1.6); // one oil lamp inside the case
  lamp.position.set(0.05, 0.69, -0.03);
  group.add(lamp);

  let angle = 0, speed = 0, light = 0.6;
  const up = v3(0, 1, 0), dir = v3(), q = new THREE.Quaternion(), p = v3(), one = v3(1, 1, 1);
  const pose = () => {
    crank.rotation.x = angle;
    turning.forEach((t) => { t.g.rotation.z = angle * t.speed; });
    CRANKS.forEach((c, i) => {
      const a = angle + c.phase, y = Math.cos(a) * SHAFT.throw, z = Math.sin(a) * SHAFT.throw;
      const top = SHAFT.y + y - Math.sqrt(ROD * ROD - z * z);
      dir.set(0, SHAFT.y + y - top, z).normalize();
      rods.setMatrixAt(i, M.compose(p.set(c.x, (SHAFT.y + y + top) / 2, SHAFT.z + z / 2), q.setFromUnitVectors(up, dir), one));
      if (c.bellows) {
        bellows.setMatrixAt(i, M.makeScale(1, top - 0.14, 1).setPosition(c.x, 0.137, SHAFT.z));
        lids.setMatrixAt(i, M.makeTranslation(c.x, top, SHAFT.z));
      } else slides.setMatrixAt(i - 3, M.makeTranslation(c.x, top, SHAFT.z));
    });
    for (const m of [rods, bellows, slides, lids]) m.instanceMatrix.needsUpdate = true;
  };
  pose();

  return {
    // `keys` says which keys are down, `run` whether paper moves, `shown` how openly the secret is lit
    update(dt, time, keys, run, shown, pulse) {
      speed = damp(speed, run ? 2.3 : 0, run ? 1.5 : 0.9, dt);
      if (speed > 0.004) { angle += speed * dt; pose(); }
      light = damp(light, shown, 1.2, dt);
      lamp.intensity = light * (0.36 + pulse * 0.3) * (1 + 0.04 * Math.sin(time * 11));
      let changed = false;
      notes.forEach((n, i) => {
        const k = keys[n.m];
        if (k.held && !n.held) { n.at = time; n.ring = 1; }
        n.held = k.held;
        const since = time - n.at, want = !n.held ? 0 : since < 0.07 ? 1 : 0.42;
        if (n.a === want && n.ring === 0) return;
        n.a = Math.abs(n.a - want) < 0.004 ? want : damp(n.a, want, since < 0.07 ? 50 : 14, dt);
        n.ring = n.ring < 0.01 ? 0 : n.ring * Math.exp(-dt * (n.held ? 1.3 : 9));
        setHammer(n, i); setString(n, i, time);
        changed = true;
      });
      if (changed) hammers.instanceMatrix.needsUpdate = strings.instanceMatrix.needsUpdate = strings.instanceColor.needsUpdate = true;
    },
  };
}
