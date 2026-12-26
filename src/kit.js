import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const paint = (g, color) => {
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
};
const tidy = (g) => {
  g = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  return g;
};

// Collects many small shapes into one mesh, so that the graphics card draws them at once.
export class Batch {
  parts = [];
  add(g, color, matrix) {
    g = paint(tidy(g), color);
    if (matrix) g.applyMatrix4(matrix);
    this.parts.push(g);
    return this;
  }
  at(g, color, x, y, z, rx = 0, ry = 0, rz = 0) {
    return this.add(g, color, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
  }
  mesh(material) {
    const m = new THREE.Mesh(mergeGeometries(this.parts), material);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

// The same for a figure with joints: every part belongs wholly to one bone, like a doll.
export class Doll {
  parts = [];
  add(bone, g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    g = paint(tidy(g), color);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
    const n = g.attributes.position.count, idx = new Uint16Array(n * 4), w = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { idx[i * 4] = bone; w[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(idx, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
    this.parts.push(g);
    return this;
  }
  // hangs from one bone and lies on another: share(y) is how much of a point belongs to the second
  hang(first, second, share, g, color) {
    this.add(first, g, color);
    const { position: p, skinIndex: i, skinWeight: w } = this.parts.at(-1).attributes;
    for (let k = 0; k < p.count; k++) { const s = share(p.getY(k)); i.setXY(k, first, second); w.setXY(k, 1 - s, s); }
    return this;
  }
  mesh(material, skeleton) {
    const m = new THREE.SkinnedMesh(mergeGeometries(this.parts), material);
    m.bind(skeleton, new THREE.Matrix4());
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

export function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// A pointed arch, the shape everything here is made of. Its foot stands on y = 0.
export function lancet(Type, w, h, cx = 0, y0 = 0) {
  const p = new Type(), r = w, rise = Math.min(h * 0.75, w * 0.866), s = h - rise, a = Math.asin(Math.min(1, rise / r));
  const left = cx - w / 2, right = cx + w / 2, N = 10;
  p.moveTo(left, y0);
  p.lineTo(right, y0);
  // both sides are arcs around the foot of the other side
  const kx = w / 2 / (1 - Math.cos(a)) / r;
  for (let i = 0; i <= N; i++) { const t = (a * i) / N; p.lineTo(right - r * (1 - Math.cos(t)) * kx, y0 + s + r * Math.sin(t)); }
  for (let i = N - 1; i >= 0; i--) { const t = (a * i) / N; p.lineTo(left + r * (1 - Math.cos(t)) * kx, y0 + s + r * Math.sin(t)); }
  return p;
}

// Light that catches the outline, so that black velvet can be seen in the dark.
export function rim(material, color, power = 3, strength = 1) {
  material.onBeforeCompile = (s) => {
    s.uniforms.rimColor = { value: new THREE.Color(color).multiplyScalar(strength) };
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 rimColor;')
      .replace('#include <opaque_fragment>', `float rimF = pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), ${power.toFixed(1)});
        outgoingLight += rimColor * rimF;
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'rim' + power;
  return material;
}
