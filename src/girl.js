import * as THREE from 'three';
import { Doll, canvas, rim, v3, lerp, clamp, smooth, damp } from './kit.js';
import { KEY_TOP, keyX, isBlack } from './piano.js';

// The pianist: a porcelain automaton in an ivory lace gown, under a lace veil. She faces +z in her own space, and +x is her left.
// Every part is stiff and hangs on a joint, as on a real doll. Only the skirt and the veil are cloth, and the long hair lies between head and shoulders.

const SKIN = '#ece2dc', IVORY = '#c9c1b4', PEARL = '#e4ddd2', INK = '#131118', BRASS = '#a8803f', HAIR = '#0c0a11';
const HIPS = 0, TORSO = 1, NECK = 2, HEAD = 3, UPPER = 4, FORE = 6, PALM = 8, FINGER = 10, KEYB = 40, GEAR = 41, BOOT = 43, SHOULDERS = 45, BONES = 46;
// The piano plays by itself from the first note on. Her fingers only follow it, this many seconds late.
const LATE = 0.07;
const UP_LEN = 0.245, FORE_LEN = 0.225;

// lengths of the finger bones and where they start on the hand, thumb first (x is toward the thumb)
const FINGERS = [
  { x: 0.03, y: -0.006, z: 0.026, l: [0.036, 0.028, 0.022], r: 0.0088 },
  { x: 0.027, y: 0, z: 0.08, l: [0.038, 0.024, 0.019], r: 0.0076 },
  { x: 0.009, y: 0.002, z: 0.084, l: [0.042, 0.027, 0.02], r: 0.0078 },
  { x: -0.009, y: 0.001, z: 0.08, l: [0.039, 0.025, 0.019], r: 0.0074 },
  { x: -0.026, y: -0.002, z: 0.072, l: [0.031, 0.019, 0.017], r: 0.0066 },
];
// where each finger likes to be, measured across the keys from the middle of the hand
const REACH = [0.05, 0.026, 0.004, -0.018, -0.043];

const lathe = (pts, n = 20) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
const ball = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);

// A surface through rings, written as f(u, v) → [x, y, z]
function surface(f, nu, nv, closed = true) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...f(i / nu, j / nv)); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (closed) { // no visible seam where the ends meet
    const n = g.attributes.normal;
    for (let j = 0; j <= nv; j++) {
      const a = j * (nu + 1), b = a + nu, t = v3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, t.x, t.y, t.z); n.setXYZ(b, t.x, t.y, t.z);
    }
  }
  return g;
}

// A lock of hair or a ribbon: a flat strand along a curve, lying against the point `inside`.
function strand(points, width, thick, inside, steps = 14, tip = 0.15) {
  const curve = new THREE.CatmullRomCurve3(points), P = v3(), T = v3(), O = v3(), S = v3();
  return surface((u, v) => {
    curve.getPoint(v, P); curve.getTangent(v, T);
    O.copy(P).sub(inside).normalize(); S.crossVectors(T, O).normalize(); O.crossVectors(S, T).normalize();
    const a = -u * Math.PI * 2, k = v < 0.7 ? 1 : lerp(1, tip, smooth(0.7, 1, v)), w = (width * k) / 2, h = (thick * k) / 2;
    return P.addScaledVector(S, Math.cos(a) * w).addScaledVector(O, Math.sin(a) * h).toArray();
  }, 8, steps);
}

