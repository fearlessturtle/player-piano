import * as THREE from 'three';
import { canvas, clamp, damp } from './kit.js';
import { buildWorks } from './works.js';

// An old upright whose wood has worn through, with wide glass before a machine that glows blue. The case is a sculpted model;
// its keys were cut out, and these 88 lie in their place.
// The middle of its keyboard is at x = 0, the pianist sits on the +z side, and all sizes are in meters.

export const WHITE = 0.0235;
const BLACKS = new Set([1, 3, 6, 8, 10]);
export const isBlack = (m) => BLACKS.has(m % 12);
const whitesBefore = (m) => { let n = 0; for (let i = 21; i < m; i++) if (!isBlack(i)) n++; return n; };
const X = {};
for (let m = 21; m <= 108; m++) {
  const w = whitesBefore(m);
  X[m] = isBlack(m) ? (w - 26) * WHITE + ({ 1: -0.0025, 3: 0.0025, 6: -0.003, 8: 0, 10: 0.003 })[m % 12] : (w - 26 + 0.5) * WHITE;
}
export const keyX = (m) => X[clamp(m, 21, 108)];
export const KEY_TOP = 0.606;
const FRONT = 0.2, LONG = 0.17, PIVOT = -0.12, DEEP = 0.032;

export function buildPiano(scene, model) {
  const group = new THREE.Group();
  scene.add(group);
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

  // whatever is painted blue on the model gives light
  const glow = { value: 1 };
  const wood = new THREE.MeshStandardMaterial({ ...model.skin, envMapIntensity: 1.1, color: new THREE.Color(1.55, 1.45, 1.42) });
  wood.onBeforeCompile = (s) => {
    s.uniforms.glow = glow;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float glow;')
      .replace('#include <emissivemap_fragment>', `vec3 lit = diffuseColor.rgb / vec3(1.55, 1.45, 1.42);
        totalEmissiveRadiance += vec3(.3, .75, 1.15) * lit * smoothstep(.07, .3, lit.b - lit.r * 1.1) * glow;`);
  };
  const part = (id) => { const m = new THREE.Mesh(model.parts[id], wood); m.castShadow = m.receiveShadow = true; group.add(m); return m; };
  part('body');
  const wheels = {};
  for (const id of ['rotor', 'g1', 'g2', 'g3', 'g4', 'sl', 'sr']) { // every wheel turns around its own middle
    const g = model.parts[id], c = new THREE.Vector3();
    g.computeBoundingBox(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, -c.z);
    wheels[id] = part(id); wheels[id].position.copy(c);
  }
  for (const s of ['sl', 'sr']) for (const [y, z, k] of [[0.238, -0.177, 1.06], [0.336, -0.262, 0.36]]) {
    const m = part(s); m.position.set(wheels[s].position.x, y, z); m.scale.set(k < 1 ? 0.7 : 1, k, k); wheels[s + k] = m;
  }

  // a small stone angel listens on the lid
  const angel = model.parts.angel, tone = new Float32Array(angel.attributes.position.count * 3);
  for (let i = 0; i < tone.length / 3; i++) { const k = 0.12 + 0.55 * angel.attributes.uv.getX(i) ** 1.6; tone.set([k, k * 0.96, k * 0.9], i * 3); }
  angel.setAttribute('color', new THREE.BufferAttribute(tone, 3));
  const stone = new THREE.Mesh(angel, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, envMapIntensity: 0.7 }));
  stone.position.set(0.6, 1.292, -0.2); stone.rotation.y = -0.1; stone.scale.setScalar(0.19); stone.castShadow = stone.receiveShadow = true;
  group.add(stone);

  const glass = new THREE.MeshStandardMaterial({ color: '#040a12', roughness: 0.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  const pane = (w, h, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass); m.position.set(x, y, z); m.rotation.y = ry; group.add(m); };
  pane(1.4, 0.35, 0, 0.995, -0.024); pane(1.08, 0.33, 0.115, 0.3, -0.045);
  for (const s of [-1, 1]) { pane(0.25, 0.35, s * 0.806, 0.985, -0.245, Math.PI / 2); pane(0.25, 0.23, s * 0.806, 0.26, -0.245, Math.PI / 2); }
  const bed = new THREE.Mesh(box(1.24, 0.02, 0.26), new THREE.MeshStandardMaterial({ color: '#0b0707', roughness: 0.9 }));
  bed.position.set(0, KEY_TOP - 0.052, 0.07); bed.receiveShadow = true; group.add(bed);

  // ── the keys
  const whiteGeo = box(WHITE - 0.0012, 0.032, LONG + 0.1).translate(0, KEY_TOP - 0.016, FRONT - (LONG + 0.1) / 2 - PIVOT);
  const blackGeo = new THREE.BoxGeometry(0.0115, 0.024, 0.1, 1, 1, 1).translate(0, KEY_TOP + 0.002, FRONT - 0.052 - 0.05 - PIVOT);
  { const p = blackGeo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > KEY_TOP) { p.setX(i, p.getX(i) * 0.78); if (p.getZ(i) > FRONT - 0.06 - PIVOT) p.setZ(i, p.getZ(i) - 0.008); } blackGeo.computeVertexNormals(); }
  const whites = new THREE.InstancedMesh(whiteGeo, new THREE.MeshStandardMaterial({ roughness: 0.32, color: '#ffffff' }), 52);
  const blacks = new THREE.InstancedMesh(blackGeo, new THREE.MeshStandardMaterial({ roughness: 0.24, color: '#ffffff', envMapIntensity: 1.4 }), 36);
  const keys = {}, tint = new THREE.Color();
  let w = 0, b = 0;
  for (let m = 21; m <= 108; m++) {
    const black = isBlack(m), mesh = black ? blacks : whites, i = black ? b++ : w++;
    // old ivory: no two keys have yellowed alike
    keys[m] = { m, black, mesh, i, down: 0, held: false, color: new THREE.Color(black ? '#0c0c10' : '#dccfb2').offsetHSL(0, 0, black ? 0 : ((m * 7919) % 13) * 0.006 - 0.045) };
    mesh.setColorAt(i, keys[m].color);
  }
  for (const k of [whites, blacks]) { k.receiveShadow = true; k.frustumCulled = false; group.add(k); }
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), hot = new THREE.Color('#3fb0ff');
  const setKey = (k) => {
    M.makeTranslation(X[k.m], KEY_TOP, PIVOT).multiply(R.makeRotationX(k.down * DEEP)).multiply(R.makeTranslation(0, -KEY_TOP, 0));
    k.mesh.setMatrixAt(k.i, M);
    k.mesh.instanceMatrix.needsUpdate = true;
  };
  Object.values(keys).forEach(setKey);

  // letters on the keys for the visitor, shown only from the stool
  const letters = new THREE.Group();
  letters.visible = false;
  group.add(letters);

  const works = buildWorks(group, wheels);
  let pulse = 0;
  return {
    group, whites, blacks, keys, letters,
    keyAt: (mesh, i) => Object.values(keys).find((k) => k.mesh === mesh && k.i === i)?.m,
    // where a fingertip rests on a key
    touch(m, out) {
      const k = keys[clamp(m, 21, 108)], z = k.black ? 0.082 : 0.148;
      return out.set(X[k.m], (k.black ? KEY_TOP + 0.014 : KEY_TOP) - Math.sin(k.down * DEEP) * (z - PIVOT), z);
    },
    label(list) {
      letters.clear();
      for (const [m, text] of list) {
        const black = isBlack(m), p = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.02), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvas(64, 64, (g) => {
          g.fillStyle = black ? '#a9dcff' : '#17406b'; g.font = '700 46px Grenze, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 32, 36);
        }) }));
        p.rotation.x = -Math.PI / 2;
        p.position.set(X[m], KEY_TOP + (black ? 0.0148 : 0.0008), black ? 0.075 : 0.172);
        letters.add(p);
      }
    },
    // `on` holds the keys that sound now: Map(midi → loudness)
    update(dt, time, on, roll, pos, calm, shown = 1) {
      for (const k of Object.values(keys)) {
        const want = on.has(k.m) ? 1 : 0;
        if (want && !k.held) pulse = Math.min(1, pulse + on.get(k.m) * 0.5);
        k.held = !!want;
        if (Math.abs(want - k.down) < 0.002 && k.down === want) continue;
        k.down = Math.abs(want - k.down) < 0.004 ? want : damp(k.down, want, want ? 45 : 22, dt);
        setKey(k);
        k.mesh.setColorAt(k.i, tint.copy(k.color).lerp(hot, k.down * (k.black ? 0.3 : 0.42)));
        k.mesh.instanceColor.needsUpdate = true;
      }
      pulse *= Math.exp(-dt * 1.9);
      glow.value = works.update(dt, time, keys, roll, pos, shown, pulse, calm) * (1.5 + pulse * 1.6);
      return pulse;
    },
  };
}
