import * as THREE from 'three';
import { rim, v3, clamp, smooth, damp } from './kit.js';
import { buildHands, FINGER, FORE, PALM, UPPER } from './hands.js';
import { KEY_TOP, keyX } from './piano.js';

// The pianist: an automaton in a white lace gown and veil. She faces +z in her own space, and +x is her left.
// She was sculpted sitting down. Her joints were found in the sculpture; the gown has a second shape in which it falls to the floor.

const ROOT = 0, TORSO = 1, HEAD = 2;
// The piano plays by itself from the first note on. Her fingers only follow it, this many seconds late.
const LATE = 0.07;
// in the sculpture she looks a little down and to her right
const LOOKS = { yaw: -0.36, pitch: 0.34 };

export function buildGirl(scene, model) {
  const { waist: SEAT, rise: RISE, joints, neck } = model;
  const J = joints.map((j) => ({ S: v3(...j.S), E: v3(...j.E), W: v3(...j.W), F: j.F.map((f) => f.map((p) => v3(...p))) }));

  // ── tools for the pose
  const root = new THREE.Matrix4(), M = new THREE.Matrix4(), E = new THREE.Euler();
  const q1 = v3(), q2 = v3(), q3 = v3(), X = v3(), Y = v3(), Z = v3();
  const frame = (out, p, y, zHint) => { Y.copy(y).normalize(); X.crossVectors(Y, zHint).normalize(); Z.crossVectors(X, Y); return out.makeBasis(X, Y, Z).setPosition(p); };
  // hand: y is its back, z points along the fingers
  const palm = (out, p, f, u) => { Z.copy(f).normalize(); X.crossVectors(u, Z).normalize(); Y.crossVectors(Z, X); return out.makeBasis(X, Y, Z).setPosition(p); };
  // the middle joint of two bones that reach from a to b, bent toward the pole
  const bend = (a, b, l1, l2, pole, out) => {
    q1.copy(b).sub(a);
    const d = clamp(q1.length(), Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
    q1.normalize();
    q2.copy(pole).addScaledVector(q1, -pole.dot(q1)).normalize();
    const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    return out.copy(a).addScaledVector(q1, k).addScaledVector(q2, Math.sqrt(Math.max(0, l1 * l1 - k * k)));
  };

  // ── the skeleton as it was sculpted
  const bones = Array.from({ length: model.bones }, () => { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; });
  const still = bones.map(() => new THREE.Matrix4());
  still[TORSO].makeTranslation(0, SEAT, 0);
  still[HEAD].makeTranslation(...neck);
  const arms = J.map((j, side) => {
    const sgn = side ? -1 : 1, d = v3(), pole = v3();
    const line = v3().subVectors(j.W, j.S).normalize();
    pole.subVectors(j.E, j.S); pole.addScaledVector(line, -pole.dot(line)).normalize();
    frame(still[UPPER + side], j.S, d.subVectors(j.E, j.S), pole);
    frame(still[FORE + side], j.E, d.subVectors(j.W, j.E), pole);
    const H = palm(still[PALM + side], j.W, d.subVectors(j.F[2][0], j.W).setX(0), v3(0, 1, 0)), inv = H.clone().invert();
    const back = v3().setFromMatrixColumn(H, 1), across = v3().setFromMatrixColumn(H, 0);
    const fingers = j.F.map((f, i) => {
      const p = i ? back.clone() : back.clone().multiplyScalar(0.55).addScaledVector(across, -sgn * 0.85), B = FINGER + side * 15 + i * 3;
      for (let k = 0; k < 3; k++) frame(still[B + k], f[k], d.subVectors(f[k + 1], f[k]), p);
      const tip = f[3].clone().applyMatrix4(inv);
      return { from: f[0].clone().applyMatrix4(inv), tip, l: [0, 1, 2].map((k) => f[k].distanceTo(f[k + 1])), reach: -sgn * tip.x };
    });
    return { pole, l1: j.S.distanceTo(j.E), l2: j.E.distanceTo(j.W), shoulder: j.S.clone().sub(v3(0, SEAT, 0)), fingers };
  });
  const skeleton = new THREE.Skeleton(bones, still.map((m) => m.clone().invert()));

  // ── the gown: ivory satin with fine lace over it. The sculpture's own paint stays on her porcelain and in the folds
  const { threads } = model;
  const lace = rim(new THREE.MeshStandardMaterial({ ...model.skin, side: THREE.DoubleSide, envMapIntensity: 0.75, color: '#efe6da' }), '#7f9fd0', 3, 0.14);
  const rimmed = lace.onBeforeCompile;
  lace.onBeforeCompile = (s) => {
    rimmed(s);
    s.uniforms.laceMap = { value: threads.lace };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 lace; varying vec4 vLace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLace = lace;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D laceMap; varying vec4 vLace; float isCloth, thread;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 at = vLace.xy * 32.0;
        float paint = dot(texture2D(map, vMapUv, 2.0).rgb, vec3(0.333));
        isCloth = vLace.z * max(smoothstep(0.08, 0.24, paint), vLace.w);
        thread = texture2D(laceMap, at).r;
        float fold = mix(clamp(paint * 1.7, 0.55, 1.0), 0.95, vLace.w);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.50, 0.44, 0.385), vec3(0.88, 0.83, 0.75), smoothstep(0.03, 0.8, thread)) * fold, isCloth);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, mix(0.46, 0.92, thread), isCloth);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1.0 - isCloth;')
      .replace('#include <normal_fragment_maps>', `vec3 smoothNormal = normal;
        #include <normal_fragment_maps>
        normal = normalize(mix(normal, smoothNormal, isCloth * 0.7));
        { // the threads stand a little above the satin
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), rx = cross(py, normal), ry = cross(normal, px);
          float det = dot(px, rx) * faceDirection, near = 1.0 - smoothstep(0.004, 0.02, length(fwidth(at)));
          vec2 dh = vec2(texture2D(laceMap, at + dFdx(at)).r - thread, texture2D(laceMap, at + dFdy(at)).r - thread) * 0.0011 * isCloth * near;
          normal = normalize(abs(det) * normal - sign(det) * (dh.x * rx + dh.y * ry));
        }`);
  };
  lace.customProgramCacheKey = () => 'gown';
  const mesh = new THREE.SkinnedMesh(model.parts.girl, lace);
  mesh.bind(skeleton, new THREE.Matrix4());
  mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.userData.girl = true;
  scene.add(mesh);
  const body = [mesh, ...buildHands(skeleton, still, J, model.sleeves)]; // she, her fingers and the two sides of her veil
  scene.add(...body.slice(1));

  // ── the veil: a net so thin that her face shows through, sprigs on it, and a heavy flowered edge
  const tulle = (side, order) => {
    const m = rim(new THREE.MeshStandardMaterial({ color: '#efe6da', roughness: 0.85, envMapIntensity: 0.9, side, transparent: true, depthWrite: false }), '#7f9fd0', 2, 0.1);
    const rimmed = m.onBeforeCompile;
    m.onBeforeCompile = (s) => {
      rimmed(s);
      s.uniforms.veilMap = { value: threads.veil }; s.uniforms.netMap = { value: threads.net };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCloth;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCloth = uv;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D veilMap, netMap; varying vec2 vCloth;')
        .replace('#include <map_fragment>', `vec2 sewn = texture2D(veilMap, vCloth).rg;
          float net = texture2D(netMap, vCloth * vec2(1.44, 1.325) * 26.0).r;
          float slant = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
          diffuseColor.a = smoothstep(0.3, 0.6, sewn.g) * max(sewn.r * 0.95, net * 0.42 + 0.05 + 0.3 * slant * slant);
          if (diffuseColor.a < 0.004) discard;`);
    };
    m.customProgramCacheKey = () => 'veil';
    const v = new THREE.SkinnedMesh(model.parts.veil, m);
    v.bind(skeleton, new THREE.Matrix4());
    v.frustumCulled = false; v.receiveShadow = true; v.renderOrder = order;
    scene.add(v);
    body.push(v);
  };
  tulle(THREE.BackSide, 2); tulle(THREE.FrontSide, 3);

  // ── the pose
  const hands = [0, 1].map((side) => ({ side, sgn: side ? -1 : 1, x: side ? 0.16 : -0.22, z: 0.32, wrist: v3(), f: v3(0, 0, -1), u: v3(0, 1, 0), tips: arms[side].fingers.map(() => v3()), ends: arms[side].fingers.map(() => v3()), press: 0, ready: false }));
  const S = v3(), El = v3(), T = v3(), K = v3(), J1 = v3(), J2 = v3(), pole = v3(), fwd = v3(), headPos = v3(), back = v3(), across = v3(), sway = v3(), vel = v3(), last = v3(), v = v3(), tipGoal = v3();
  const st = { x: 0, z: 0.64, yaw: Math.PI, up: 0, play: 1, lift: 0, secret: 1, walk: 0, phase: 0, look: v3(0, KEY_TOP, 0.12), lookYaw: 0, lookPitch: 0 };

  function update(dt, time, piano, on, roll, pos, calm) {
    const up = smooth(0, 1, st.up), rising = Math.sin(clamp(st.up) * Math.PI);
    root.makeRotationY(st.yaw).setPosition(st.x, 0, st.z);
    vel.set(st.x, 0, st.z).sub(last).divideScalar(Math.max(dt, 1e-3)); last.set(st.x, 0, st.z);
    if (vel.length() > 5) vel.set(0, 0, 0);
    st.walk = damp(st.walk, clamp(vel.length() / 0.45), 8, dt);
    st.phase += dt * 5.4 * st.walk;
    const groove = calm ? 0 : st.play * (Math.sin(time * 0.72) * 0.03 + Math.sin(time * 1.44 + 0.6) * 0.016), breath = calm ? 0 : Math.sin(time * 1.1) * 0.006;
    const waist = SEAT + RISE * up;

    // the hem comes a little later than the waist
    v.copy(vel).applyAxisAngle(Y.set(0, 1, 0), -st.yaw).multiplyScalar(-0.2);
    sway.x = damp(sway.x, v.x + Math.sin(st.phase) * 0.022 * st.walk, 4, dt); sway.z = damp(sway.z, v.z, 4, dt);
    bones[ROOT].matrixWorld.set(1, -sway.x / waist, 0, sway.x, 0, 1, 0, 0, 0, -sway.z / waist, 1, sway.z, 0, 0, 0, 1).premultiply(root);
    mesh.morphTargetInfluences[0] = up;

    M.makeRotationFromEuler(E.set(rising * 0.26 + groove * 0.5 + breath, 0, groove * 0.5 + Math.sin(st.phase) * 0.014 * st.walk)).setPosition(0, waist, 0);
    const TW = bones[TORSO].matrixWorld.multiplyMatrices(root, M);

    // head: it turns toward what she looks at
    headPos.set(neck[0], neck[1] - SEAT, neck[2]).applyMatrix4(TW);
    v.copy(st.look).sub(headPos).setY(st.look.y - headPos.y - 0.14);
    const yaw = Math.atan2(v.x, v.z) - st.yaw, wrapped = Math.atan2(Math.sin(yaw), Math.cos(yaw)), pitch = -Math.atan2(v.y, Math.hypot(v.x, v.z));
    st.lookYaw = damp(st.lookYaw, clamp(wrapped - LOOKS.yaw, -0.3, 0.62), 3.2, dt);
    st.lookPitch = damp(st.lookPitch, clamp(pitch - LOOKS.pitch, -0.42, 0.1), 3.2, dt);
    const nod = calm ? 0 : st.play * Math.sin(time * 1.44) * 0.025;
    M.makeRotationFromEuler(E.set(st.lookPitch + nod, st.lookYaw, groove + 0.03 * Math.sin(time * 0.31), 'YXZ')).setPosition(neck[0], neck[1] - SEAT, neck[2]);
    E.order = 'XYZ';
    bones[HEAD].matrixWorld.multiplyMatrices(TW, M);

    for (const h of hands) {
      const { side, sgn } = h, arm = arms[side], L = side ? 'R' : 'L', long = arm.l1 + arm.l2;
      S.copy(arm.shoulder).applyMatrix4(TW);
      // the keys this hand is about to play decide where it is
      let sum = 0, wx = 0, wz = 0, hit = 0;
      const best = [null, null, null, null, null], far = [9, 9, 9, 9, 9];
      if (roll && st.play > 0) for (const n of roll.notes) {
        if (n.h !== L || !n.f) continue;
        let t = n.t - pos + LATE * (1 - st.secret);
        if (t < -roll.length / 2) t += roll.length;
        const over = -(t + n.d), dist = t > 0 ? t : over > 0 ? 0.25 + over * 2 : 0;
        if (dist < far[n.f - 1]) { far[n.f - 1] = dist; best[n.f - 1] = n; }
        const w = Math.exp(-dist * 4.5);
        sum += w; wx += w * (keyX(n.m) - sgn * arm.fingers[n.f - 1].reach); wz += w * (piano.touch(n.m, v).z + arm.fingers[n.f - 1].tip.z);
        if (dist === 0) hit = Math.max(hit, 1 - clamp(-t * 5));
      }
      if (sum > 1e-3) { h.x = damp(h.x, wx / sum, 9, dt); h.z = damp(h.z, clamp(wz / sum, 0.24, 0.36), 6, dt); }
      h.press = damp(h.press, hit, 18, dt);
      const lift = smooth(0, 1, st.lift);
      // on the keys
      v.set(h.x, KEY_TOP + 0.046 - h.press * 0.007 + lift * 0.12, h.z + lift * 0.05);
      fwd.set((h.x - S.x) * 0.18, -lift * 0.25, -1).normalize();
      // or resting in front of her
      T.set(sgn * (0.092 - side * 0.012), waist + 0.012 + side * 0.03, 0.235 + side * 0.012).applyMatrix4(root);
      q3.set(-sgn * 0.86, -0.36, 0.36).transformDirection(root);
      const k = smooth(0, 1, 1 - st.play);
      h.wrist.lerpVectors(v, T, k); h.wrist.y += Math.sin(k * Math.PI) * 0.05;
      h.f.copy(fwd).lerp(q3, k).normalize();
      h.u.set(0, 1, 0).lerp(v.set(sgn * 0.1, 0.5, 0.85).transformDirection(root), k).normalize();
      // do not stretch beyond the arm
      v.copy(h.wrist).sub(S); if (v.length() > long * 0.985) h.wrist.copy(S).addScaledVector(v.normalize(), long * 0.985);
      pole.copy(arm.pole).lerp(v.set(sgn * 0.8, -0.5, -0.45), k).transformDirection(root);
      bend(S, h.wrist, arm.l1, arm.l2, pole, El);
      frame(bones[UPPER + side].matrixWorld, S, v.copy(El).sub(S), pole);
      frame(bones[FORE + side].matrixWorld, El, v.copy(h.wrist).sub(El), pole);
      const HW = palm(bones[PALM + side].matrixWorld, h.wrist, h.f, h.u);
      back.setFromMatrixColumn(HW, 1); across.setFromMatrixColumn(HW, 0);
      arm.fingers.forEach((f, i) => {
        const [a, b, c] = f.l, len = a + b + c;
        K.copy(f.from).applyMatrix4(HW);
        tipGoal.copy(f.tip).applyMatrix4(HW);
        const n = best[i], reach = far[i];
        if (k < 0.5) tipGoal.y = Math.max(tipGoal.y, KEY_TOP + 0.024); // a finger with nothing to play waits above the keys
        if (n && k < 0.5 && lift < 0.5) {
          piano.touch(n.m, v);
          v.y += 0.0045 + 0.004 * (1 - st.secret); // once the secret is out, look closely: she never quite touches them
          if (reach !== 0) v.y += 0.004 + 0.02 * smooth(0, 0.35, reach);
          tipGoal.lerp(v, 1 - smooth(0.5, 1.1, reach));
        }
        if (!h.ready) h.tips[i].copy(tipGoal);
        h.tips[i].x = damp(h.tips[i].x, tipGoal.x, 24, dt); h.tips[i].y = damp(h.tips[i].y, tipGoal.y, 38, dt); h.tips[i].z = damp(h.tips[i].z, tipGoal.z, 24, dt);
        if (h.tips[i].distanceTo(tipGoal) > 0.12) h.tips[i].copy(tipGoal);
        // a finger spreads only so far from the hand
        T.copy(h.tips[i]).sub(K);
        const side2 = T.dot(across), most = len * [0.5, 0.32, 0.28, 0.28, 0.42][i];
        if (Math.abs(side2) > most) T.addScaledVector(across, Math.sign(side2) * most - side2);
        if (T.length() > len * 0.97) T.setLength(len * 0.97);
        if (T.length() < len * 0.6) T.setLength(len * 0.6);
        h.ends[i].copy(T.add(K));
      });
      // fingers do not cross: the one that is not playing makes room
      for (const i of [1, 2, 3, 2, 1]) {
        const a = h.ends[i], b = h.ends[i + 1], row = Math.sign(arm.fingers[4].from.x - arm.fingers[1].from.x), gap = 0.0165 - v.copy(b).sub(a).dot(across) * row;
        if (gap > 0) far[i] > far[i + 1] ? a.addScaledVector(across, -gap * row) : b.addScaledVector(across, gap * row);
      }
      arm.fingers.forEach((f, i) => {
        const [a, b, c] = f.l;
        K.copy(f.from).applyMatrix4(HW); T.copy(h.ends[i]);
        if (i) pole.copy(back); else pole.copy(back).multiplyScalar(0.55).addScaledVector(across, -sgn * 0.85);
        bend(K, T, a, (b + c) * 0.96, pole, J1);
        bend(J1, T, b, c, pole, J2);
        const B = FINGER + side * 15 + i * 3;
        frame(bones[B].matrixWorld, K, v.copy(J1).sub(K), pole);
        frame(bones[B + 1].matrixWorld, J1, v.copy(J2).sub(J1), pole);
        frame(bones[B + 2].matrixWorld, J2, v.copy(T).sub(J2), pole);
      });
      h.ready = true;
    }
  }
  return { state: st, update, mesh, show: (on) => { for (const b of body) b.visible = on; }, headPos, hands };
}