// ── the porcelain face
const gauss = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
function headPoint(x, y, z, grow = 0) {
  const low = Math.max(0, -y);
  let px = x * 0.0725 * (1 - 0.29 * low ** 1.9), py = y * 0.101, pz = z * 0.086 * (1 - 0.1 * low);
  if (z > 0) {
    const w = smooth(0, 0.45, z), ax = Math.abs(px);
    const bridge = smooth(-0.031, -0.021, py) * (1 - smooth(-0.018, 0.026, py));
    pz += w * (
      0.0155 * Math.exp(-((px / (0.0062 + 0.004 * bridge)) ** 2)) * bridge
      - 0.0075 * gauss(ax, py, 0.031, 0.007, 0.017, 0.013)
      + 0.0034 * gauss(px, py, 0, -0.0505, 0.018, 0.0065) - 0.0035 * gauss(px, py, 0, -0.0635, 0.016, 0.005)
      + 0.006 * gauss(px, py, 0, -0.084, 0.018, 0.013) + 0.003 * gauss(ax, py, 0.038, -0.022, 0.017, 0.017)
      + 0.002 * gauss(ax, py, 0.026, 0.028, 0.02, 0.007));
  }
  const g = 1 + grow;
  return [px * g, py * g + 0.095, pz * g + 0.012];
}
function headGeometry() {
  const g = surface((u, v) => {
    const a = u * Math.PI * 2 + Math.PI, t = Math.PI * v;
    return headPoint(Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a));
  }, 140, 110);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.16 + 0.5, (p.getY(i) - 0.095) / 0.22 + 0.5);
  return g;
}
function faces() {
  const S = 1024, X = (m) => (m / 0.16 + 0.5) * S, Y = (m) => (0.5 - m / 0.22) * S;
  const draw = (state, glow) => canvas(S, S, (g) => {
    g.fillStyle = glow ? '#000' : SKIN; g.fillRect(0, 0, S, S);
    if (!glow) {
      for (const s of [-1, 1]) { // blush, and smoke around the eyes
        let r = g.createRadialGradient(X(s * 0.037), Y(-0.022), 0, X(s * 0.037), Y(-0.022), 110);
        r.addColorStop(0, 'rgba(190,80,95,.26)'); r.addColorStop(1, 'rgba(190,80,95,0)'); g.fillStyle = r; g.fillRect(0, 0, S, S);
        g.save(); g.translate(X(s * 0.032), Y(0.009)); g.scale(1, 0.62);
        r = g.createRadialGradient(0, 0, 40, 0, 0, 150); r.addColorStop(0, 'rgba(50,12,30,.78)'); r.addColorStop(0.55, 'rgba(80,20,45,.4)'); r.addColorStop(1, 'rgba(80,20,45,0)');
        g.fillStyle = r; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.restore();
      }
    }
    for (const s of [-1, 1]) {
      const cx = X(s * 0.031), cy = Y(0.005), hw = 104, up = [40, 18, -10][state], down = 30;
      const lid = () => { g.moveTo(cx - hw * s * 0.9, cy + 14); g.bezierCurveTo(cx - hw * s * 0.5, cy + 6 - up, cx + hw * s * 0.45, cy - 6 - up, cx + hw * s, cy - 6); };
      const eye = () => { g.beginPath(); lid(); g.bezierCurveTo(cx + hw * s * 0.5, cy + down, cx - hw * s * 0.4, cy + down + 6, cx - hw * s * 0.9, cy + 14); g.closePath(); };
      if (state < 2) {
        g.save(); eye(); g.clip();
        if (!glow) { g.fillStyle = '#e9e2e0'; g.fillRect(0, 0, S, S); }
        const iy = cy - 6 + state * 10, ir = 50;
        const r = g.createRadialGradient(cx, iy + 10, 6, cx, iy, ir);
        if (glow) { r.addColorStop(0, '#2a6f9c'); r.addColorStop(0.7, '#2b8ee6'); r.addColorStop(1, '#041022'); } else { r.addColorStop(0, '#d8f6ff'); r.addColorStop(0.55, '#2f8fe0'); r.addColorStop(1, '#06122e'); }
        g.fillStyle = r; g.beginPath(); g.arc(cx, iy, ir, 0, 7); g.fill();
        g.fillStyle = glow ? '#000' : '#0a0406'; g.beginPath(); g.arc(cx, iy, 17, 0, 7); g.fill();
        // the iris is a shutter
        g.strokeStyle = glow ? '#000' : '#08203f'; g.lineWidth = 3;
        for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; g.beginPath(); g.moveTo(cx + Math.cos(a) * 17, iy + Math.sin(a) * 17); g.lineTo(cx + Math.cos(a + 0.7) * ir, iy + Math.sin(a + 0.7) * ir); g.stroke(); }
        if (!glow) { g.fillStyle = '#fff'; g.beginPath(); g.arc(cx - 15, iy - 17, 9, 0, 7); g.fill(); g.fillStyle = 'rgba(20,0,10,.35)'; g.fillRect(cx - hw, cy - up - 20, hw * 2, 26); }
        g.restore();
      }
      if (glow) continue;
      // the lid with its lashes
      g.strokeStyle = '#0a0508'; g.lineCap = 'round'; g.lineWidth = 13; g.beginPath(); lid(); g.stroke();
      g.lineWidth = 8; g.beginPath(); g.moveTo(cx + hw * s * 0.86, cy - 6 - up * 0.2); g.quadraticCurveTo(cx + hw * s * 1.12, cy - 14, cx + hw * s * 1.3, cy - 34); g.stroke();
      g.lineWidth = 4;
      for (let i = 1; i < 5; i++) { const t = i / 5, x = cx + hw * s * (t * 1.5 - 0.6), y = cy - up * 0.78 * (1 - (t - 0.45) ** 2 * 2.4) + (state === 2 ? 8 : 0), d = state === 2 ? 20 : -20; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 * s, y + d); g.stroke(); }
      g.lineWidth = 3; g.strokeStyle = 'rgba(40,8,20,.8)'; g.beginPath(); g.moveTo(cx - hw * s * 0.6, cy + down - 2); g.quadraticCurveTo(cx + hw * s * 0.3, cy + down + 8, cx + hw * s, cy - 2); g.stroke();
      // brow
      g.lineWidth = 9; g.strokeStyle = '#1b1016'; g.beginPath(); g.moveTo(X(s * 0.013), Y(0.029)); g.quadraticCurveTo(X(s * 0.034), Y(0.0385), X(s * 0.05), Y(0.027)); g.stroke();
      // the seam where the jaw moves, and the one below the eye
      g.lineWidth = 3.4; g.strokeStyle = 'rgba(40,18,22,.85)'; g.beginPath(); g.moveTo(X(s * 0.0175), Y(-0.052)); g.quadraticCurveTo(X(s * 0.021), Y(-0.07), X(s * 0.019), Y(-0.1)); g.stroke();
      g.lineWidth = 2.6; g.beginPath(); g.moveTo(cx + 8 * s, cy + down + 6); g.lineTo(cx + 11 * s, Y(-0.036)); g.stroke();
    }
    if (glow) return;
    // lips
    const ly = Y(-0.0505), lw = 104;
    g.fillStyle = '#7d162c'; g.beginPath(); g.moveTo(S / 2 - lw, ly + 1); g.bezierCurveTo(S / 2 - 60, ly - 12, S / 2 - 20, ly - 24, S / 2, ly - 15); g.bezierCurveTo(S / 2 + 20, ly - 24, S / 2 + 60, ly - 12, S / 2 + lw, ly + 1); g.bezierCurveTo(S / 2 + 48, ly + 34, S / 2 - 48, ly + 34, S / 2 - lw, ly + 1); g.fill();
    g.strokeStyle = '#1d0309'; g.lineWidth = 4; g.beginPath(); g.moveTo(S / 2 - lw - 6, ly - 5); g.quadraticCurveTo(S / 2 - 50, ly + 7, S / 2, ly + 4); g.quadraticCurveTo(S / 2 + 50, ly + 7, S / 2 + lw + 6, ly - 5); g.stroke();
    g.fillStyle = 'rgba(255,190,200,.25)'; g.beginPath(); g.ellipse(S / 2, ly + 17, 26, 5, 0, 0, 7); g.fill();
    // a crack, mended with gold
    g.strokeStyle = '#b98a3e'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(0.058), Y(0.012)); g.lineTo(X(0.05), Y(-0.008)); g.lineTo(X(0.054), Y(-0.02)); g.lineTo(X(0.044), Y(-0.036)); g.moveTo(X(0.054), Y(-0.02)); g.lineTo(X(0.062), Y(-0.034)); g.stroke();
  });
  return [0, 1, 2].map((s) => ({ map: draw(s, false), glow: draw(s, true) }));
}

