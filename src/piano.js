import * as THREE from 'three';
import { Batch, canvas, v3, clamp, damp } from './kit.js';
import { buildWorks } from './works.js';

// An old upright whose wood has worn through, with wide glass before a machine that glows blue.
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
export const KEY_TOP = 0.735;
const FRONT = 0.2, LONG = 0.155, PIVOT = -0.12, DEEP = 0.032;
const WOOD = '#ffffff', SHADE = '#9c9490', DARK = '#4a4442', BRASS = '#8f6f42';

function wornWood() {
  const S = 1024, color = document.createElement('canvas'), bump = document.createElement('canvas');
  color.width = color.height = bump.width = bump.height = S;
  const g = color.getContext('2d'), b = bump.getContext('2d');
  g.fillStyle = '#3b241b'; g.fillRect(0, 0, S, S); b.fillStyle = '#999'; b.fillRect(0, 0, S, S);
  const R = Math.random, wrap = (f) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) f(ox, oy); };
  // the grain runs along v
  for (let i = 0; i < 1100; i++) {
    const x = R() * S, y = R() * S, l = 60 + R() * 420, w = 0.5 + R() * 2.4, dark = R() < 0.7;
    const c = dark ? `rgba(14,7,6,${0.1 + R() * 0.32})` : `rgba(122,72,48,${0.06 + R() * 0.2})`;
    wrap((ox, oy) => { if (x + ox < -20 || x + ox > S + 20) return; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + 4 * Math.sin(i), y + oy + l / 2, x + ox, y + oy + l); g.stroke(); });
  }
  // varnish that has come off in ragged flakes, down to the bare copper-coloured wood
  for (let i = 0; i < 150; i++) {
    const x = R() * S, y = R() * S, len = 14 + R() ** 2.5 * 150, wide = 2 + R() * 9;
    const flakes = Array.from({ length: 5 + (len / 5 | 0) }, () => [(R() - 0.5) * wide * 2, (R() - 0.5) * len, 1 + R() * wide * 0.55, 3 + R() * 13]);
    const c = R() < 0.55 ? '#7c4a30' : R() < 0.6 ? '#93593a' : '#5f3726';
    wrap((ox, oy) => { g.globalAlpha = 0.5; for (const [dx, dy, a, l] of flakes) { g.fillStyle = c; g.fillRect(x + ox + dx, y + oy + dy, a, l); b.fillStyle = '#5a5a5a'; b.fillRect(x + ox + dx, y + oy + dy, a, l); } g.globalAlpha = 1; });
  }
  for (let i = 0; i < 60; i++) { const x = R() * S, y = R() * S, r = 30 + R() * 110, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(8,4,5,.5)'); s.addColorStop(1, 'rgba(8,4,5,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
  return [color, bump].map((c, i) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (!i) t.colorSpace = THREE.SRGBColorSpace; return t; });
}

