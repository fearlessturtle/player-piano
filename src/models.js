import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// The two figures were sculpted as single blocks of millions of triangles. tools/ cuts and slims them into these small files:
// a line of JSON that says where everything is, followed by compressed streams.
const here = (name) => `${import.meta.env.BASE_URL}models/${name}`;

async function unpack(name) {
  const r = await fetch(here(name));
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  const buffer = await r.arrayBuffer(), size = new DataView(buffer).getUint32(0, true);
  await MeshoptDecoder.ready;
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))), base = 4 + size, parts = {};
  for (const { name: id, n, t, streams: s } of head.meshes) {
    const bytes = ([at, length], stride) => { const out = new Uint8Array(n * stride); MeshoptDecoder.decodeVertexBuffer(out, n, stride, new Uint8Array(buffer, base + at, length)); return out; };
    const points = ([at, length, low, step]) => { const q = new Uint16Array(bytes([at, length], 8).buffer), out = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) out[i * 3 + k] = low[k] + q[i * 4 + k] * step; return new THREE.BufferAttribute(out, 3); };
    const arrows = (at) => new THREE.BufferAttribute(new Int8Array(bytes(at, 4).buffer), 4, true);
    const g = new THREE.BufferGeometry(), index = new Uint8Array(t * 4);
    MeshoptDecoder.decodeIndexBuffer(index, t, 4, new Uint8Array(buffer, base + s.idx[0], s.idx[1]));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(index.buffer), 1));
    g.setAttribute('position', points(s.pos));
    g.setAttribute('normal', arrows(s.nor));
    g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bytes(s.uv, 4).buffer), 2, true));
    if (s.si) { g.setAttribute('skinIndex', new THREE.BufferAttribute(bytes(s.si, 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(bytes(s.sw, 4), 4, true)); }
    if (s.lc) g.setAttribute('lace', new THREE.BufferAttribute(new Uint16Array(bytes(s.lc, 8).buffer), 4, true)); // where the lace lies, how much of it, and where the paint is not used
    if (s.dp) { // the second shape, stored as the way each point goes
      const a = g.attributes.normal, b = arrows(s.dn), turn = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) turn.set([b.getX(i) - a.getX(i), b.getY(i) - a.getY(i), b.getZ(i) - a.getZ(i)], i * 3);
      g.morphAttributes.position = [points(s.dp)]; g.morphAttributes.normal = [new THREE.BufferAttribute(turn, 3)]; g.morphTargetsRelative = true;
    }
    parts[id] = g;
  }
  return { ...head, parts };
}

async function skin(name, small) {
  const load = new THREE.TextureLoader(), get = async (file, color) => {
    const t = await load.loadAsync(here(`${name}-${file}.webp`));
    t.flipY = true; t.anisotropy = 8;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const [map, rough, normalMap] = await Promise.all([get(small ? 'color-2k' : 'color', true), get('rough'), get('normal')]);
  return { map, roughnessMap: rough, metalnessMap: rough, normalMap, roughness: 1, metalness: 1 };
}

// The lace was drawn thread by thread in tools/lace.js.
async function threads(name) {
  const t = await new THREE.TextureLoader().loadAsync(here(`${name}.webp`));
  t.wrapS = t.wrapT = name === 'veil' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.anisotropy = 16;
  return t;
}

export async function loadModels(small) {
  const [piano, girl, wood, cloth, veil, lace, net] = await Promise.all([unpack('piano.bin'), unpack('girl.bin'), skin('piano', small), skin('girl', small), ...['veil', 'lace', 'net'].map(threads)]);
  return { piano: { ...piano, skin: wood }, girl: { ...girl, skin: cloth, threads: { veil, lace, net } } };
}
