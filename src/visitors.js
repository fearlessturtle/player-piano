import * as THREE from 'three';
import { wall } from './content.js';
import { bits, plain } from './music.js';
import { canvas } from './kit.js';

// The visitors' book: narrow paper rolls that hang behind the piano, one for every name.
// A name hangs for everyone when its issue on GitHub carries the label, and before that only for the visitor who left it.
const MOST = 14;
const clean = (s) => plain(String(s)).trim().slice(0, 18);
const store = (box, key, value) => { try { if (value === undefined) return JSON.parse(box().getItem(key)); box().setItem(key, JSON.stringify(value)); } catch { return null; } };
const mine = () => store(() => localStorage, 'hung') ?? [];
let others = [];

export const names = () => [...new Set([...mine().slice(-4).reverse(), ...others, ...wall.first])].slice(0, MOST);

export async function visit() { // asks GitHub, at most every ten minutes
  const kept = store(() => sessionStorage, 'wall');
  if (kept && Date.now() - kept.at < 6e5) return void (others = kept.names);
  try {
    const r = await fetch(`https://api.github.com/repos/${wall.repo}/issues?state=all&labels=${wall.label}&per_page=${MOST}`);
    if (!r.ok) return;
    others = (await r.json()).filter((i) => !i.pull_request).map((i) => clean(i.title.replace(/^\s*roll\s*:/i, ''))).filter(Boolean);
    store(() => sessionStorage, 'wall', { at: Date.now(), names: others });
  } catch { /* the wall keeps the rolls it has */ }
}

export function leave(name) {
  const n = clean(name);
  if (!n) return;
  store(() => localStorage, 'hung', [...mine().filter((x) => x !== n), n].slice(-4));
  window.open(`https://github.com/${wall.repo}/issues/new?template=visitor.md&title=${encodeURIComponent(`Roll: ${n}`)}`, '_blank', 'noopener');
}

const paper = (name) => canvas(96, 512, (g, w, h) => {
  g.fillStyle = '#d9caa4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(90,60,30,${Math.random() * 0.07})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 14, 1); }
  g.fillStyle = '#0b0608';
  for (let y = 5; y < h; y += 15) { g.fillRect(4, y, 4, 7); g.fillRect(w - 8, y, 4, 7); }
  const letters = [...name], step = Math.min(17, 270 / letters.length);
  letters.forEach((ch, i) => bits(ch).forEach((on, b) => { if (on) g.fillRect(16 + b * 9.4, 26 + i * step, 6.6, step * 0.66); }));
  g.save(); g.translate(w / 2, h - 18); g.rotate(-Math.PI / 2);
  g.fillStyle = '#4a0f1b'; g.textBaseline = 'middle';
  let size = 44; do g.font = `500 ${size}px Grenze, serif`; while (g.measureText(name).width > 176 && --size > 12);
  g.fillText(name, 0, 2); g.restore();
});

export function buildWall(scene) {
  const group = new THREE.Group(), shape = new THREE.PlaneGeometry(0.066, 0.352, 2, 14), p = shape.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.012 * Math.sin((p.getY(i) + 0.176) * 11) + (p.getY(i) < -0.12 ? (p.getY(i) + 0.12) ** 2 * 9 : 0)); // the lower end still wants to roll up
  shape.translate(0, -0.176, 0); shape.computeVertexNormals();
  const WIDTH = 1.08, Y = 1.87, Z = -0.66;
  const sag = (x) => Y - 0.07 * (1 - (x / (WIDTH / 2)) ** 2);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const x = (i / 12 - 0.5) * WIDTH; return new THREE.Vector3(x, sag(x), Z); })), 40, 0.0028, 5), new THREE.MeshStandardMaterial({ color: '#8a6a3c', metalness: 0.8, roughness: 0.4 }));
  group.add(wire); scene.add(group);
  let strips = [];
  return {
    get strips() { return strips; },
    set(list) {
      for (const s of strips) { group.remove(s); s.material.map.dispose(); s.material.dispose(); }
      const gap = Math.min(0.12, (WIDTH - 0.1) / Math.max(1, list.length)), middle = (list.length - 1) / 2;
      const slots = list.map((_, i) => i - middle).sort((a, b) => Math.abs(a) - Math.abs(b));
      strips = list.map((name, i) => {
        const x = slots[i] * gap; // the newest in the middle, the older ones to both sides
        const m = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ map: paper(name), side: THREE.DoubleSide, roughness: 0.9, emissive: '#d9caa4', emissiveIntensity: 0.05 }));
        m.position.set(x, sag(x), Z + 0.006); m.userData = { name, seed: i * 2.4 }; m.castShadow = false;
        group.add(m);
        return m;
      });
    },
    update(time, calm) { if (!calm) for (const s of strips) { s.rotation.y = 0.16 * Math.sin(time * 0.5 + s.userData.seed); s.rotation.x = 0.025 * Math.sin(time * 0.8 + s.userData.seed); } },
  };
}
