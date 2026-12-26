import * as THREE from 'three';
import { Batch, canvas, lancet, v3, clamp, damp } from './kit.js';
import { buildWorks } from './works.js';

// An old player piano built like the front of a cathedral, with glass where the saints would be. The middle of its keyboard is at x = 0,
// the pianist sits on the +z side, and all sizes are in meters.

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

const LACQUER = '#8a5232', EDGE = '#6e3f26', GILT = '#86683a';
export const WINDOW = { x: 0.165, y0: 0.93, y1: 1.235, bar: 1.06, z: -0.012 };

export function buildPiano(scene) {
  const group = new THREE.Group();
  scene.add(group);
  const wood = new Batch(), gilt = new Batch(), matt = new Batch();
  // old glass: it is seen only by what it mirrors, by its streaks and by its dust
  const glass = new THREE.MeshStandardMaterial({ color: '#0a0a0c', roughness: 0.12, metalness: 0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, envMapIntensity: 0.55 });
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const plate = (shape, d, bevel = 0.004) => new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 8 });

  // the grain of the wood runs along every part, at the same size everywhere
  const plain = wood.add.bind(wood), size = v3();
  wood.add = (g, color, matrix) => {
    plain(g, color, matrix);
    const part = wood.parts.at(-1), p = part.attributes.position, n = part.attributes.normal, uv = part.attributes.uv;
    part.computeBoundingBox(); part.boundingBox.getSize(size);
    const upright = size.y > size.x * 0.8 && size.y > size.z * 0.8, shift = (wood.parts.length * 0.37) % 1;
    for (let i = 0; i < p.count; i++) {
      const x = Math.abs(n.getX(i)) > 0.6 ? p.getZ(i) : p.getX(i), y = Math.abs(n.getY(i)) > 0.6 ? p.getZ(i) : p.getY(i);
      uv.setXY(i, (upright ? x : y) * 1.7 + shift, (upright ? y : x) * 0.8 + shift);
    }
    return wood;
  };

  // ── the case
  for (const s of [-1, 1]) {
    // the sides have windows too
    const side = new THREE.Shape([[-0.43, 0], [0.03, 0], [0.03, 1.3], [-0.43, 1.3]].map((p) => new THREE.Vector2(...p)));
    for (const [y, h, w] of [[0.13, 0.48, 0.3], [0.86, 0.36, 0.28]]) {
      side.holes.push(lancet(THREE.Path, w, h, -0.2, y));
      const line = lancet(THREE.Shape, w + 0.014, h + 0.013, -0.2, y - 0.006);
      line.holes.push(lancet(THREE.Path, w, h, -0.2, y));
      gilt.add(new THREE.ExtrudeGeometry(line, { depth: 0.004, bevelEnabled: false }), GILT, new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(s * 0.7625 + 0.002, 0, 0));
      const pane = new THREE.Mesh(new THREE.ShapeGeometry(lancet(THREE.Shape, w, h, -0.2, y)), glass);
      pane.rotation.y = -Math.PI / 2; pane.position.x = s * 0.74; group.add(pane);
    }
    wood.add(new THREE.ExtrudeGeometry(side, { depth: 0.05, bevelEnabled: false }), LACQUER, new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(s * 0.735 + 0.025, 0, 0));
    wood.at(box(0.075, 0.26, 0.24), LACQUER, s * 0.695, 0.7, 0.12); // cheeks beside the keys
    gilt.at(box(0.077, 0.006, 0.242), GILT, s * 0.695, 0.833, 0.12);
    // clustered columns under the keyboard
    for (const [dx, dz] of [[0, 0.02], [-0.02, -0.01], [0.02, -0.01]]) wood.at(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 10), LACQUER, s * 0.69 + dx, 0.31, 0.18 + dz);
    wood.at(box(0.1, 0.06, 0.1), LACQUER, s * 0.69, 0.03, 0.18);
    wood.at(new THREE.CylinderGeometry(0.05, 0.026, 0.05, 8), LACQUER, s * 0.69, 0.56, 0.18);
    gilt.at(new THREE.TorusGeometry(0.036, 0.004, 6, 16), GILT, s * 0.69, 0.53, 0.18, Math.PI / 2);
    // pinnacles
    for (const [x, h, w] of [[0.73, 0.4, 0.075], [0.34, 0.3, 0.05]]) {
      const y = 1.3, spire = new THREE.ConeGeometry(w * 0.7, h, 4);
      wood.at(box(w, 0.13, w), LACQUER, s * x, y + 0.065, -0.04);
      gilt.at(box(w * 1.2, 0.008, w * 1.2), GILT, s * x, y + 0.13, -0.04);
      wood.at(spire, LACQUER, s * x, y + 0.13 + h / 2, -0.04, 0, Math.PI / 4);
      for (let i = 1; i < 6; i++) for (const e of [-1, 1]) { // crockets climbing the spire
        const k = 1 - i / 6.3;
        gilt.at(new THREE.SphereGeometry(0.0065, 6, 5), GILT, s * x + e * w * 0.52 * k, y + 0.13 + h * (i / 6.3), -0.04 + w * 0.5 * k);
      }
      gilt.at(new THREE.OctahedronGeometry(0.014), GILT, s * x, y + 0.14 + h, -0.04);
    }
  }
  wood.at(box(1.42, 1.3, 0.03), '#3a2114', 0, 0.65, -0.41);
  wood.at(box(1.46, 0.1, 0.46), LACQUER, 0, 0.05, -0.2);
  wood.at(box(1.36, 0.07, 0.42), LACQUER, 0, 0.665, 0.0); // key bed
  wood.at(box(1.36, 0.045, 0.02), EDGE, 0, 0.7, FRONT + 0.014);
  gilt.at(box(1.36, 0.003, 0.021), GILT, 0, 0.7235, FRONT + 0.0145);
  wood.at(box(1.4, 0.05, 0.12), LACQUER, 0, 1.275, -0.02);
  gilt.at(box(1.42, 0.007, 0.135), GILT, 0, 1.303, -0.02);
  gilt.at(box(1.42, 0.004, 0.125), GILT, 0, 1.25, -0.02);
  wood.at(box(1.36, 0.075, 0.03), LACQUER, 0, 0.8, 0.022, -0.25); // fall board
  matt.at(box(1.5, 0.02, 0.44), LACQUER, 0, 1.302, -0.215); // lid
  for (const s of [-1, 1]) matt.at(box(0.047, 0.05, 0.19), LACQUER, s * 0.6345, 0.715, 0.108); // darkness behind the tracery

  wood.at(box(1.4, 0.075, 0.02), LACQUER, 0, 0.848, -0.012);

  // ── panels with pointed windows
  const panel = (x, y, w, h, n, z) => {
    const shape = new THREE.Shape([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]].map((p) => new THREE.Vector2(...p)));
    const step = w / n;
    for (let i = 0; i < n; i++) {
      const cx = x - w / 2 + step * (i + 0.5);
      shape.holes.push(lancet(THREE.Path, step * 0.84, h * 0.88, cx, y + h * 0.055));
      const line = lancet(THREE.Shape, step * 0.84 + 0.014, h * 0.88 + 0.013, cx, y + h * 0.055 - 0.006);
      line.holes.push(lancet(THREE.Path, step * 0.84, h * 0.88, cx, y + h * 0.055));
      gilt.at(plate(line, 0.004, 0), GILT, 0, 0, z + 0.021);
      const pane = new THREE.Mesh(new THREE.ShapeGeometry(lancet(THREE.Shape, step * 0.84, h * 0.88, cx, y + h * 0.055)), glass);
      pane.position.z = z + 0.006; group.add(pane);
      // small roses in the corners above the arches
      for (const e of [-1, 1]) gilt.at(new THREE.TorusGeometry(0.012, 0.0028, 6, 16), GILT, cx + e * step * 0.4, y + h * 0.9, z + 0.02);
    }
    wood.at(plate(shape, 0.016), LACQUER, 0, 0, z);
  };
  panel(-0.46, 0.87, 0.48, 0.375, 2, -0.02);
  panel(0.46, 0.87, 0.48, 0.375, 2, -0.02);
  panel(0, 0.1, 1.4, 0.53, 3, -0.02);

  // ── the window of the roll
  const W = WINDOW, frame = new THREE.Shape([[-0.22, 0.87], [0.22, 0.87], [0.22, 1.25], [-0.22, 1.25]].map((p) => new THREE.Vector2(...p)));
  frame.holes.push(new THREE.Path([[-W.x, W.y0], [W.x, W.y0], [W.x, W.y1], [-W.x, W.y1]].map((p) => new THREE.Vector2(...p))));
  wood.at(plate(frame, 0.016), LACQUER, 0, 0, -0.02);
  for (const [x, y, w, h] of [[0, W.y0, 0.34, 0.005], [0, W.y1, 0.34, 0.005], [-W.x, 1.0825, 0.005, 0.31], [W.x, 1.0825, 0.005, 0.31]]) gilt.at(box(w, h, 0.008), GILT, x, y, 0.004);
  const spools = [W.y0 + 0.016, W.y1 - 0.016].map((y) => {
    const b = new Batch();
    b.at(new THREE.CylinderGeometry(0.016, 0.016, 0.3, 16), '#d9cba9', 0, 0, 0, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) {
      b.at(new THREE.CylinderGeometry(0.028, 0.028, 0.005, 20), GILT, s * 0.152, 0, 0, 0, 0, Math.PI / 2);
      b.at(box(0.002, 0.05, 0.006), '#3b2c17', s * 0.155, 0, 0);
    }
    const m = b.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 }));
    m.position.set(0, y, -0.024);
    group.add(m);
    return m;
  });
  const paperMap = canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#e9dcbc'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},70,30,${Math.random() * 0.07})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 26, 1); }
    g.fillStyle = 'rgba(120,30,40,.5)';
    for (let y = 0; y < h; y += 32) { g.fillRect(14, y, 5, 14); g.fillRect(w - 19, y, 5, 14); }
  });
  paperMap.wrapS = paperMap.wrapT = THREE.RepeatWrapping;
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.3, W.y1 - W.y0), new THREE.MeshStandardMaterial({ map: paperMap, roughness: 0.9, color: '#8a7a62', emissive: '#ff9d4d', emissiveMap: paperMap, emissiveIntensity: 0.1 }));
  paper.position.set(0, (W.y0 + W.y1) / 2, W.z);
  group.add(paper);
  gilt.at(box(0.31, 0.011, 0.007), '#c49a52', 0, W.bar, W.z + 0.004); // the bar that reads the holes

  const HOLES = 160;
  const holes = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), HOLES);
  holes.frustumCulled = false;
  holes.setColorAt(0, new THREE.Color());
  group.add(holes);

  // ── the gable with its rose window
  const gable = new THREE.Shape();
  gable.moveTo(-0.3, 1.3); gable.lineTo(0.3, 1.3); gable.quadraticCurveTo(0.13, 1.5, 0, 1.86); gable.quadraticCurveTo(-0.13, 1.5, -0.3, 1.3);
  const eye = new THREE.Path();
  eye.absarc(0, 1.45, 0.108, 0, Math.PI * 2);
  gable.holes.push(eye);
  wood.at(plate(gable, 0.03), LACQUER, 0, 0, -0.05);
  for (const s of [-1, 1]) for (let i = 0; i <= 10; i++) {
    const t = i / 10, q = 1 - t;
    gilt.at(new THREE.SphereGeometry(0.009 - 0.003 * t, 6, 5), GILT, s * (q * q * 0.3 + 2 * q * t * 0.13), q * q * 1.3 + 2 * q * t * 1.5 + t * t * 1.86, -0.02);
  }
  wood.at(new THREE.ConeGeometry(0.018, 0.2, 6), LACQUER, 0, 1.93, -0.035);
  gilt.at(new THREE.OctahedronGeometry(0.022), GILT, 0, 1.9, -0.035);
  gilt.at(new THREE.SphereGeometry(0.008, 8, 6), GILT, 0, 2.035, -0.035);
  gilt.at(new THREE.TorusGeometry(0.11, 0.006, 8, 40), GILT, 0, 1.45, -0.013);
  gilt.at(new THREE.TorusGeometry(0.03, 0.004, 6, 20), GILT, 0, 1.45, -0.018);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    wood.at(box(0.0045, 0.078, 0.01), EDGE, Math.cos(a) * 0.069, 1.45 + Math.sin(a) * 0.069, -0.02, 0, 0, a - Math.PI / 2);
    gilt.at(new THREE.TorusGeometry(0.0175, 0.0028, 5, 14), GILT, Math.cos(a + 0.262) * 0.085, 1.45 + Math.sin(a + 0.262) * 0.085, -0.018);
  }
  const rose = new THREE.Mesh(new THREE.CircleGeometry(0.11, 40), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvas(256, 256, (g, w) => {
    const c = w / 2, cols = ['#8e1028', '#4a1350', '#b5462a', '#6d0f2a'];
    for (const [r0, r1, n, o] of [[0, c, 12, 0], [0, c * 0.62, 12, 1], [0, c * 0.27, 6, 2]]) for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      g.fillStyle = cols[(i + o) % 4]; g.beginPath(); g.moveTo(c, c); g.arc(c, c, r1, a, a + (Math.PI * 2) / n + 0.02); g.fill();
    }
    const s = g.createRadialGradient(c, c, 0, c, c, c);
    s.addColorStop(0, 'rgba(255,214,150,.95)'); s.addColorStop(0.35, 'rgba(255,150,90,.25)'); s.addColorStop(1, 'rgba(0,0,0,.45)');
    g.fillStyle = s; g.fillRect(0, 0, w, w);
  }) }));
  rose.position.set(0, 1.45, -0.04);
  group.add(rose);

  // ── candles
  const flames = [];
  const flameMap = canvas(64, 128, (g) => {
    const s = g.createRadialGradient(32, 86, 2, 32, 78, 46);
    s.addColorStop(0, '#fff6d8'); s.addColorStop(0.3, '#ffc566'); s.addColorStop(0.7, 'rgba(255,110,30,.45)'); s.addColorStop(1, 'rgba(255,80,20,0)');
    g.fillStyle = s; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(44, 48, 58, 66, 52, 96); g.bezierCurveTo(46, 122, 18, 122, 12, 96); g.bezierCurveTo(6, 66, 24, 48, 32, 4); g.fill();
  });
  const glowMap = canvas(128, 128, (g) => {
    const s = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    s.addColorStop(0, 'rgba(255,190,110,.55)'); s.addColorStop(0.25, 'rgba(255,140,60,.18)'); s.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = s; g.fillRect(0, 0, 128, 128);
  });
  for (const s of [-1, 1]) {
    const x = s * 0.62, arm = new THREE.CatmullRomCurve3([v3(x, 1.0, 0), v3(x, 0.96, 0.05), v3(x, 0.975, 0.1), v3(x, 1.02, 0.105)]);
    gilt.at(new THREE.TubeGeometry(arm, 14, 0.006, 8), '#a57d40', 0, 0, 0);
    gilt.at(new THREE.CylinderGeometry(0.032, 0.02, 0.014, 16), '#a57d40', x, 1.025, 0.105);
    for (const [dx, h] of [[0, 0.13]]) {
      wood.at(new THREE.CylinderGeometry(0.0125, 0.0135, h, 12), '#2a0710', x + dx, 1.03 + h / 2, 0.105);
      const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameMap, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      f.position.set(x + dx, 1.03 + h + 0.026, 0.105);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      glow.position.copy(f.position); glow.scale.setScalar(0.5);
      group.add(f, glow);
      flames.push({ f, glow });
    }
  }
  // pedals
  for (const x of [-0.07, 0, 0.07]) gilt.at(box(0.035, 0.008, 0.12), '#a57d40', x, 0.05, 0.07, 0.12);

  const grain = canvas(512, 512, (g, w, h) => { // worn walnut: grain, scratches, dull patches
    g.fillStyle = '#8d8078'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      const x = Math.random() * w, d = Math.random();
      g.strokeStyle = d < 0.62 ? `rgba(30,14,8,${0.08 + Math.random() * 0.3})` : `rgba(235,190,150,${Math.random() * 0.16})`; g.lineWidth = 0.6 + Math.random() * 2.6;
      for (const o of [-w, 0, w]) { g.beginPath(); g.moveTo(x + o, -4); g.bezierCurveTo(x + o + Math.sin(i) * 14, h * 0.3, x + o - Math.sin(i) * 14, h * 0.7, x + o, h + 4); g.stroke(); }
    }
    for (let i = 0; i < 46; i++) { const x = Math.random() * w, y = Math.random() * h, r = 12 + Math.random() * 60, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, i % 3 ? 'rgba(15,8,6,.36)' : 'rgba(225,175,130,.2)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(240,205,170,${0.1 + Math.random() * 0.25})`; g.lineWidth = 0.7; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 40); g.stroke(); }
  });
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  const lacquer = new THREE.MeshStandardMaterial({ vertexColors: true, map: grain, bumpMap: grain, bumpScale: 0.6, roughness: 0.55, envMapIntensity: 0.8 });
  group.add(matt.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.2 })), wood.mesh(lacquer), gilt.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.55, envMapIntensity: 1.3 })));

  // ── the keys
  const whiteGeo = box(WHITE - 0.0012, 0.02, LONG + 0.1).translate(0, KEY_TOP - 0.01, FRONT - (LONG + 0.1) / 2 - PIVOT);
  const blackGeo = new THREE.BoxGeometry(0.0115, 0.024, 0.1, 1, 1, 1).translate(0, KEY_TOP + 0.002, FRONT - 0.052 - 0.05 - PIVOT);
  { const p = blackGeo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > KEY_TOP) { p.setX(i, p.getX(i) * 0.78); if (p.getZ(i) > FRONT - 0.06 - PIVOT) p.setZ(i, p.getZ(i) - 0.008); } blackGeo.computeVertexNormals(); }
  const whites = new THREE.InstancedMesh(whiteGeo, new THREE.MeshStandardMaterial({ roughness: 0.28, color: '#ffffff' }), 52);
  const blacks = new THREE.InstancedMesh(blackGeo, new THREE.MeshStandardMaterial({ roughness: 0.22, color: '#ffffff', envMapIntensity: 1.4 }), 36);
  const keys = {}, tint = new THREE.Color();
  let w = 0, b = 0;
  for (let m = 21; m <= 108; m++) {
    const black = isBlack(m), mesh = black ? blacks : whites, i = black ? b++ : w++;
    keys[m] = { m, black, mesh, i, down: 0, held: false, glow: 0 };
    // old ivory: no two keys have yellowed alike
    keys[m].color = new THREE.Color(black ? '#0e0b0b' : '#e3d2ac').offsetHSL(0, 0, black ? 0 : ((m * 7919) % 13) * 0.006 - 0.045);
    mesh.setColorAt(i, keys[m].color);
  }
  for (const k of [whites, blacks]) { k.receiveShadow = true; k.frustumCulled = false; group.add(k); }
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), hot = new THREE.Color('#ffb765');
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

  const light = new THREE.PointLight('#ffb978', 0.5, 2.2, 2);
  light.position.set(0, 1.1, 0.34);
  group.add(light);
  const candle = [-1, 1].map((s) => { const l = new THREE.PointLight('#ff9a4a', 0.4, 3, 2); l.position.set(s * 0.62, 1.22, 0.2); group.add(l); return l; });

  const works = buildWorks(group);
  let pulse = 0;
  const pressed = new Set();
  const SPEED = 0.075, col = new THREE.Color();

  return {
    group, whites, blacks, keys, paper, letters,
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
          g.fillStyle = black ? '#d9c39a' : '#5b1220'; g.font = '700 46px Grenze, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 32, 36);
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
        k.mesh.setColorAt(k.i, tint.copy(k.color).lerp(hot, k.down * (k.black ? 0.28 : 0.4)));
        k.mesh.instanceColor.needsUpdate = true;
      }
      pulse *= Math.exp(-dt * 1.9);
      works.update(dt, time, keys, roll && !roll.live, shown, pulse);
      rose.material.color.setScalar(0.5 + pulse * 1.7);
      const flick = calm ? 1 : 1 + 0.06 * Math.sin(time * 9.1) + 0.05 * Math.sin(time * 14.7 + 1);
      light.intensity = 0.26 + pulse * 0.4;
      flames.forEach(({ f, glow }, i) => {
        const j = calm ? 0 : Math.sin(time * (7 + i) + i * 2) * 0.08 + Math.sin(time * 17 + i) * 0.04;
        f.scale.set(0.028 * (1 - j * 0.5), 0.062 * (1 + j + pulse * 0.25), 1);
        f.material.rotation = j * 0.4;
        glow.material.opacity = 0.75 * flick + pulse * 0.4;
        candle[i].intensity = (0.42 + pulse * 0.25) * flick;
      });
      // the paper, and the holes that travel down to the bar
      if (roll) {
        const go = pos * SPEED;
        paperMap.offset.y = go / (W.y1 - W.y0);
        spools[0].rotation.x = spools[1].rotation.x = go / 0.018;
      }
      let n = 0;
      if (roll) for (const turn of roll.live ? [0] : [-1, 0, 1]) for (const note of roll.notes) {
        const start = note.t + turn * roll.length, end = start + Math.min(note.d, roll.live ? Math.max(0.05, pos - note.t) : 9);
        let y0 = W.bar + (start - pos) * SPEED + 0.0015, y1 = W.bar + (end - pos) * SPEED - 0.0015;
        if (turn === -1 && pos > 6) continue;
        y0 = Math.max(y0, W.y0 + 0.034); y1 = Math.min(y1, W.y1 - 0.034);
        if (y1 - y0 < 0.0012 || n >= HOLES) continue;
        const live = start <= pos && end >= pos;
        M.makeScale(0.0036, y1 - y0, 1).setPosition(((note.m - 21) / 87 - 0.5) * 0.262, (y0 + y1) / 2, W.z + 0.001);
        holes.setMatrixAt(n, M);
        holes.setColorAt(n, live ? col.set('#ffce7a') : col.set('#3a1206'));
        n++;
      }
      holes.count = n;
      holes.instanceMatrix.needsUpdate = true;
      holes.instanceColor.needsUpdate = true;
      return pulse;
    },
  };
}