// ── lace and ink, drawn with a few flowers
function flower(g, x, y, r, petals = 6, fill = 0) {
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2 + r;
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, r * 0.2); g.bezierCurveTo(r * 0.55, r * 0.35, r * 0.5, r, 0, r); g.bezierCurveTo(-r * 0.5, r, -r * 0.55, r * 0.35, 0, r * 0.2);
    if (fill) { g.globalAlpha = fill; g.fill(); g.globalAlpha = 1; } g.stroke(); g.restore();
  }
  g.beginPath(); g.arc(x, y, r * 0.2, 0, 7); g.stroke();
}
function vine(g, x0, y0, x1, y1, leaves, size, bow = 0.25) {
  const dx = x1 - x0, dy = y1 - y0, cx = (x0 + x1) / 2 - dy * bow, cy = (y0 + y1) / 2 + dx * bow;
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  for (let i = 1; i <= leaves; i++) {
    const t = i / (leaves + 0.5), q = 1 - t, x = q * q * x0 + 2 * q * t * cx + t * t * x1, y = q * q * y0 + 2 * q * t * cy + t * t * y1, a = Math.atan2(dy, dx) + (i % 2 ? 0.95 : -0.95);
    g.beginPath(); g.ellipse(x + Math.cos(a) * size, y + Math.sin(a) * size, size, size * 0.42, a, 0, 7); g.globalAlpha = 0.75; g.fill(); g.globalAlpha = 1;
  }
}
const repeat = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
function mantilla() { // a fine net, with sprigs, and a heavy flowered border along the hem
  const t = canvas(512, 1024, (g, w, h) => {
    g.fillStyle = 'rgba(255,255,255,.17)'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1.4;
    for (let i = -h; i < w + h; i += 9) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.moveTo(i, 0); g.lineTo(i - h, h); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.fillStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3;
    for (const [x, y, r] of [[120, 90, 34], [380, 230, 36], [120, 390, 38], [390, 540, 38], [130, 660, 34]]) { flower(g, x, y, r, 5, 0.35); vine(g, x + 20, y + 14, x + 84, y + 60, 4, 9); vine(g, x - 18, y + 16, x - 70, y + 70, 4, 9, -0.25); }
    g.lineWidth = 4;
    for (const o of [-w, 0, w]) {
      flower(g, 128 + o, 830, 58, 7, 0.5); flower(g, 384 + o, 800, 48, 6, 0.5); flower(g, 256 + o, 900, 38, 6, 0.5); flower(g, 0 + o, 905, 38, 6, 0.5);
      vine(g, 180 + o, 800, 340 + o, 740, 7, 15); vine(g, 430 + o, 770, 560 + o, 760, 6, 15, -0.3); vine(g, 60 + o, 780, 30 + o, 700, 4, 13);
    }
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, 950, w, 40);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64 - 32, h); g.lineTo(i * 64 - 32, 1000); g.quadraticCurveTo(i * 64, 930, i * 64 + 32, 1000); g.lineTo(i * 64 + 32, h); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.lineWidth = 5; g.strokeStyle = '#fff';
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64 - 32, 1004); g.quadraticCurveTo(i * 64, 930, i * 64 + 32, 1004); g.stroke(); g.beginPath(); g.arc(i * 64, 938, 7, 0, 7); g.stroke(); }
  });
  t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function brocade() { // white flowers on ivory
  const t = repeat(canvas(512, 1024, (g, w, h) => {
    g.fillStyle = '#b9b9b9'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.95)'; g.fillStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3;
    for (let k = 0; k < 6; k++) for (const o of [-w, 0, w]) { const y = 90 + k * 170, x = (k % 2 ? 128 : 384) + o; flower(g, x, y, 54, 7, 0.55); vine(g, x + 50, y + 20, x + 190, y + 90, 7, 15); vine(g, x - 50, y + 20, x - 180, y - 60, 6, 13, -0.3); }
  }));
  t.repeat.set(0.34, 1);
  return t;
}
function tattoos() {
  return repeat(canvas(512, 1024, (g, w, h) => {
    g.fillStyle = SKIN; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(24,22,32,.88)'; g.fillStyle = 'rgba(24,22,32,.62)'; g.lineWidth = 4;
    for (const o of [-w, 0, w]) {
      flower(g, 130 + o, 330, 62, 7, 0.3); flower(g, 130 + o, 330, 32, 5, 0.4); vine(g, 175 + o, 380, 330 + o, 470, 7, 19); vine(g, 110 + o, 265, 170 + o, 130, 6, 17);
      flower(g, 380 + o, 640, 56, 6, 0.3); flower(g, 380 + o, 640, 28, 5, 0.4); vine(g, 330 + o, 690, 190 + o, 800, 7, 19, -0.25); vine(g, 400 + o, 580, 470 + o, 450, 5, 17);
      // a moth
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(130 + o, 610); g.bezierCurveTo(130 + s * 50 + o, 540, 130 + s * 105 + o, 545, 130 + s * 92 + o, 605); g.bezierCurveTo(130 + s * 85 + o, 650, 130 + s * 30 + o, 640, 130 + o, 630); g.globalAlpha = 0.4; g.fill(); g.globalAlpha = 1; g.stroke(); g.beginPath(); g.arc(130 + s * 62 + o, 592, 11, 0, 7); g.stroke(); }
      g.beginPath(); g.ellipse(130 + o, 622, 8, 34, 0, 0, 7); g.fill();
      // a crescent and stars
      g.beginPath(); g.arc(380 + o, 250, 40, 0.6, 5.2); g.quadraticCurveTo(372 + o, 250, 413 + o, 272); g.fill();
      for (const [x, y] of [[440, 210], [455, 300], [330, 180], [40, 480], [250, 560], [270, 880]]) { g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 13; g.lineTo(x + o + Math.cos(i * 0.785) * r, y + Math.sin(i * 0.785) * r); } g.fill(); }
    }
    g.fillStyle = 'rgba(24,22,32,.8)'; g.fillRect(0, 905, w, 10); g.fillRect(0, 925, w, 4);
  }));
}

