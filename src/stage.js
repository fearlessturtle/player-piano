import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { Batch, canvas } from './kit.js';

// Nothing but a pool of light on a black floor.
export function buildStage(renderer, scene) {
  scene.background = new THREE.Color('#000000');

  // what the lacquer and the brass mirror: a few soft lights in the dark
  const room = new THREE.Scene();
  const lamp = (color, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  lamp('#b9c4ff', 7, 2.4, 2.4, 0.5, 5, 1); lamp('#8894d8', 3, 0.8, 5, -5, 1.5, 1.5); lamp('#ffb98a', 2.2, 0.7, 3, 5, 0.8, 2.5); lamp('#27507e', 1.6, 5, 1.2, 0, 0.6, 6);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.42;
  pm.dispose();

  const key = new THREE.SpotLight('#cfd6ff', 46, 9, 0.4, 0.75, 2);
  key.position.set(1.1, 4.4, 2.1); key.target.position.set(-0.1, 0.5, 0.35);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.012; key.shadow.radius = 5;
  key.shadow.camera.near = 2; key.shadow.camera.far = 6.5;
  const back = new THREE.SpotLight('#8c9bff', 30, 9, 0.5, 0.8, 2);
  back.position.set(-2.4, 3.1, -1.7); back.target.position.set(-0.2, 0.9, 0.5);
  const front = new THREE.SpotLight('#c9bcc0', 17, 8, 0.42, 1, 2); // just enough to find the grain of the wood
  front.position.set(3.3, 1.6, 2.3); front.target.position.set(0, 0.6, 0);
  scene.add(key, key.target, back, back.target, front, front.target);

  // ── the floor: polished stone that forgets everything a few steps away
  const mirror = new Reflector(new THREE.CircleGeometry(3.4, 48), { textureWidth: 512, textureHeight: 512, clipBias: 0.002, multisample: 0, shader: {
    name: 'Floor',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, on: { value: 1 }, glow: { value: 1 } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 vR; varying vec2 vP; void main(){ vR = textureMatrix * vec4(position,1.); vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float on, glow; varying vec4 vR; varying vec2 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){
        vec2 q = vP - vec2(0., -.45);
        float d = length(q * vec2(.8, 1.));
        float pool = smoothstep(1.75, .1, d);
        float stone = .55 + .45 * n(vP * 5.) * n(vP * 17. + 3.) + .1 * n(vP * 60.);
        vec2 tile = abs(fract(mat2(.7071,-.7071,.7071,.7071) * vP / .52) - .5);
        float seam = smoothstep(.485, .497, max(tile.x, tile.y));
        vec3 c = vec3(.105,.105,.15) * pool * pool * stone * (1. - .75 * seam) * glow;
        c += vec3(.004, .03, .075) * smoothstep(1.5, .05, distance(vP * vec2(.75, 1.), vec2(0., -.2))) * stone * (1. - .6 * seam) * glow; // what falls out of the glass
        if (on > .5) {
          vec4 uv = vR; uv.xy += (n(vP * 26.) - .5) * .012 * uv.w;
          vec3 r = vec3(0.); float s = .0032 * uv.w;
          r += texture2DProj(tDiffuse, uv).rgb * .4;
          r += texture2DProj(tDiffuse, uv + vec4(s, s * 1.5, 0., 0.)).rgb * .15; r += texture2DProj(tDiffuse, uv + vec4(-s, s * 2.5, 0., 0.)).rgb * .15;
          r += texture2DProj(tDiffuse, uv + vec4(s, -s * 1.5, 0., 0.)).rgb * .15; r += texture2DProj(tDiffuse, uv + vec4(-s, -s * 2.5, 0., 0.)).rgb * .15;
          c += r * .62 * smoothstep(2.6, .3, d) * (1. - .6 * seam) * (.65 + .35 * stone);
        }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` } });
  mirror.rotation.x = -Math.PI / 2;
  scene.add(mirror);
  // shadows lie on the floor as a dark veil
  const veil = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.ShadowMaterial({ opacity: 0.62 }));
  veil.rotation.x = -Math.PI / 2; veil.position.y = 0.002; veil.receiveShadow = true;
  scene.add(veil);

  // ── the light can be seen in the dust
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 1.5, 4.6, 48, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 vN, vV; varying float vY; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); vY = uv.y; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 vN, vV; varying float vY; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.6); gl_FragColor = vec4(vec3(.52,.58,1.) * e * .16 * smoothstep(0., .55, vY) * smoothstep(1., .8, vY), 1.); }' }));
  beam.position.set(0.35, 2.3, 0.75); beam.rotation.set(0.24, 0, -0.17);
  scene.add(beam);

  const COUNT = 150, base = new Float32Array(COUNT * 3), seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) { base.set([(Math.random() - 0.5) * 2.6, Math.random() * 2.6, (Math.random() - 0.35) * 2.2], i * 3); seed[i] = Math.random() * 100; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const dust = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, px: { value: 1 } },
    vertexShader: 'attribute float seed; uniform float t, px; varying float a; void main(){ vec3 p = position; p.y = mod(p.y - t * (.012 + fract(seed) * .02), 2.6); p.x += sin(t * .13 + seed) * .12; p.z += cos(t * .11 + seed) * .12; vec4 v = modelViewMatrix * vec4(p,1.); a = (.25 + .75 * fract(seed * 7.)) * smoothstep(0., .4, p.y) * smoothstep(2.6, 1.8, p.y); gl_PointSize = px * (2. + 5. * fract(seed * 3.)) / -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.75,.78,1.) * a * .42 * smoothstep(1., 0., d), 1.); }' }));
  dust.frustumCulled = false;
  scene.add(dust);

  // ── a round stool with a velvet seat
  const b = new Batch();
  b.at(new THREE.CylinderGeometry(0.165, 0.165, 0.035, 36), '#0c0b10', 0, 0.415, 0);
  b.at(new THREE.CylinderGeometry(0.155, 0.163, 0.045, 36), '#4a0b1c', 0, 0.452, 0);
  b.at(new THREE.TorusGeometry(0.165, 0.005, 6, 40), '#8a6a38', 0, 0.433, 0, Math.PI / 2);
  b.at(new THREE.CylinderGeometry(0.022, 0.03, 0.3, 14), '#0c0b10', 0, 0.26, 0);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6; b.at(new THREE.CapsuleGeometry(0.013, 0.17, 4, 8).rotateX(-1.02).rotateY(a), '#0c0b10', Math.sin(a) * 0.075, 0.075, Math.cos(a) * 0.075); b.at(new THREE.SphereGeometry(0.017, 10, 8), '#8a6a38', Math.sin(a) * 0.15, 0.018, Math.cos(a) * 0.15); }
  const stool = b.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }));
  scene.add(stool);

  return { mirror, dust, stool, key, back,
    update(t, pixelRatio) { dust.material.uniforms.t.value = t; dust.material.uniforms.px.value = pixelRatio; },
    reflections(on) { mirror.material.uniforms.on.value = on ? 1 : 0; if (!on) mirror.onBeforeRender = () => {}; } };
}