export function buildPiano(scene) {
  const group = new THREE.Group();
  scene.add(group);
  const wood = new Batch(), metal = new Batch();
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  // the grain runs along every part, at the same size everywhere
  const plain = wood.add.bind(wood), size = v3();
  wood.add = (g, color, matrix) => {
    plain(g, color, matrix);
    const part = wood.parts.at(-1), p = part.attributes.position, n = part.attributes.normal, uv = part.attributes.uv;
    part.computeBoundingBox(); part.boundingBox.getSize(size);
    const upright = size.y > size.x * 0.8 && size.y > size.z * 0.8, shift = (wood.parts.length * 0.37) % 1;
    for (let i = 0; i < p.count; i++) {
      const x = Math.abs(n.getX(i)) > 0.6 ? p.getZ(i) : p.getX(i), y = Math.abs(n.getY(i)) > 0.6 ? p.getZ(i) : p.getY(i);
      uv.setXY(i, (upright ? x : y) * 1.5 + shift, (upright ? y : x) * 1.1 + shift * 1.7);
    }
    return wood;
  };
  // a flat side view, pushed out along x
  const profile = (points, width, x, color = WOOD, hole) => {
    const s = new THREE.Shape(); points(s);
    if (hole) for (const [a, b, c, d] of hole) s.holes.push(new THREE.Path([[a, b], [c, b], [c, d], [a, d]].map((q) => new THREE.Vector2(...q))));
    // shape x is depth: turning by -90° around y sends it to z
    wood.add(new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 14 }), color, new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(x + width / 2, 0, 0));
  };
  const glass = new THREE.MeshStandardMaterial({ color: '#040a12', roughness: 0.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  const pane = (w, h, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass); m.position.set(x, y, z); m.rotation.y = ry; group.add(m); };

  for (const s of [-1, 1]) {
    // sides, with a window above and one below
    const holes = [[-0.36, 0.92, -0.08, 1.23], [-0.36, 0.17, -0.08, 0.54]];
    profile((p) => { p.moveTo(-0.42, 0); p.lineTo(-0.01, 0); p.lineTo(-0.01, 1.29); p.lineTo(-0.42, 1.29); }, 0.045, s * 0.735, WOOD, holes);
    for (const [a, b, c, d] of holes) {
      pane(c - a, d - b, s * 0.745, (b + d) / 2, (a + c) / 2, Math.PI / 2);
      for (const [y, z, h, w] of [[b, (a + c) / 2, 0.014, c - a + 0.03], [d, (a + c) / 2, 0.014, c - a + 0.03], [(b + d) / 2, a, d - b, 0.014], [(b + d) / 2, c, d - b, 0.014]]) wood.at(box(0.014, h, w), SHADE, s * 0.764, y, z);
    }
    // pilasters at the front corners
    wood.at(box(0.075, 0.45, 0.04), WOOD, s * 0.718, 1.075, 0.005);
    wood.at(box(0.045, 0.27, 0.008), SHADE, s * 0.718, 1.045, 0.028);
    wood.at(box(0.03, 0.25, 0.012), DARK, s * 0.718, 1.045, 0.028);
    wood.at(box(0.088, 0.022, 0.055), SHADE, s * 0.718, 1.2, 0.008); wood.at(box(0.05, 0.05, 0.016), SHADE, s * 0.718, 1.243, 0.024);
    wood.at(box(0.1, 0.03, 0.065), WOOD, s * 0.718, 0.875, 0.012); wood.at(box(0.086, 0.02, 0.055), SHADE, s * 0.718, 0.9, 0.01);
    // the arms that curl around the keys
    profile((p) => {
      p.moveTo(-0.02, 0.6); p.lineTo(-0.02, 0.865); p.bezierCurveTo(0.05, 0.865, 0.045, 0.812, 0.11, 0.808); p.lineTo(0.185, 0.806);
      p.bezierCurveTo(0.262, 0.804, 0.272, 0.715, 0.243, 0.69); p.lineTo(0.243, 0.6);
    }, 0.075, s * 0.705);
    // legs: a plinth, a turned column, a capital
    const lx = s * 0.7, lz = 0.185;
    wood.at(box(0.1, 0.03, 0.12), WOOD, lx, 0.585, lz); wood.at(box(0.085, 0.03, 0.1), SHADE, lx, 0.557, lz);
    wood.at(new THREE.LatheGeometry([[0.02, 0.1], [0.045, 0.1], [0.046, 0.118], [0.036, 0.13], [0.04, 0.142], [0.03, 0.155], [0.03, 0.4], [0.034, 0.47], [0.041, 0.49], [0.034, 0.503], [0.044, 0.52], [0.046, 0.545], [0.02, 0.545]].map((q) => new THREE.Vector2(...q)), 8), WOOD, lx, 0, lz, 0, Math.PI / 8);
    wood.at(box(0.105, 0.075, 0.13), WOOD, lx, 0.06, lz); wood.at(box(0.09, 0.014, 0.112), SHADE, lx, 0.103, lz); wood.at(box(0.03, 0.022, 0.05), DARK, lx, 0.011, lz);
    wood.at(box(0.085, 0.08, 0.19), WOOD, s * 0.7, 0.05, 0.07); // the foot that joins leg and case
    wood.at(box(0.05, 0.05, 0.19), DARK, s * 0.6365, 0.712, 0.105); // blocks beside the keys
  }
  // lid, rails and boards
  wood.at(box(1.6, 0.022, 0.5), WOOD, 0, 1.327, -0.19); wood.at(box(1.57, 0.016, 0.475), SHADE, 0, 1.308, -0.195); wood.at(box(1.5, 0.012, 0.42), WOOD, 0, 1.343, -0.2);
  wood.at(box(1.38, 0.055, 0.03), WOOD, 0, 1.272, -0.005); wood.at(box(1.36, 0.035, 0.03), WOOD, 0, 0.888, -0.005);
  for (const [y, z] of [[1.243, 0.004], [0.909, 0.004]]) wood.at(box(1.32, 0.012, 0.03), SHADE, 0, y, z);
  for (const s of [-1, 1]) wood.at(box(0.03, 0.36, 0.03), WOOD, s * 0.666, 1.075, -0.005);
  for (const s of [-1, 1]) { // the curved braces in the upper corners
    const c = new THREE.CatmullRomCurve3([v3(s * 0.655, 1.168, 0), v3(s * 0.57, 1.17, 0), v3(s * 0.5, 1.2, 0), v3(s * 0.43, 1.232, 0), v3(s * 0.33, 1.243, 0)]);
    wood.add(new THREE.TubeGeometry(c, 30, 0.0095, 8), WOOD);
  }
  pane(1.3, 0.335, 0, 1.075, 0.004);
  wood.at(box(1.42, 0.022, 0.075), WOOD, 0, 0.862, 0.012); wood.at(box(1.36, 0.012, 0.05), SHADE, 0, 0.846, 0.008);
  wood.at(box(1.36, 0.055, 0.32), DARK, 0, 0.655, 0.03); // key bed
  // the board in front of the keys
  wood.at(box(1.33, 0.1, 0.024), WOOD, 0, 0.666, FRONT + 0.018); wood.at(box(1.34, 0.012, 0.03), SHADE, 0, 0.718, FRONT + 0.018); wood.at(box(1.34, 0.01, 0.03), SHADE, 0, 0.672, FRONT + 0.02); wood.at(box(1.35, 0.02, 0.04), WOOD, 0, 0.615, FRONT + 0.018);
  metal.at(new THREE.TorusGeometry(0.0075, 0.0022, 6, 18), BRASS, 0, 0.695, FRONT + 0.031);
  // lower frame
  for (const s of [-1, 1]) wood.at(box(0.13, 0.5, 0.03), WOOD, s * 0.645, 0.35, -0.01);
  wood.at(box(1.4, 0.06, 0.03), WOOD, 0, 0.575, -0.01); wood.at(box(1.4, 0.15, 0.03), WOOD, 0, 0.09, -0.006); wood.at(box(1.4, 0.02, 0.045), SHADE, 0, 0.128, -0.004); wood.at(box(1.42, 0.03, 0.06), WOOD, 0, 0.02, 0);
  for (const y of [0.17, 0.542]) wood.at(box(1.17, 0.012, 0.03), SHADE, 0, y, -0.002);
  for (const s of [-1, 1]) {
    wood.at(box(0.012, 0.38, 0.03), SHADE, s * 0.578, 0.356, -0.002);
    wood.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(s * 0.578, 0.25, 0), v3(s * 0.53, 0.235, 0), v3(s * 0.5, 0.195, 0), v3(s * 0.46, 0.175, 0)]), 18, 0.007, 7), WOOD);
  }
  pane(1.15, 0.37, 0, 0.356, 0);
  wood.at(box(1.46, 1.28, 0.02), DARK, 0, 0.65, -0.41);

  // the fall board is dark glass too, with the maker's name
  const nameMap = canvas(2048, 128, (g, w, h) => {
    g.fillStyle = '#03070d'; g.fillRect(0, 0, w, h);
    const line = (pts, c, lw, blur) => { g.strokeStyle = c; g.shadowColor = '#2f9dff'; g.shadowBlur = blur; g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); };
    for (const f of [(x) => x, (x) => w - x]) {
      line([[f(60), 20], [f(110), 96], [f(420), 96], [f(470), 30], [f(700), 30]], '#1d3a55', 5, 0);
      line([[f(250), 74], [f(560), 74], [f(600), 40]], '#16304a', 3, 0);
      line([[f(300), 96], [f(415), 96]], '#8fdcff', 5, 22); line([[f(490), 30], [f(640), 30]], '#4db4ff', 4, 18); line([[f(48), 30], [f(84), 84]], '#8fdcff', 7, 24);
    }
    g.shadowBlur = 0; g.fillStyle = '#b98a52'; g.font = "500 78px 'Grenze Gotisch Variable', serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Milena', w / 2, h / 2 + 4);
  });
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.088), new THREE.MeshStandardMaterial({ map: nameMap, emissive: '#ffffff', emissiveMap: nameMap, emissiveIntensity: 1.1, roughness: 0.2, envMapIntensity: 0.6 }));
  fall.position.set(0, 0.798, 0.03); fall.rotation.x = -0.22; group.add(fall);
  // pedals
  for (const x of [-0.075, 0, 0.075]) {
    const s = new THREE.Shape(); s.moveTo(-0.013, 0); s.lineTo(0.013, 0); s.quadraticCurveTo(0.012, 0.06, 0.02, 0.09); s.quadraticCurveTo(0.02, 0.115, 0, 0.115); s.quadraticCurveTo(-0.02, 0.115, -0.02, 0.09); s.quadraticCurveTo(-0.012, 0.06, -0.013, 0);
    metal.at(new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }), BRASS, x, 0.062, 0.01, Math.PI / 2 + 0.14);
  }

  const [map, bumpMap] = wornWood();
  group.add(wood.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, map, bumpMap, bumpScale: 1.2, color: new THREE.Color(1.9, 1.75, 1.7), roughness: 0.52, envMapIntensity: 0.8 })), metal.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.6, envMapIntensity: 1.5 })));

  // ── the keys
  const whiteGeo = box(WHITE - 0.0012, 0.02, LONG + 0.1).translate(0, KEY_TOP - 0.01, FRONT - (LONG + 0.1) / 2 - PIVOT);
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

  const works = buildWorks(group);
  let pulse = 0;
  // the name needs its typeface, which arrives a moment later
  document.fonts?.load("500 78px 'Grenze Gotisch Variable'", 'Milena').then(() => {
    const g = nameMap.image.getContext('2d');
    g.shadowBlur = 0; g.fillStyle = '#03070d'; g.fillRect(860, 0, 328, 128);
    g.fillStyle = '#b98a52'; g.font = "500 78px 'Grenze Gotisch Variable', serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Milena', 1024, 68);
    nameMap.needsUpdate = true;
  }).catch(() => {});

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
      fall.material.emissiveIntensity = 0.8 + pulse * 0.7;
      works.update(dt, time, keys, roll, pos, shown, pulse, calm);
      return pulse;
    },
  };
}
