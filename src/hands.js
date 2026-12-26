import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rim, v3 } from './kit.js';

// Her fingers: porcelain shells on dark metal joints. Each has three bones of its own, and no finger touches another.
export const PALM = 7, FINGER = 9; // the first bones of the palms and of the fingers, 15 for each hand
const WIDE = [0.0088, 0.0079, 0.0082, 0.0078, 0.0069]; // from thumb to little finger, in meters

// A shell around one bone, which points up from 0 to `long`. It is a little flatter than it is wide.
function shell(long, r0, r1, tip) {
  const a = r0 * 0.62, b = tip ? long + r1 * 0.35 : long - r1 * 0.72, p = [[r0 * 0.6, a], [r0 * 0.93, a + 0.0009], [r0, a + 0.003]];
  if (tip) for (let i = 0; i <= 8; i++) { const t = (i / 8) * Math.PI / 2; p.push([Math.max(1e-5, r1 * Math.cos(t)), b - r1 * 1.25 * (1 - Math.sin(t))]); }
  else p.push([(r0 + r1) / 2 * 0.95, (a + b) / 2], [r1, b - 0.003], [r1 * 0.93, b - 0.0009], [r1 * 0.6, b]);
  return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 24).scale(1, 1, 0.9);
}
function rod(a, b, r0, r1) {
  const d = v3().subVectors(b, a), long = d.length();
  return new THREE.CylinderGeometry(r1, r0, long, 20).translate(0, long / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z);
}

export function buildHands(skeleton, still, arms) {
  const white = [], dark = [];
  const put = (list, bone, g, place) => { // every piece belongs wholly to one bone
    if (place) g.applyMatrix4(place);
    const n = g.attributes.position.count, at = new Uint16Array(n * 4), w = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { at[i * 4] = bone; w[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(at, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
    list.push(g);
  };
  arms.forEach(({ F, W }, side) => {
    const palm = PALM + side;
    F.forEach((f, i) => {
      const wide = WIDE[i], r = [wide, wide * 0.9, wide * 0.8, wide * 0.66];
      for (let k = 0; k < 3; k++) {
        const bone = FINGER + side * 15 + i * 3 + k, long = f[k].distanceTo(f[k + 1]), m = still[bone];
        put(white, bone, shell(long, r[k], r[k + 1], k === 2), m);
        put(dark, bone, new THREE.SphereGeometry(r[k] * (k ? 0.86 : 1), 20, 14), m);
        if (k) put(dark, bone, new THREE.CylinderGeometry(r[k] * 0.46, r[k] * 0.46, r[k] * 1.9, 16).rotateZ(Math.PI / 2), m); // the pin of the hinge
        if (k < 2) put(dark, bone, new THREE.CylinderGeometry(r[k + 1] * 0.6, r[k + 1] * 0.6, long * 0.8, 12).translate(0, long * 0.55, 0), m);
      }
    });
    // what holds them: a bar behind the knuckles, and the root of the thumb
    for (let i = 1; i < 4; i++) put(dark, palm, rod(F[i][0], F[i + 1][0], WIDE[i] * 0.95, WIDE[i + 1] * 0.95));
    for (let i = 1; i < 5; i++) put(dark, palm, new THREE.SphereGeometry(WIDE[i] * 1.0, 16, 12).translate(...F[i][0]));
    const root = W.clone().lerp(F[1][0], 0.3), out = (t) => root.clone().lerp(F[0][0], t);
    put(dark, palm, rod(root, F[0][0], 0.007, WIDE[0] * 0.7));
    put(white, palm, rod(out(0.1), out(0.74), 0.0105, WIDE[0]));
  });
  const skin = (list, material) => {
    const m = new THREE.SkinnedMesh(mergeGeometries(list), material);
    m.bind(skeleton, new THREE.Matrix4());
    m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.girl = true;
    return m;
  };
  return [
    skin(white, rim(new THREE.MeshStandardMaterial({ color: '#cfc6c0', roughness: 0.3, metalness: 0.12, envMapIntensity: 0.8 }), '#7f9fd0', 3, 0.14)),
    skin(dark, rim(new THREE.MeshStandardMaterial({ color: '#2a211f', roughness: 0.32, metalness: 0.85, envMapIntensity: 0.9 }), '#7f9fd0', 3, 0.14)),
  ];
}