export function buildGirl(scene) {
  const skin = new Doll(), inked = new Doll(), cloth = new Doll(), metal = new Doll(), hair = new Doll();

  // ── torso, measured from the waist
  const RINGS = [[-0.03, 0.098, 0.08, 0], [0, 0.09, 0.072, 0], [0.06, 0.099, 0.078, 0.002], [0.12, 0.116, 0.086, 0.006], [0.18, 0.127, 0.09, 0.008], [0.23, 0.134, 0.082, 0.002], [0.275, 0.128, 0.068, -0.003], [0.305, 0.09, 0.054, -0.006], [0.325, 0.05, 0.044, -0.004], [0.345, 0.037, 0.037, 0]];
  const ring = (y) => { let i = 1; while (i < RINGS.length - 1 && RINGS[i][0] < y) i++; const a = RINGS[i - 1], b = RINGS[i], t = smooth(a[0], b[0], y) * 0.4 + clamp((y - a[0]) / (b[0] - a[0])) * 0.6; return [1, 2, 3].map((k) => lerp(a[k], b[k], t)); };
  const bodice = surface((u, v) => {
    const a = u * Math.PI * 2, y = lerp(-0.03, 0.345, 1 - v), [rx, rz, oz] = ring(y), s = Math.sin(a), c = Math.cos(a);
    const x = s * rx, bust = c > 0 ? 0.022 * (gauss(Math.abs(x), y, 0.052, 0.165, 0.036, 0.034)) : 0;
    return [x, y, c * rz + oz + bust];
  }, 48, 40);
  cloth.add(TORSO, bodice, IVORY);
  { // porcelain above the neckline, lace below it
    const { position: p, color: c } = cloth.parts[0].attributes, a = new THREE.Color(SKIN);
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.232) c.setXYZ(i, a.r, a.g, a.b);
  }
  // a scalloped lace edge along the neckline, and straps
  const around = (y, out, a) => { const [rx, rz, oz] = ring(y); return [Math.sin(a) * (rx + out), y, Math.cos(a) * (rz + out) + oz]; };
  cloth.add(TORSO, surface((u, v) => { const a = u * Math.PI * 2, y = 0.236 - v * (0.026 + 0.009 * Math.abs(Math.sin(a * 14))); const p = around(y, 0.004 + 0.007 * v + 0.0018 * Math.cos(a * 56), a); return [p[0], p[1], p[2] + (p[2] > 0 ? 0.01 * v : 0)]; }, 224, 4), PEARL);
  for (const s of [-1, 1]) cloth.add(TORSO, strand([v3(s * 0.082, 0.226, 0.082), v3(s * 0.09, 0.285, 0.058), v3(s * 0.09, 0.309, 0.0), v3(s * 0.088, 0.282, -0.056), v3(s * 0.08, 0.226, -0.078)], 0.022, 0.004, v3(s * 0.085, 0.2, 0), 20, 1), PEARL);
  // seams of the bodice, and pearls down the front
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    if (Math.abs(a - Math.PI) < 0.5) continue;
    const pts = [-0.02, 0.03, 0.08, 0.125].map((y) => v3(...around(y, 0.001, a)));
    cloth.add(TORSO, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.0017, 5), PEARL);
  }
  for (let i = 0; i < 7; i++) { const p = around(0.004 + i * 0.02, 0.002, 0); cloth.add(TORSO, ball(0.0042, 8, 6), '#f3eee6', ...p); }
  metal.add(TORSO, new THREE.TorusGeometry(0.039, 0.0035, 8, 32), BRASS, 0, 0.338, 0, Math.PI / 2);

  // ── the window in her back: clockwork, and the key that winds it
  const by = 0.062, bz = -0.074;
  cloth.add(TORSO, new THREE.CylinderGeometry(0.047, 0.05, 0.016, 32), '#050407', 0, by, bz + 0.002, Math.PI / 2);
  metal.add(TORSO, new THREE.TorusGeometry(0.048, 0.0055, 8, 36), BRASS, 0, by, bz - 0.006);
  for (let i = 0; i < 12; i++) metal.add(TORSO, ball(0.004, 6, 5), BRASS, Math.sin(i * 0.5236) * 0.056, by + Math.cos(i * 0.5236) * 0.056, bz - 0.002);
  const cog = (r, teeth) => {
    const s = new THREE.Shape();
    for (let i = 0; i < teeth * 4; i++) { const a = (i / (teeth * 4)) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.84; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    for (let i = 0; i < 5; i++) { const h = new THREE.Path(); h.absarc(Math.cos(i * 1.2566) * r * 0.5, Math.sin(i * 1.2566) * r * 0.5, r * 0.17, 0, 7); s.holes.push(h); }
    return new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false });
  };
  metal.add(GEAR, cog(0.026, 14), '#c49a52', 0, 0, -0.0015);
  metal.add(GEAR + 1, cog(0.018, 10), '#8a5a2a', 0, 0, -0.0015);
  metal.add(KEYB, new THREE.CylinderGeometry(0.0055, 0.0055, 0.085, 10), BRASS, 0, 0, -0.042, Math.PI / 2);
  metal.add(KEYB, new THREE.CylinderGeometry(0.009, 0.009, 0.01, 12), BRASS, 0, 0, -0.012, Math.PI / 2);
  for (const s of [-1, 1]) {
    metal.add(KEYB, new THREE.TorusGeometry(0.021, 0.0052, 8, 24), BRASS, s * 0.027, 0, -0.088);
    metal.add(KEYB, new THREE.TorusGeometry(0.008, 0.003, 6, 14), BRASS, s * 0.027, 0, -0.088);
  }

  // a narrow lace sash
  cloth.add(TORSO, surface((u, v) => { const a = u * Math.PI * 2; return [Math.sin(a) * (0.0935 + 0.003 * Math.sin(v * 3.14)), lerp(0.012, -0.016, v), Math.cos(a) * (0.0755 + 0.003 * Math.sin(v * 3.14))]; }, 64, 4), PEARL);

  // ── neck: rings of brass around a dark column
  metal.add(NECK, new THREE.CylinderGeometry(0.021, 0.021, 0.1, 16), '#1c1512', 0, 0.035, 0);
  for (let i = 0; i < 7; i++) metal.add(NECK, new THREE.TorusGeometry(0.023, 0.0042, 8, 26), i % 2 ? '#7c5a2c' : BRASS, 0, 0.012 + i * 0.0105, 0, Math.PI / 2);

  // ── hair: long, black and loose, with a straight fringe
  const cap = surface((u, v) => { const a = u * Math.PI * 2 + Math.PI, t = Math.PI * v * 0.86; const p = headPoint(Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a) * 0.999, 0.075); const comb = 1 + 0.008 * Math.sin(a * 34); return [p[0] * comb, p[1] - 0.005, Math.min(p[2], 0.092) * comb - 0.002]; }, 160, 46);
  { // leave the face free
    const p = cap.attributes.position, keep = [], I = cap.index.array;
    for (let i = 0; i < I.length; i += 3) {
      const y = (p.getY(I[i]) + p.getY(I[i + 1]) + p.getY(I[i + 2])) / 3 - 0.095, z = (p.getZ(I[i]) + p.getZ(I[i + 1]) + p.getZ(I[i + 2])) / 3;
      if (z < 0.02 + 0.09 * smooth(0.02, 0.085, y) && y > -0.088) keep.push(I[i], I[i + 1], I[i + 2]);
    }
    cap.setIndex(keep);
  }
  hair.add(HEAD, cap, HAIR);
  const mid = v3(0, 0.09, 0);
  for (let i = -7; i <= 7; i++) { // straight fringe
    const a = i * 0.118, P = (up, out) => { const h = headPoint(Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up), out); return v3(...h); };
    hair.add(HEAD, strand([P(1.35, 0.075), P(1.0, 0.105), P(0.66, 0.125), P(0.36 - 0.015 * Math.abs(i % 2), 0.135)], 0.0175, 0.0075, mid, 12, 0.72), i % 3 ? HAIR : '#15111d');
  }
  const fall = (y) => smooth(-0.04, -0.17, y); // below the chin it lies on the shoulders
  for (const s of [-1, 1]) {
    for (const [a, x, z, end, w] of [[0.98, 0.074, 0.106, -0.4, 0.036], [1.14, 0.092, 0.1, -0.43, 0.042], [1.3, 0.108, 0.088, -0.4, 0.042], [1.46, 0.06, 0.112, -0.36, 0.034], [1.2, 0.083, 0.112, -0.33, 0.03]]) {
      const P = (up, out) => v3(...headPoint(s * Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up), out));
      hair.hang(HEAD, SHOULDERS, fall, strand([P(1.15, 0.08), P(0.6, 0.11), P(0.1, 0.13), P(-0.35, 0.15), v3(s * (x - 0.004), -0.07, 0.05), v3(s * x, -0.15, z - 0.012), v3(s * (x + 0.004), -0.25, z + 0.022), v3(s * (x - 0.004), end + 0.07, z + 0.012), v3(s * (x + 0.003), end, z + 0.008)], w, 0.011, v3(0, -0.02, -0.02), 40, 0.2), a > 1.1 ? HAIR : '#15111d');
    }
  }
  for (let i = -5; i <= 5; i++) { // down the back, ending above the key
    const a = Math.PI + i * 0.2, P = (up, out) => v3(...headPoint(Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up), out)), x = -i * 0.0185, z = -0.104 + 0.0009 * i * i;
    hair.hang(HEAD, SHOULDERS, fall, strand([P(1.0, 0.08), P(0.4, 0.1), P(-0.2, 0.11), v3(x * 0.85, -0.06, -0.075), v3(x, -0.15, z), v3(x * 1.05, -0.21, z - 0.002), v3(x, -0.265 + 0.012 * Math.cos(i * 2.2), z + 0.004)], 0.027, 0.012, v3(0, 0, 0.03), 26, 0.4), i % 3 ? HAIR : '#171220');
  }

  // ── arms and hands. x is mirrored for the other side
  for (const side of [0, 1]) {
    const s = side ? -1 : 1, U = UPPER + side, F = FORE + side, H = PALM + side; // side 0 is her left
    metal.add(U, ball(0.03, 18, 14), BRASS, 0, 0.004, 0);
    skin.add(U, ball(0.036, 20, 14), SKIN, 0, 0.012, 0);
    metal.add(U, new THREE.TorusGeometry(0.0335, 0.0016, 6, 24), BRASS, 0, 0.034, 0, Math.PI / 2);
    inked.add(U, lathe([[0, 0], [0.033, 0.01], [0.034, 0.07], [0.0325, 0.12], [0.028, 0.19], [0.0275, 0.222], [0.02, 0.232], [0, 0.234]], 28), '#ffffff');
    metal.add(F, ball(0.0245, 18, 14), BRASS);
    metal.add(F, new THREE.CylinderGeometry(0.0085, 0.0085, 0.056, 12), '#5c4020', 0, 0, 0, 0, 0, Math.PI / 2);
    inked.add(F, lathe([[0, 0.012], [0.02, 0.014], [0.0275, 0.03], [0.029, 0.065], [0.0255, 0.12], [0.0195, 0.18], [0.0165, 0.208], [0.012, 0.214], [0, 0.215]], 28), '#ffffff');
    metal.add(F, new THREE.TorusGeometry(0.0255, 0.0016, 6, 22), BRASS, 0, 0.115, 0, Math.PI / 2);
    // a gathered cuff, white with black dots
    const puff = (u, v) => { const a = u * Math.PI * 2, t = v * Math.PI * 2, r = 0.029 + 0.0105 * Math.cos(t) * (1 + 0.22 * Math.cos(a * 11)) + 0.002 * Math.cos(a * 5); return [Math.sin(a) * r, 0.176 + 0.021 * Math.sin(t) + 0.004 * Math.sin(a * 11), Math.cos(a) * r]; };
    cloth.add(F, surface(puff, 88, 14), '#d8d0c4');
    for (let i = 0; i < 34; i++) { const [x, y, z] = puff((i * 0.618) % 1, ((i * 0.37) % 1) * 0.62 - 0.31); cloth.add(F, ball(0.0026, 6, 5), INK, x, y, z); }
    metal.add(H, ball(0.0135), BRASS);
    // palm, a thin porcelain shell
    skin.add(H, surface((u, v) => {
      const a = u * Math.PI * 2, t = v * Math.PI, z = 0.044 - Math.cos(t) * 0.041, w = lerp(0.021, 0.037, smooth(0, 0.06, z)) * Math.sin(t) ** 0.45, h = lerp(0.0125, 0.0105, z / 0.09) * Math.sin(t) ** 0.6;
      return [s * -Math.sin(a) * w * (s < 0 ? 1 : 1), Math.cos(a) * h, z];
    }, 24, 18), SKIN);
    FINGERS.forEach((f, i) => {
      metal.add(H, ball(f.r * 1.02, 10, 8), '#6b4b24', s * -f.x, f.y, f.z);
      f.l.forEach((len, j) => {
        const B = FINGER + side * 15 + i * 3 + j, r = f.r * (1 - j * 0.1), r2 = r * (j === 2 ? 0.66 : 0.88);
        skin.add(B, lathe([[0, 0.001], [r * 0.8, 0.0025], [r, r * 0.8], [(r + r2) / 2 * 0.98, len * 0.55], [r2, len - r2 * (j === 2 ? 0.9 : 0.4)], [r2 * 0.72, len - r2 * (j === 2 ? 0.3 : 0.12)], [0, len]], 12), SKIN);
        if (j) metal.add(B, ball(r * 0.9, 9, 7), '#6b4b24');
        if (j === 2) { const nail = ball(1, 10, 8); nail.scale(r2 * 0.78, len * 0.32, r2 * 0.4); cloth.add(B, nail, '#1a0209', 0, len * 0.72, r2 * 0.62); }
      });
    });
    // boots
    const b = BOOT + side;
    cloth.add(b, lathe([[0.034, 0.02], [0.03, 0.06], [0.029, 0.09], [0.036, 0.16], [0.042, 0.24], [0, 0.245]], 16), IVORY);
    const toe = ball(1, 18, 12); toe.scale(0.034, 0.03, 0.075); cloth.add(b, toe, IVORY, 0, 0.034, 0.045);
    cloth.add(b, new THREE.BoxGeometry(0.056, 0.016, 0.1), '#8d857a', 0, 0.01, 0.065);
    cloth.add(b, new THREE.CylinderGeometry(0.02, 0.014, 0.05, 12), '#8d857a', 0, 0.025, -0.012);
    for (let i = 0; i < 4; i++) metal.add(b, new THREE.TorusGeometry(0.0315, 0.0016, 5, 20), BRASS, 0, 0.075 + i * 0.024, 0, Math.PI / 2);
  }

  // ── materials
  const bones = Array.from({ length: BONES }, () => { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; });
  const skeleton = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4()));
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });
  const porcelain = rim(std({ roughness: 0.3, envMapIntensity: 0.7, side: THREE.FrontSide }), '#8fa2d8', 3, 0.22);
  const satin = rim(std({ roughness: 0.7, envMapIntensity: 0.6 }), '#7f9fd0', 3, 0.2);
  const tattooed = rim(new THREE.MeshStandardMaterial({ map: tattoos(), roughness: 0.32, envMapIntensity: 0.7 }), '#8fa2d8', 3, 0.22);
  const meshes = [skin.mesh(porcelain, skeleton), inked.mesh(tattooed, skeleton), cloth.mesh(satin, skeleton), metal.mesh(std({ roughness: 0.3, metalness: 0.85, envMapIntensity: 1.7 }), skeleton), hair.mesh(rim(std({ roughness: 0.36, envMapIntensity: 1.3 }), '#7f8fd8', 2.6, 0.32), skeleton)];
  const states = faces();
  const face = new Doll().add(HEAD, headGeometry(), '#ffffff').mesh(rim(new THREE.MeshStandardMaterial({ map: states[1].map, emissiveMap: states[1].glow, emissive: '#ffffff', emissiveIntensity: 1.4, roughness: 0.34, envMapIntensity: 0.6 }), '#8fa2d8', 3, 0.2), skeleton);
  meshes.push(face);
  meshes.forEach((m) => { m.userData.girl = true; scene.add(m); });

  // ── the gown: a sheet over the stool and the knees, or falling to the floor
  const NU = 128, NV = 40, SPLIT = NV - 6;
  const profile = (pts) => { const c = new THREE.CatmullRomCurve3(pts.map(([r, y]) => v3(r, y, 0)), false, 'centripetal'); return c.getSpacedPoints(NV); };
  const shapes = [[], []];
  for (let i = 0; i <= NU; i++) {
    const a = (i / NU) * Math.PI * 2, s = Math.abs(Math.sin(a)), c = Math.cos(a), f = Math.max(0, c);
    const W = lerp(0.092, 0.075, Math.abs(c)), p = 3;
    const e = c > 0 ? ((s / 0.225) ** p + (c / 0.455) ** p) ** (-1 / p) : ((s / 0.225) ** 2.4 + (-c / 0.215) ** 2.4) ** (-1 / 2.4);
    const top = lerp(lerp(0.545, 0.5, clamp(-c * 1.5)), 0.592, smooth(0, 0.7, f)), hem = lerp(0.03, 0.075, smooth(0.5, 1, f));
    shapes[0].push(profile([[W, 0.665], [W + 0.035, 0.625], [Math.max(W + 0.06, e * 0.62), top + 0.012], [e * 0.93, top], [e + 0.018, top - 0.06], [e + 0.035, (top + hem) / 2], [e + 0.075, hem]]));
    shapes[1].push(profile([[W, 1.03], [W + 0.04, 0.97], [0.158, 0.86], [0.2, 0.6], [0.245, 0.32], [0.315, 0.012]]));
  }
  const grid = (from, to, color, material) => {
    const n = (NU + 1) * (to - from + 1), g = new THREE.BufferGeometry(), uv = [], idx = [], col = [];
    for (let j = from; j <= to; j++) for (let i = 0; i <= NU; i++) { uv.push((i / NU) * 24, (to - j) / (to - from)); col.push(...color(i, j)); }
    for (let j = 0; j < to - from; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, material);
    m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.girl = true;
    scene.add(m);
    return m;
  };
  const pleat = (i) => { const a = (i / NU) * Math.PI * 2; return 0.6 * Math.cos(a * 16) + 0.4 * Math.cos(a * 7 + 1.3); };
  const ivory = new THREE.Color('#b8b0a3'), shade = new THREE.Color('#6f6a68'), mix = new THREE.Color();
  const velvet = rim(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, map: brocade(), roughness: 0.75, envMapIntensity: 0.5 }), '#7f9fd0', 2.6, 0.16);
  const lace = canvas(256, 128, (g, w, h) => {
    g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 5; g.fillRect(0, 0, w, 9);
    for (let k = 0; k < 4; k++) {
      const x = k * 64 + 32;
      g.lineWidth = 7; g.beginPath(); g.moveTo(x - 32, 8); g.lineTo(x - 32, 60); g.arc(x, 78, 32, Math.PI * 1.15, -0.15 * Math.PI, true); g.lineTo(x + 32, 8); g.stroke();
      g.lineWidth = 4; g.beginPath(); g.arc(x, 74, 15, 0, 7); g.moveTo(x, 10); g.lineTo(x, 58); g.moveTo(x - 30, 24); g.lineTo(x, 48); g.lineTo(x + 30, 24); g.stroke();
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.047) * 24, 74 + Math.sin(i * 1.047) * 24, 4, 0, 7); g.fill(); }
      g.beginPath(); g.arc(x, 74, 6, 0, 7); g.fill();
    }
  });
  lace.wrapS = THREE.RepeatWrapping; lace.colorSpace = THREE.NoColorSpace;
  const gown = grid(0, SPLIT, (i, j) => mix.copy(ivory).lerp(shade, clamp(-pleat(i) * 1.1) * smooth(4, 26, j)).toArray(), velvet);
  const hemLace = grid(SPLIT - 1, NV, () => [0.62, 0.59, 0.54], rim(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, alphaMap: lace, alphaTest: 0.45 }), '#7f9fd0', 2.6, 0.16));
  const P = new Float32Array((NU + 1) * (NV + 1) * 3), N = new Float32Array(P.length);

  // ── the veil: over the head, resting on the shoulders, shorter in front
  const VU = 72, VV = 34, veilGeo = new THREE.BufferGeometry(), rest = [], vuv = [], vi = [];
  for (let j = 0; j <= VV; j++) for (let i = 0; i <= VU; i++) {
    const u = (i / VU) * 2 - 1, t = j / VV, phi = u * 2.12, side = Math.abs(Math.sin(phi)), front = smooth(1.35, 2.12, Math.abs(phi));
    const S = Math.sin(phi), C = -Math.cos(phi), over = clamp(t / 0.4), down = clamp((t - 0.4) / 0.6);
    // on the head: a cap whose top sits a little behind the fringe
    const q = over * 1.62, hx = Math.sin(q) * S * 0.09, hy0 = 0.108 + Math.cos(q) * 0.105, hz0 = Math.sin(q) * C * 0.103 - 0.002;
    const lift = 0.3 * (1 - over * 0.8), hy = 0.108 + (hy0 - 0.108) * Math.cos(lift) - hz0 * Math.sin(lift), hz = (hy0 - 0.108) * Math.sin(lift) + hz0 * Math.cos(lift);
    // from the head down over the shoulders, in folds
    const fold = Math.cos(phi * 9) * 0.008 * down + Math.cos(phi * 4 + 1) * 0.006 * down;
    const spread = smooth(0.05, 0.6, down), rx = lerp(0.09, 0.18 + 0.03 * down, spread) + fold, rz = lerp(0.103, 0.128 + 0.012 * down, spread) + fold;
    const length = lerp(0.36, 0.27, front) - 0.02 * side, y = 0.104 - down * length;
    const p = j / VV <= 0.4 ? [hx, hy, hz] : [S * rx, y - 0.005, C * rz + lerp(-0.002, 0.012, spread)];
    rest.push(...p); vuv.push((i / VU) * 9, 1 - t); // the lace border of the texture lies at v = 0
  }
  for (let j = 0; j < VV; j++) for (let i = 0; i < VU; i++) { const a = j * (VU + 1) + i, b = a + VU + 1; vi.push(a, b, a + 1, b, b + 1, a + 1); }
  veilGeo.setAttribute('position', new THREE.Float32BufferAttribute(rest, 3).setUsage(THREE.DynamicDrawUsage));
  veilGeo.setAttribute('uv', new THREE.Float32BufferAttribute(vuv, 2)); veilGeo.setIndex(vi); veilGeo.computeVertexNormals();
  const veil = new THREE.Mesh(veilGeo, new THREE.MeshStandardMaterial({ map: mantilla(), color: '#d6d0c8', transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.9, envMapIntensity: 0.5 }));
  // the two front edges, beside her face, carry a lace border of their own
  veil.material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float edge = min(vMapUv.x, 9.0 - vMapUv.x) / 0.62;
      if (edge < 1.0) {
        vec2 cell = vec2(edge, fract(vMapUv.y * 15.0)) - vec2(0.52, 0.5); float ring = length(cell * vec2(1.0, 1.1)), petal = 0.27 + 0.07 * cos(atan(cell.y, cell.x) * 6.0);
        float knot = smoothstep(0.07, 0.02, abs(ring - petal)) + smoothstep(0.1, 0.07, ring) + smoothstep(0.1, 0.05, edge) + smoothstep(0.06, 0.02, abs(edge - 0.93));
        diffuseColor = vec4(diffuse, max(diffuseColor.a, 0.3 + 0.65 * min(1.0, knot)));
      }`);
  };
  veil.frustumCulled = false; veil.renderOrder = 2; veil.userData.girl = true; veil.matrixWorldAutoUpdate = true;
  scene.add(veil); meshes.push(veil);
  const h0 = v3(), h1 = v3();
  const drape = (time, calm) => {
    const p = veilGeo.attributes.position, H = bones[HEAD].matrixWorld, T = bones[SHOULDERS].matrixWorld;
    for (let k = 0; k < p.count; k++) {
      h0.fromArray(rest, k * 3);
      const s = smooth(0.06, -0.13, h0.y), low = smooth(-0.02, -0.26, h0.y);
      if (!calm) h0.z += Math.sin(time * 0.9 + h0.x * 22) * 0.004 * low;
      h1.copy(h0).applyMatrix4(T).addScaledVector(sway, 0); h0.applyMatrix4(H);
      h0.lerp(h1, s); p.setXYZ(k, h0.x - vel.x * 0.05 * low, h0.y, h0.z - vel.z * 0.05 * low);
    }
    p.needsUpdate = true;
    veilGeo.computeVertexNormals();
  };

  // ── the pose
  const root = new THREE.Matrix4(), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion();
  const q1 = v3(), q2 = v3(), q3 = v3(), X = v3(), Y = v3(), Z = v3();
  const frame = (out, p, y, zHint) => { Y.copy(y).normalize(); X.crossVectors(Y, zHint).normalize(); Z.crossVectors(X, Y); return out.makeBasis(X, Y, Z).setPosition(p); };
  // the middle joint of two bones that reach from a to b, bent toward the pole
  const bend = (a, b, l1, l2, pole, out) => {
    q1.copy(b).sub(a);
    const d = clamp(q1.length(), Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
    q1.normalize();
    q2.copy(pole).addScaledVector(q1, -pole.dot(q1)).normalize();
    const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    return out.copy(a).addScaledVector(q1, k).addScaledVector(q2, Math.sqrt(Math.max(0, l1 * l1 - k * k)));
  };
  const hands = [0, 1].map((side) => ({ side, sgn: side ? -1 : 1, x: side ? 0.16 : -0.22, z: 0.27, y: KEY_TOP + 0.05, wrist: v3(), f: v3(0, 0, -1), u: v3(0, 1, 0), tips: FINGERS.map(() => v3()), goal: FINGERS.map(() => v3()), press: 0, ready: false }));
  const S = v3(), El = v3(), T = v3(), K = v3(), J1 = v3(), J2 = v3(), pole = v3(), fwd = v3(), headPos = v3(), sway = v3(), vel = v3(), last = v3(), v = v3(), tipGoal = v3();
  const st = { x: 0, z: 0.64, yaw: Math.PI, up: 0, play: 1, lift: 0, walk: 0, phase: 0, look: v3(0, KEY_TOP, 0.12), lookYaw: 0, lookPitch: 0.4, lids: 1, blink: 2, lean: 0, wind: 0 };
  let shown = -1;

  function update(dt, time, piano, on, roll, pos, calm) {
    // body
    const up = smooth(0, 1, st.up), rising = Math.sin(clamp(st.up) * Math.PI);
    root.makeRotationY(st.yaw).setPosition(st.x, 0, st.z);
    vel.set(st.x, 0, st.z).sub(last).divideScalar(Math.max(dt, 1e-3)); last.set(st.x, 0, st.z);
    if (vel.length() > 5) vel.set(0, 0, 0);
    st.walk = damp(st.walk, clamp(vel.length() / 0.45), 8, dt);
    st.phase += dt * 6.4 * st.walk;
    const bob = Math.abs(Math.sin(st.phase)) * 0.012 * st.walk;
    const groove = calm ? 0 : st.play * (Math.sin(time * 0.72) * 0.035 + Math.sin(time * 1.44 + 0.6) * 0.02);
    const waist = lerp(0.665, 1.03, up) + bob, lean = lerp(0.1, 0, up) * st.play + rising * 0.42 + groove * 0.5 + (up > 0.5 ? 0.01 : 0);
    bones[HIPS].matrixWorld.makeRotationX(rising * 0.15).setPosition(0, waist, 0).premultiply(root);
    const torso = M.makeRotationFromEuler(E.set(lean, 0, groove * 0.6 + Math.sin(st.phase) * 0.02 * st.walk)).setPosition(0, waist, 0);
    const TW = bones[TORSO].matrixWorld.multiplyMatrices(root, torso);

    // head: it turns toward what she looks at
    headPos.set(0, 0.425, 0.002).applyMatrix4(TW);
    v.copy(st.look).sub(headPos);
    const yaw = Math.atan2(v.x, v.z) - st.yaw, wrapped = Math.atan2(Math.sin(yaw), Math.cos(yaw)), pitch = -Math.atan2(v.y, Math.hypot(v.x, v.z));
    st.lookYaw = damp(st.lookYaw, clamp(wrapped, -1.15, 1.15), 3.2, dt);
    st.lookPitch = damp(st.lookPitch, clamp(pitch, -0.35, 0.52), 3.2, dt);
    const nod = calm ? 0 : st.play * Math.sin(time * 1.44) * 0.03;
    Q.setFromEuler(E.set(0, st.yaw + st.lookYaw * 0.35, 0));
    bones[NECK].matrixWorld.makeRotationFromQuaternion(Q).setPosition(v.set(0, 0.345, 0).applyMatrix4(TW));
    bones[HEAD].matrixWorld.makeRotationFromEuler(E.set(st.lookPitch * 0.85 + nod, st.yaw + st.lookYaw, groove * 1.2 + 0.05 * Math.sin(time * 0.31), 'YXZ')).setPosition(headPos);
    bones[SHOULDERS].matrixWorld.copy(TW).multiply(M.makeTranslation(0, 0.425, 0.002));
    drape(time, calm);
    st.blink -= dt;
    if (st.blink < -0.13) st.blink = 2.4 + Math.random() * 4;
    const lids = st.blink < 0 ? 2 : st.lookPitch > 0.24 ? 1 : 0;
    if (lids !== shown) { face.material.map = states[lids].map; face.material.emissiveMap = states[lids].glow; shown = lids; }

    // clockwork
    st.wind += dt * (calm ? 0.2 : 0.55 + st.walk);
    bones[KEYB].matrixWorld.makeRotationZ(-st.wind).setPosition(0, by, bz - 0.006).premultiply(TW);
    bones[GEAR].matrixWorld.makeRotationZ(-st.wind).setPosition(-0.012, by + 0.008, bz - 0.0075).premultiply(TW);
    bones[GEAR + 1].matrixWorld.makeRotationZ(st.wind * 1.4 + 0.2).setPosition(0.025, by - 0.018, bz - 0.0075).premultiply(TW);

    // arms
    for (const h of hands) {
      const { side, sgn } = h, L = side ? 'R' : 'L';
      S.set(sgn * 0.142, 0.283, -0.004).applyMatrix4(TW);
      // the keys this hand is about to play decide where it is
      let sum = 0, wx = 0, wz = 0, hit = 0;
      const best = [null, null, null, null, null], far = [9, 9, 9, 9, 9];
      if (roll && st.play > 0) for (const n of roll.notes) {
        if (n.h !== L || !n.f) continue;
        let t = n.t - pos + LATE;
        if (t < -roll.length / 2) t += roll.length;
        const over = -(t + n.d), dist = t > 0 ? t : over > 0 ? 0.25 + over * 2 : 0;
        if (dist < far[n.f - 1]) { far[n.f - 1] = dist; best[n.f - 1] = n; }
        const w = Math.exp(-dist * 4.5);
        sum += w; wx += w * (keyX(n.m) - sgn * REACH[n.f - 1]); wz += w * (isBlack(n.m) ? 1 : 0);
        if (dist === 0) hit = Math.max(hit, 1 - clamp(-t * 5));
      }
      if (sum > 1e-3) { h.x = damp(h.x, wx / sum, 9, dt); h.z = damp(h.z, 0.262 - 0.052 * (wz / sum), 6, dt); }
      h.press = damp(h.press, hit, 18, dt);
      const lift = smooth(0, 1, st.lift);
      // on the keys
      v.set(h.x + sgn * -0.004, KEY_TOP + 0.052 - h.press * 0.007 + lift * 0.13, h.z + 0.012 + lift * 0.05);
      fwd.set(sgn * 0.12 + (h.x - S.x) * 0.25, -0.1 - lift * 0.25, -1).normalize();
      // or folded in front of her
      T.set(sgn * (0.062 - side * 0.008), waist - 0.045 + side * 0.022, 0.158 + side * 0.012).applyMatrix4(root);
      q3.set(-sgn * 0.93, -0.3, 0.28).transformDirection(root);
      const k = smooth(0, 1, 1 - st.play);
      h.wrist.lerpVectors(v, T, k); h.wrist.y += Math.sin(k * Math.PI) * 0.03;
      h.f.copy(fwd).lerp(q3, k).normalize();
      h.u.set(0, 1, 0).lerp(v.set(0, 0.35, 0.95).transformDirection(root), k).normalize();
      // do not stretch beyond the arm
      v.copy(h.wrist).sub(S); if (v.length() > (UP_LEN + FORE_LEN) * 0.985) h.wrist.copy(S).addScaledVector(v.normalize(), (UP_LEN + FORE_LEN) * 0.985);
      pole.set(sgn * 0.75, -0.75, -0.35).transformDirection(root);
      bend(S, h.wrist, UP_LEN, FORE_LEN, pole, El);
      frame(bones[UPPER + side].matrixWorld, S, v.copy(El).sub(S), pole);
      frame(bones[FORE + side].matrixWorld, El, v.copy(h.wrist).sub(El), pole);
      // hand: y is its back, z points along the fingers
      Z.copy(h.f); X.crossVectors(h.u, Z).normalize(); Y.crossVectors(Z, X);
      const HW = bones[PALM + side].matrixWorld.makeBasis(X, Y, Z).setPosition(h.wrist);
      const back = q3.setFromMatrixColumn(HW, 1).clone(), across = v3().setFromMatrixColumn(HW, 0);
      FINGERS.forEach((f, i) => {
        const [a, b, c] = f.l, len = a + b + c;
        K.set(-sgn * f.x, f.y, f.z).applyMatrix4(HW);
        // at ease: a gentle curl
        tipGoal.set(-sgn * (f.x + (i ? (2 - i) * 0.006 : 0.022)), f.y - 0.036 + (i ? 0 : 0.004), f.z + len * (i ? 0.72 : 0.62)).applyMatrix4(HW);
        const n = best[i], reach = far[i];
        if (n && k < 0.5 && lift < 0.5) {
          piano.touch(n.m, v);
          const down = reach === 0;
          v.y += 0.0025; // look closely: she never quite touches them
          if (!down) v.y += 0.004 + 0.017 * smooth(0, 0.35, reach);
          v.x += sgn * -0.001;
          tipGoal.lerp(v, 1 - smooth(0.5, 1.1, reach));
        }
        if (!h.ready) h.tips[i].copy(tipGoal);
        h.tips[i].x = damp(h.tips[i].x, tipGoal.x, 24, dt); h.tips[i].y = damp(h.tips[i].y, tipGoal.y, 38, dt); h.tips[i].z = damp(h.tips[i].z, tipGoal.z, 24, dt);
        if (h.tips[i].distanceTo(tipGoal) > 0.12) h.tips[i].copy(tipGoal);
        T.copy(h.tips[i]);
        v.copy(T).sub(K); if (v.length() > len * 0.97) T.copy(K).addScaledVector(v.normalize(), len * 0.97);
        if (i) pole.copy(back); else pole.copy(back).multiplyScalar(0.55).addScaledVector(across, -sgn * 0.85);
        bend(K, T, a, (b + c) * 0.96, pole, J1);
        bend(J1, T, b, c, pole, J2);
        const B = FINGER + side * 15 + i * 3;
        frame(bones[B].matrixWorld, K, v.copy(J1).sub(K), pole);
        frame(bones[B + 1].matrixWorld, J1, v.copy(J2).sub(J1), pole);
        frame(bones[B + 2].matrixWorld, J2, v.copy(T).sub(J2), pole);
      });
      h.ready = true;
      // boots
      const step = Math.sin(st.phase + side * Math.PI) * st.walk;
      E.set(lerp(side ? -0.16 : 0, 0, up) + step * 0.25, sgn * 0.12, 0);
      bones[BOOT + side].matrixWorld.makeRotationFromEuler(E).setPosition(sgn * lerp(0.075, 0.07, up), lerp(side ? 0.03 : 0.004, 0.004, up) + Math.max(0, Math.cos(st.phase + side * Math.PI)) * 0.035 * st.walk, lerp(0.43, 0.02, up) + step * 0.13).premultiply(root);
    }
    skeleton.bones.forEach((b) => b.matrixWorld.elements); // positions are set directly, in the world

    // the gown follows, a little late
    v.copy(vel).applyAxisAngle(Y.set(0, 1, 0), -st.yaw).multiplyScalar(-0.16);
    sway.x = damp(sway.x, v.x, 4, dt); sway.z = damp(sway.z, v.z, 4, dt);
    const breeze = calm ? 0 : 0.005, R = NU + 1;
    for (let i = 0; i <= NU; i++) {
      const a = (i / NU) * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a), p = pleat(i), A = shapes[0][i], B = shapes[1][i];
      const leg = st.walk * 0.05 * Math.max(0, ca) * Math.sin(st.phase + (sa > 0 ? 0 : Math.PI)) * Math.min(1, Math.abs(sa) * 3);
      for (let j = 0; j <= NV; j++) {
        const t = j / NV, o = (j * R + i) * 3, tt = t * t;
        const r = lerp(A[j].x, B[j].x, up) * (1 + p * (0.012 + 0.062 * t)) + leg * tt + breeze * tt * Math.sin(time * 1.1 + a * 2) + rising * 0.03 * Math.sin(t * Math.PI);
        P[o] = sa * r + sway.x * tt; P[o + 1] = lerp(A[j].y, B[j].y, up) + bob * (1 - t) + lerp(0, 0.004, up); P[o + 2] = ca * r + sway.z * tt + (1 - t) * (1 - t) * rising * 0.02;
      }
    }
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const o = (j * R + i) * 3, l = (j * R + (i ? i - 1 : NU - 1)) * 3, r = (j * R + (i < NU ? i + 1 : 1)) * 3, u = (Math.max(0, j - 1) * R + i) * 3, d = (Math.min(NV, j + 1) * R + i) * 3;
      const ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[d] - P[u], by2 = P[d + 1] - P[u + 1], bz2 = P[d + 2] - P[u + 2];
      const nx = by2 * az - bz2 * ay, ny = bz2 * ax - bx * az, nz = bx * ay - by2 * ax, q = 1 / (Math.hypot(nx, ny, nz) || 1);
      N[o] = nx * q; N[o + 1] = ny * q; N[o + 2] = nz * q;
    }
    for (const [m, from] of [[gown, 0], [hemLace, SPLIT - 1]]) {
      const g = m.geometry, len = g.attributes.position.array.length, at = from * R * 3;
      g.attributes.position.array.set(P.subarray(at, at + len)); g.attributes.normal.array.set(N.subarray(at, at + len));
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
      m.matrixAutoUpdate = false; m.matrix.copy(root);
    }
  }
  return { state: st, update, meshes: [...meshes, gown, hemLace], headPos, hands };
}
