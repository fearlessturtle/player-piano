import * as THREE from 'three';
import { clamp, damp, smooth, v3 } from './kit.js';

// A microtubule, drawn in light: thirteen threads of tubulin wound into a tube, from her head to the machine.
// Every point wavers between two states. When a note falls the whole tube settles at once, and then it wavers again.
// It is a picture of the Orch-OR theory, not a simulation of it.
const THREADS = 13, ROWS = 54, R = 0.052;
const COLD = new THREE.Color('#1d6fd0'), WARM = new THREE.Color('#ff9a52'), FLASH = new THREE.Color('#dff3ff');

export function buildTubule(scene) {
  const count = THREADS * ROWS, bead = new THREE.IcosahedronGeometry(0.0085, 1);
  const mesh = new THREE.InstancedMesh(bead, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), count);
  mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 5;
  const seed = Float32Array.from({ length: count }, () => Math.random() * 6.283), pace = Float32Array.from({ length: count }, () => 2 + Math.random() * 5);
  const state = new Uint8Array(count), M = new THREE.Matrix4(), tint = new THREE.Color();
  mesh.setColorAt(0, tint);
  scene.add(mesh);
  const from = v3(), mid = v3(), to = v3(0.02, 1.13, 0.0), p = v3(), along = v3(), side = v3(), up = v3(), UP = v3(0, 1, 0);
  let grown = 0, settled = 0, notes = '';
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  return {
    update(dt, time, wanted, on, head, calm) {
      grown = damp(grown, wanted ? 1 : 0, wanted ? 0.9 : 3, dt);
      mesh.visible = grown > 0.01;
      if (!mesh.visible) return;
      const now = [...on.keys()].join();
      if (now !== notes) { // a note has fallen: every point has to decide
        if (now && settled < 0.55) { settled = 1; for (let i = 0; i < count; i++) state[i] = Math.random() < 0.5 ? 1 : 0; }
        notes = now;
      }
      settled = damp(settled, 0, 2.1, dt);
      from.copy(head); from.y += 0.16; from.x += 0.09;
      mid.set((from.x + to.x) / 2 - 0.02, from.y + 0.3, (from.z + to.z) / 2 + 0.06);
      const sure = smooth(0.12, 0.5, settled), pulse = Math.max(0, settled - 0.72) * 3;
      for (let row = 0; row < ROWS; row++) {
        const s = row / (ROWS - 1), here = clamp((grown * 1.12 - s) * 9);
        curve.getPoint(s, p); curve.getTangent(s, along);
        side.crossVectors(along, UP).normalize(); up.crossVectors(side, along);
        const radius = R * (1 + 0.05 * Math.sin(time * 1.3 + s * 9) * (calm ? 0 : 1)) * smooth(0, 0.04, s) * smooth(0, 0.04, 1 - s);
        for (let k = 0; k < THREADS; k++) {
          const i = row * THREADS + k, a = ((k + (row * 3) / THREADS) / THREADS) * Math.PI * 2 + (calm ? 0 : time * 0.12);
          const wave = calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * pace[i] + seed[i]), value = wave + (state[i] - wave) * sure;
          const x = Math.cos(a) * radius, y = Math.sin(a) * radius, size = here * (0.62 + 0.3 * Math.abs(value - 0.5) * 2);
          M.makeScale(size, size, size).setPosition(p.x + side.x * x + up.x * y, p.y + side.y * x + up.y * y, p.z + side.z * x + up.z * y);
          mesh.setMatrixAt(i, M);
          tint.copy(COLD).lerp(WARM, value).lerp(FLASH, clamp(pulse)).multiplyScalar(here * (0.42 + 0.5 * sure));
          mesh.setColorAt(i, tint);
        }
      }
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    },
  };
}
