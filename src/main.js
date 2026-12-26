import '@fontsource/grenze/400.css';
import '@fontsource/grenze/400-italic.css';
import '@fontsource/grenze/500.css';
import '@fontsource/grenze/600.css';
import '@fontsource-variable/grenze-gotisch';
import './style.css';
import * as THREE from 'three';
import { machine, lines, questions, me } from './content.js';
import { SONATA, punch, turnOver, throwDice, midi } from './music.js';
import { t, ui, lang, setLang } from './words.js';
import { Piano, Transport } from './audio.js';
import { loadModels } from './models.js';
import { buildPiano, KEY_TOP } from './piano.js';
import { buildGirl } from './girl.js';
import { buildStage } from './stage.js';
import { buildNeurons, cells } from './neurons.js';
import { compose, dreamAnew } from './composer.js';
import { buildActivity } from './activity.js';
import { buildTubule } from './tubule.js';
import { buildWall, visit, leave, names } from './visitors.js';
import { $, el, dress, machineSheet, nowPlaying, secretSheet, punchSheet, runTape } from './ui.js';
import { clamp, damp, lerp, smooth, v3 } from './kit.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sound = new Piano(), transport = new Transport(sound);
let world = null; // stays empty in a browser without WebGL, where the words still work

// ───────────────────────── the words
let mode = 'her'; // her: she plays · self: the piano plays · you: the visitor plays
let sheet = null, captionTimer;
function say(text, seconds = 5) {
  const c = $('#caption');
  clearTimeout(captionTimer);
  c.textContent = t(text);
  c.classList.add('on');
  captionTimer = setTimeout(() => c.classList.remove('on'), seconds * 1000);
}
function relabel() {
  $('#stand').textContent = t(mode === 'her' ? ui.stand : mode === 'you' ? ui.back : ui.play);
  $('#seat').textContent = t(mode === 'you' ? ui.up : ui.seat);
  $('#sound').textContent = t(sound.muted ? ui.off : ui.on);
  document.body.classList.toggle('seated', mode === 'you');
}

function openSheet(id, nodes, roll) {
  endTour();
  watch(false);
  if (mode === 'you') leaveSeat();
  hush(true);
  night = id === 'back' ? 1 : 0;
  sheet = id;
  const p = $('#paper');
  $('#sheet').replaceChildren(...nodes);
  p.hidden = false;
  $('#sheet').scrollTop = 0;
  p.offsetWidth;
  p.classList.add('out');
  document.body.classList.add('reading');
  document.querySelectorAll('#rolls button').forEach((b) => b.setAttribute('aria-current', b.dataset.id === id));
  if (roll) transport.load(roll, 1);
  if (mode === 'her' && (world?.girl.state.secret === 0 || id === machine.id)) stand(true); // until then she keeps playing, whatever the roll
}
// ───────────────────────── the screen that shows the networks at work
let watching = false;
const activity = buildActivity({
  close: () => { watch(false); $('#watch').focus({ preventScroll: true }); },
  changed(step) { // a cell was switched off or on: a dream goes on with the network as it is now
    if (transport.roll?.id === 'dream' && step >= 0) transport.swap(dreamAnew(transport.roll, step));
    return transport.roll;
  },
});
function watch(on = true) {
  if (on) { closeSheet(); hush(true); }
  watching = on;
  $('#net').hidden = !on;
  document.body.classList.toggle('watching', on);
}
function closeSheet() {
  if (!sheet) return;
  const was = sheet;
  sheet = null;
  night = 0;
  $('#paper').classList.remove('out');
  document.body.classList.remove('reading');
  document.querySelectorAll('#rolls button').forEach((b) => b.setAttribute('aria-current', false));
  setTimeout(() => { if (!sheet) $('#paper').hidden = true; }, 900);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  transport.load(SONATA, 1.2);
  document.querySelector(`#rolls [data-id="${was}"]`)?.focus({ preventScroll: true });
}
function pick(id) {
  if (sheet === id) return closeSheet();
  if (id === 'back') return found() ? turn() : null;
  if (id === 'exhibition') return tour();
  if (id !== machine.id) return;
  openSheet(id, machineSheet(DEEDS), punch(machine.title));
  $('#close').focus({ preventScroll: true });
}
function start(roll) { // a button that plays is always heard, even if the sound was off
  if (sound.muted) switchSound();
  sound.start();
  roll();
  nowPlaying(transport.roll);
}
const DEEDS = {
  visit: () => tour(),
  same: () => start(() => transport.load(SONATA, 0.4)),
  chance: () => start(() => transport.load(throwDice(SONATA), 0.4)),
  dream: () => start(() => transport.load(compose(), 0.4)),
  watch: () => { watch(); start(() => transport.load(compose(), 0.4)); },
  before: () => start(() => wakeUp('before')),
  after: () => start(() => wakeUp('after')),
  keep() { // what plays now, as a file
    const roll = transport.roll ?? SONATA, url = URL.createObjectURL(new Blob([midi(roll)], { type: 'audio/midi' }));
    el('a', { href: url, download: `the-conscious-machine-${roll.id}.mid` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    $('#now').textContent = t(ui.saved);
  },
  async keyboard() { // a real keyboard plays this piano
    const access = await navigator.requestMIDIAccess().catch(() => null), inputs = [...(access?.inputs.values() ?? [])];
    if (!inputs.length) return void ($('#now').textContent = t(ui.noKeyboard));
    for (const i of inputs) i.onmidimessage = ({ data: [status, m, v] }) => {
      const kind = status & 0xf0;
      if (kind === 0x90 && v) { if (mode !== 'you') takeSeat(); press(`midi${m}`, m, 0.15 + (v / 127) * 0.6); } else if (kind === 0x90 || kind === 0x80) release(`midi${m}`);
    };
    takeSeat();
  },
};
function wakeUp(when = 'after') { // the culture plays, and then it sleeps again
  const roll = cells(when);
  transport.load(roll, 0.6);
  setTimeout(() => { if (transport.roll === roll) { transport.load(SONATA, 1); nowPlaying(SONATA); if (!sheet) say(ui.asleep, 6); } }, (roll.length + 0.4) * 1000);
}
function openPunch(word = '') {
  openSheet('punch', punchSheet(word, { names, play: (w) => transport.load(punch(w), 0.5), hang: (w) => { leave(w); world?.wall.set(names()); } }), word ? punch(word) : null);
  if (matchMedia('(hover: hover)').matches) $('#word').focus({ preventScroll: true });
}
// the roll turned over, for those who found out how
const found = () => { try { return localStorage.getItem('found') === 'yes'; } catch { return false; } };
const BACK = turnOver(SONATA);
let night = 0; // 1 when the candles are out
function turn() {
  try { localStorage.setItem('found', 'yes'); } catch { /* then it has to be found again */ }
  say('', 0);
  openSheet('back', secretSheet(BACK.notes.length), BACK);
  write();
  $('#close').focus({ preventScroll: true });
}

// ───────────────────────── questions for her
let asking = false;
const talk = $('#talk');
function hush(quiet) {
  if (!asking) return;
  asking = false;
  talk.hidden = true;
  document.body.classList.remove('asking');
  if (!quiet && transport.roll !== SONATA) transport.load(SONATA, 1);
}
function speak(text, show) {
  const b = (label, onclick, className = '') => el('button', { textContent: t(label), onclick, className });
  const offers = (show ?? []).map((id) => {
    const away = me.links.find((l) => l.id === id);
    if (away) return el('a', { href: away.url, textContent: t(away.label), className: 'roll' });
    return b(id === machine.id ? machine.nav : ui.visit, () => pick(id), 'roll');
  });
  talk.firstElementChild.textContent = t(text);
  talk.scrollTop = 0;
  talk.lastElementChild.replaceChildren(...offers.filter(Boolean), ...questions.map((q) => b(q.ask, () => { talk.q = q; speak(q.answer, q.show); q.cells ? wakeUp() : transport.load(q.dream ? compose() : punch(q.word), 0.7); })), b(ui.enough, () => { hush(); $('#ask').focus({ preventScroll: true }); }, 'enough'));
}
function ask(text = ui.askTitle) {
  endTour();
  watch(false);
  if (sheet) closeSheet();
  if (mode === 'you') leaveSeat(true);
  if (mode === 'her') stand(true);
  asking = true;
  talk.q = null;
  say('', 0);
  speak(text);
  talk.hidden = false;
  talk.scrollTop = 0;
  document.body.classList.add('asking');
  talk.querySelector('button').focus({ preventScroll: true });
}

function write() { dress({ pick, found: found() }); activity.write(); relabel(); if (sheet) document.querySelector(`#rolls [data-id="${sheet}"]`)?.setAttribute('aria-current', true); }
write();
$('#lang').onclick = () => { setLang(lang === 'en' ? 'tr' : 'en'); say('', 0); write(); if (asking) speak(talk.q?.answer ?? ui.askTitle, talk.q?.show); };
$('#ask').onclick = () => ask();
$('#punch').onclick = () => openPunch();
$('#watch').onclick = () => { watch(); if (transport.roll === SONATA && mode !== 'you') start(() => transport.load(compose(), 0.4)); };
$('#close').onclick = closeSheet;
$('#exit').onclick = () => { endTour(); if (mode === 'her') sit(); else transport.load(SONATA, 1); };
$('#sheet').onscroll = (e) => $('#paper').style.setProperty('--turn', `${-e.target.scrollTop % 27}px`);
$('#stand').onclick = () => (mode === 'her' ? stand() : sit());
$('#seat').onclick = () => (mode === 'you' ? sit() : takeSeat());
function switchSound() {
  sound.mute(!sound.muted);
  $('#sound').setAttribute('aria-pressed', !sound.muted);
  relabel();
}
$('#sound').onclick = switchSound;

// ───────────────────────── what she does
let scene = 0; // a new wish of the visitor cancels the old one
const tweens = new Set();
const tween = (seconds, step, id = scene) => new Promise((done) => {
  tweens.add({ t: 0, seconds, step, done, id });
});
const rest = (s, id) => tween(s, () => {}, id);
const ASIDE = [v3(0, 0, 0.6), v3(-0.42, 0, 0.74), v3(-0.86, 0, 0.62), v3(-1.06, 0, 0.36)];
const path = new THREE.CatmullRomCurve3(ASIDE);
const FACING = 0.72, SEATED = 0.6;
const turnTo = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
let spot = 0; // how far along the path she is, 0 at the piano and 1 aside

async function stand(quick) {
  if (mode === 'her') mode = 'self';
  relabel();
  const id = ++scene, g = world?.girl.state;
  if (!g) return;
  if (!quick) g.secret = 0;
  if (g.play > 0.5 && g.up < 0.5) {
    // the hands leave the keys, and the keys go on
    world.close = !quick;
    await tween(quick ? 0.6 : 1.3, (t) => { g.lift = smooth(0, 1, t); }, id);
    if (!quick) { say(ui.stopped, 6); world.gaze = 'hands'; await rest(2.6, id); }
  }
  world.close = false;
  const s0 = world.stage.stool.position.z, up0 = g.up, play0 = g.play;
  await tween(1.9, (t) => {
    g.up = lerp(up0, 1, smooth(0.05, 1, t));
    g.play = lerp(play0, 0, smooth(0.1, 0.8, t));
    g.z = lerp(0.64, 0.6, t);
    world.stage.stool.position.z = lerp(s0, 1.14, smooth(0.1, 0.8, t));
  }, id);
  if (!quick) say(ui.itself, 7);
  await walk(1, id);
  world.gaze = 'visitor';
  if (quick) return;
  await rest(7, id);
  if (mode === 'self' && !sheet && !asking && !shown) say(ui.whatIf, 9);
}
async function walk(to, id, pace = 3.6) {
  const g = world.girl.state, from = spot, yaw0 = g.yaw, p = v3(), d = v3();
  world.gaze = 'path';
  await tween(Math.max(0.01, Math.abs(to - from) * pace), (t) => {
    spot = lerp(from, to, smooth(0, 1, t));
    path.getPointAt(clamp(spot), p); path.getTangentAt(clamp(spot), d);
    g.x = p.x; g.z = p.z;
    const way = Math.atan2(d.x, d.z) + (to < from ? Math.PI : 0), end = to ? FACING : Math.PI;
    g.yaw = turnTo(turnTo(yaw0, way, smooth(0, 0.3, t)), end, smooth(0.68, 1, t));
  }, id);
}
async function sit() {
  endTour();
  aloneSince = 1e9; // she was asked to play, so she plays until somebody asks her to stand
  const g = world?.girl.state, way = g?.up > 0.5 ? spot * 2.4 : 0, ready = way + 1.7; // the music waits until her hands are down
  if (mode === 'you') leaveSeat(true, ready);
  mode = 'her';
  relabel();
  const id = ++scene;
  if (!g) return;
  if (transport.roll !== SONATA) transport.load(SONATA, ready);
  if (g.up > 0.5) await walk(0, id, 2.4);
  world.gaze = 'hands';
  world.close = false;
  const s0 = world.stage.stool.position.z, up0 = g.up, z0 = g.z, x0 = g.x;
  g.lift = 1;
  await tween(1.2, (t) => {
    g.up = lerp(up0, 0, smooth(0, 0.95, t));
    g.x = lerp(x0, 0, t); g.z = lerp(z0, 0.64, t); g.yaw = turnTo(g.yaw, Math.PI, t);
    g.play = smooth(0.35, 1, t);
    world.stage.stool.position.z = lerp(s0, SEATED, smooth(0.1, 0.8, t));
  }, id);
  spot = 0;
  await tween(0.5, (t) => { g.lift = 1 - smooth(0, 1, t); }, id);
}

// ───────────────────────── the exhibition: she plays, and then the questions come
let shown = null, onward = null; // the view that is on, and the way to the next scene
const linger = (seconds, id) => Promise.race([rest(seconds, id), new Promise((go) => { onward = go; })]);
function put(seated) { // puts her somewhere at once, while the picture is dark
  const g = world.girl.state;
  if (seated) { spot = 0; Object.assign(g, { up: 0, play: 1, lift: 0, x: 0, z: 0.64, yaw: Math.PI, secret: 1 }); } else { spot = 1; path.getPointAt(1, eye); Object.assign(g, { up: 1, play: 0, lift: 0, x: eye.x, z: eye.z, yaw: FACING }); }
  world.stage.stool.position.z = seated ? SEATED : 1.14;
  world.gaze = seated ? 'hands' : 'visitor';
}
async function tour() {
  if (!world) return pick(machine.id);
  closeSheet();
  hush();
  if (mode === 'you') leaveSeat(true);
  const id = ++scene, ACTS = {
    async lift() { world.close = true; world.girl.state.secret = 0; await tween(1.5, (t) => { world.girl.state.lift = smooth(0, 1, t); }, id); },
    glass: () => dip(id, () => { mode = 'self'; relabel(); put(false); world.girl.show(false); shown = 'glass'; }),
    mind: () => dip(id, () => { world.girl.show(true); shown = 'mind'; }),
    dream: () => { transport.load(compose(), 1.2); if (innerWidth > 820) watch(); }, // the picture moves aside and the network shows itself
    dark: () => { night = 1; },
  };
  document.body.classList.add('touring');
  document.activeElement?.blur(); // so that the space bar turns the page
  shown = 'dark';
  say('', 0);
  await dip(id, () => { mode = 'her'; relabel(); put(true); shown = 'player'; if (transport.roll !== SONATA) transport.load(SONATA, 1); });
  while (!heard && shown) await rest(0.3, id);
  await rest(1.5, id);
  for (const { view, seconds, act, text, by } of ui.scenes) {
    if (!shown || id !== scene) return;
    say('', 0);
    if (act) await ACTS[act]();
    if (!shown || id !== scene) return;
    if (act !== 'dream') watch(false);
    shown = view;
    await rest(1, id);
    if (!shown) return;
    say(text, seconds + 2);
    if (by) $('#caption').append(el('small', { textContent: t(by) }));
    await linger(seconds, id);
  }
  if (shown && id === scene) endTour();
}
async function dip(id, change) { // the picture goes dark, and something is different when it comes back
  document.body.classList.add('dip');
  await rest(0.8, id);
  if (!shown) return;
  change();
  if (world) world.cut = true;
  document.body.classList.remove('dip');
}
function endTour() {
  if (!shown) return;
  shown = null;
  onward?.();
  watch(false);
  if (world) world.girl.show(true);
  document.body.classList.remove('dip');
  night = 0;
  say('', 0);
  document.body.classList.remove('touring');
  history.replaceState(null, '', location.pathname + location.search);
}

// ───────────────────────── the visitor's turn
const WHITES = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'], WHITE_AT = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
const BLACKS = { KeyW: 1, KeyE: 3, KeyT: 6, KeyY: 8, KeyU: 10, KeyO: 13, KeyP: 15 };
const offset = (code) => (code in BLACKS ? BLACKS[code] : WHITES.includes(code) ? WHITE_AT[WHITES.indexOf(code)] : null);
let base = 60, live = null, lastTouch = 0, paused = { roll: SONATA, at: 0 };
const down = new Map(); // what holds a key → { m, note, voice }
function labels() {
  if (!world || !matchMedia('(hover: hover)').matches) return;
  const name = (c) => (c === 'Semicolon' ? ';' : c.slice(3));
  world.piano.label([...WHITES, ...Object.keys(BLACKS)].map((c) => [base + offset(c), name(c)]));
}
function takeSeat() {
  endTour();
  closeSheet();
  hush();
  if (mode === 'her' || (world && world.girl.state.up < 0.99)) stand(true);
  mode = 'you';
  relabel();
  // the piano goes on by itself until the visitor touches a key
  if (!transport.roll) transport.load(SONATA);
  live = null;
  labels();
  if (world) world.piano.letters.visible = true;
  say(matchMedia('(hover: hover)').matches ? ui.waitKeys : ui.wait, 8);
}
function leaveSeat(resume, lead = 0.8) {
  for (const k of [...down.keys()]) release(k);
  mode = 'self';
  live = null;
  if (world) world.piano.letters.visible = false;
  relabel();
  if (resume && !transport.roll) transport.load(paused.roll, lead, paused.at);
}
function press(by, m, v = 0.5) {
  if (m == null || m < 21 || m > 108 || down.get(by)?.m === m) return;
  release(by);
  if (!live) { if (transport.roll) paused = { roll: transport.roll, at: Math.max(0, transport.pos) }; transport.stop(); live = { live: true, notes: [], length: 1e9, since: clock }; $('#caption').classList.remove('on'); }
  const note = { t: clock - live.since, d: Infinity, m, v };
  live.notes.push(note);
  activity.key(m);
  if (live.notes.length > 160) live.notes.shift();
  down.set(by, { m, note, voice: sound.ctx && sound.play(m, v, 0) });
  lastTouch = clock;
  // her first three notes, twice, in any octave
  played.push(m % 12);
  if (played.length > KEY.length) played.shift();
  if (mode === 'you' && played.join() === KEY.join()) { played.length = 0; setTimeout(turn, 900); }
}
const KEY = [8, 1, 4, 8, 1, 4], played = [];
function release(by) {
  const h = down.get(by);
  if (!h) return;
  down.delete(by);
  h.note.d = Math.max(0.08, (live ? clock - live.since : 0) - h.note.t);
  h.voice?.stop();
  lastTouch = clock;
}
function goOn() { // nobody has touched a key for a while, so the piano goes on where it was
  if (mode !== 'you' || !live || down.size || clock - lastTouch < 2.5) return;
  live = null;
  transport.load(paused.roll, 0.4, paused.at);
  say(ui.goesOn, 5);
}

addEventListener('keydown', (e) => {
  if (e.code === 'Escape') return shown ? $('#exit').click() : sheet ? closeSheet() : watching ? watch(false) : asking ? hush() : mode === 'you' ? sit() : null;
  if (shown && (e.code === 'Space' || e.code === 'ArrowRight') && e.target.id !== 'exit') return onward?.();
  if (mode !== 'you' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input')) return;
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { base = clamp(base + (e.code === 'ArrowLeft' ? -12 : 12), 36, 84); return labels(); }
  const o = offset(e.code);
  if (o != null) { e.preventDefault(); press(e.code, base + o, 0.42 + Math.random() * 0.12); }
});
addEventListener('keyup', (e) => release(e.code));
addEventListener('blur', () => { for (const k of [...down.keys()]) release(k); });

// ───────────────────────── sound may start with the first touch, or at once where the browser allows it
let heard = false, clock = 0, aloneSince = 0;
function hear() {
  if (heard || !sound.allowed) return;
  heard = true;
  $('#hear').hidden = true;
  aloneSince = clock;
  sound.loaded.then(() => {
    if (sheet || asking || transport.roll !== SONATA) return;
    transport.load(SONATA, 0.35); // from the first note
    if (mode === 'her' && !shown) say(ui.long, 5);
  });
}
const wake = () => { if (!heard) sound.start(); };
sound.start();
sound.ctx.addEventListener('statechange', hear);
hear();
for (const e of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(e, wake, { capture: true });
document.addEventListener('visibilitychange', () => { if (sound.ctx) document.hidden ? heard && sound.ctx.suspend() : heard && sound.ctx.resume(); });

// ───────────────────────── the dark
const on = new Map();

async function build() {
  const canvas = $('#world'), models = await loadModels(Math.min(innerWidth, innerHeight) < 700);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const three = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
  const stage = buildStage(renderer, three), piano = buildPiano(three, models.piano), girl = buildGirl(three, models.girl);
  stage.stool.position.set(0, 0, SEATED);
  const wall = buildWall(three), tubule = buildTubule(three), neurons = buildNeurons(three);
  wall.set(names());
  document.fonts?.load("500 44px Grenze").then(() => wall.set(names()));

  // slower computers get fewer pixels first, then no mirror in the floor
  const tiers = [1.75, 1.25, 1, 0.8];
  let tier = innerWidth < 821 ? 1 : 0, frames = 0, spent = 0;
  const ratio = () => Math.min(devicePixelRatio, tiers[tier]);
  const size = () => { renderer.setPixelRatio(ratio()); renderer.setSize(innerWidth, innerHeight, false); };
  addEventListener('resize', size);
  size();
  const ease = (dt) => {
    if (clock < 3 || document.hidden || dt > 0.4) return;
    frames++; spent += dt;
    if (spent < 1.5) return;
    const slow = spent / frames;
    if (slow > (tier < 2 ? 0.024 : 0.045) && tier < tiers.length - 1) { tier++; size(); if (tier === 2) stage.reflections(false); }
    frames = spent = 0;
  };

  // ── the camera moves around the piano
  const VIEWS = {
    her: { az: 0.98, pol: 1.3, dist: 5.7, at: v3(0.02, 0.66, 0.2) },
    self: { az: 0.42, pol: 1.34, dist: 6.1, at: v3(-0.2, 0.72, 0.15) },
    lift: { az: 0.95, pol: 1.13, dist: 2.7, at: v3(0.02, 0.7, 0.22) }, // her hands in the air above keys that still move
    you: { az: 0, pol: 0.86, dist: 1.6, at: v3(0, 0.69, 0.07) },
    player: { az: -0.8, pol: 1.33, dist: 5, at: v3(0.02, 0.74, 0.25) }, hands: { az: -1.52, pol: 1.08, dist: 1.3, at: v3(0, 0.7, 0.3) }, face: { az: -1.86, pol: 1.4, dist: 1.6, at: v3(0, 1.08, 0.4) },
    glass: { az: 0.24, pol: 1.42, dist: 2.1, at: v3(0, 0.98, 0) }, mind: { az: 0.3, pol: 1.42, dist: 3.6, at: v3(-0.48, 1.3, 0.15) }, eyes: { az: 0.5, pol: 1.5, dist: 2.1, at: v3(-0.9, 1.5, 0.36) }, whole: { az: 0.1, pol: 1.4, dist: 7.4, at: v3(-0.2, 0.95, 0) },
    jar: { az: 0.3, pol: 1.44, dist: 1.25, at: v3(0.3, 1.4, -0.23) },
    read: { az: 0.36, pol: 1.36, dist: 5.7, at: v3(-0.3, 0.86, 0.1) },
  };
  const cam = { ...VIEWS.her, at: VIEWS.her.at.clone(), side: 0, high: 0 }, own = { az: 0, pol: 0, zoom: 1 };
  let view = 'her';
  const aim3 = v3();
  const place = (dt) => {
    const want = (shown === 'dark' ? null : shown) ?? (sheet ? 'read' : mode === 'self' && world.close ? 'lift' : mode);
    if (want !== view) { view = want; own.az = own.pol = 0; own.zoom = 1; }
    const v = VIEWS[view], tall = innerWidth < 821, aspect = innerWidth / (tall && (sheet || watching) ? innerHeight * 0.36 : innerHeight);
    const fit = view === 'you' ? clamp(1.5 / aspect, 1, 1.3) : view === 'her' || view === 'lift' ? clamp(1.2 / aspect, 1, 1.95) : clamp(1.25 / (innerWidth / innerHeight), 1, view === 'self' || view === 'mind' || view === 'player' ? 2 : 1.65), k = calm || world.cut ? 1e3 : 1.7;
    world.cut = false;
    const drift = calm ? 0 : Math.sin(clock * 0.11) * 0.035;
    cam.az = damp(cam.az, clamp(v.az + own.az, Math.min(-1.4, v.az), Math.max(1.4, v.az)) + drift, k, dt);
    cam.pol = damp(cam.pol, clamp(v.pol + own.pol, 0.55, 1.52), k, dt);
    cam.dist = damp(cam.dist, v.dist * fit * own.zoom, k, dt);
    cam.at.lerp(aim3.copy(v.at).setX(v.at.x + (tall && view === 'self' ? 0.14 : 0)), 1 - Math.exp(-k * dt));
    cam.side = damp(cam.side, tall ? 0 : sheet || watching ? Math.min(560, innerWidth * 0.46) / 2 : asking ? Math.min(420, innerWidth * 0.36) / 2 : 0, 2.6, dt);
    cam.high = damp(cam.high, tall && !shown ? (sheet || watching ? innerHeight * 0.31 : view === 'you' ? 0 : innerHeight * 0.06) : 0, 2.6, dt);
    camera.position.setFromSphericalCoords(cam.dist, cam.pol, cam.az).add(cam.at);
    camera.lookAt(cam.at);
    camera.aspect = innerWidth / innerHeight;
    camera.setViewOffset(innerWidth, innerHeight, cam.side, cam.high, innerWidth, innerHeight);
  };

  // ── hands of the visitor
  const ray = new THREE.Raycaster(), p2 = new THREE.Vector2();
  const box = (w, h, d) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d));
  const herBox = box(0.7, 1.5, 0.6), caseBox = box(1.65, 1.3, 0.7);
  caseBox.position.set(0, 0.65, -0.1); caseBox.updateMatrixWorld();
  const aim = (e) => { p2.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); ray.setFromCamera(p2, camera); };
  const keyUnder = (e) => { aim(e); const h = ray.intersectObjects([piano.blacks, piano.whites])[0]; return h && piano.keyAt(h.object, h.instanceId); };
  const under = (e) => {
    aim(e);
    herBox.position.set(girl.state.x, 0.75, girl.state.z); herBox.updateMatrixWorld();
    const h = ray.intersectObjects([herBox, caseBox, neurons.glass, ...wall.strips])[0];
    return h ? (h.object === neurons.glass ? 'cells' : h.object === herBox ? 'her' : h.object === caseBox ? 'piano' : h.object.userData.name) : null;
  };
  const touches = new Map();
  let moved = 0, spread = 0;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    const m = mode === 'you' && !sheet ? keyUnder(e) : null;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY, key: m != null, first: !heard });
    moved = 0; spread = 0;
    if (m != null) press('p' + e.pointerId, m);
  };
  canvas.onpointermove = (e) => {
    const t = touches.get(e.pointerId);
    world.pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    if (!t) { if (e.pointerType === 'mouse') canvas.classList.toggle('hot', mode === 'you' ? keyUnder(e) != null : !!under(e)); return; }
    if (t.key) { const m = keyUnder(e); if (m != null) press('p' + e.pointerId, m, 0.42); return; }
    const dx = e.clientX - t.x, dy = e.clientY - t.y;
    t.x = e.clientX; t.y = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    if (touches.size === 2) {
      const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (spread) own.zoom = clamp(own.zoom * (spread / d), 0.45, 1.3);
      spread = d;
      return;
    }
    const s = view === 'you' ? 0.0016 : 0.005;
    own.az = clamp(own.az - dx * s, Math.min(0, -1.4 - VIEWS[view].az), Math.max(0, 1.4 - VIEWS[view].az));
    own.pol = clamp(own.pol - dy * s * 0.7, 0.55 - VIEWS[view].pol, 1.52 - VIEWS[view].pol);
  };
  let line = 0;
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    const held = touches.get(e.pointerId);
    touches.delete(e.pointerId);
    release('p' + e.pointerId);
    if (!held || held.key || held.first || moved > 8 || e.type === 'pointercancel') return;
    if (shown) return onward?.();
    const what = under(e);
    if (mode === 'you') return;
    if (what === 'piano' && !sheet) takeSeat();
    if (what === 'cells') { if (!sheet) { watch(); if (mode === 'her') stand(true); say(ui.awake, 8); } wakeUp(); }
    if (what && !['her', 'piano', 'cells'].includes(what) && !sheet) { // a visitor's roll
      hush(true);
      const roll = punch(what);
      transport.load(roll, 0.5);
      say(ui.was(what), 6);
      if (mode === 'her') stand(true);
      setTimeout(() => { if (transport.roll === roll) transport.load(SONATA, 0.6); }, (roll.length + 0.2) * 1000);
    }
    if (what === 'her') {
      if (mode === 'her') return stand();
      world.gaze = 'visitor';
      const loops = transport.loops, count = t(ui.times(loops));
      let text = t(lines[line++ % lines.length]);
      if (text.includes('{loops}') && !loops) text = t(lines[line++ % lines.length]);
      if (!sheet) ask(text.replace('{loops}', count));
    }
  };
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); own.zoom = clamp(own.zoom * Math.exp(e.deltaY * 0.0008), 0.45, 1.3); }, { passive: false });

  world = { wall, dark: 0, ease, renderer, three, camera, stage, piano, girl, gaze: 'hands', pointer: new THREE.Vector2(), cam };
  const look = v3(), eyes = v3();
  return (dt) => {
    clock += dt;
    for (const t of [...tweens]) {
      if (t.id !== scene) { tweens.delete(t); continue; }
      t.t += dt;
      t.step(clamp(t.t / t.seconds));
      if (t.t >= t.seconds) { tweens.delete(t); t.done(); }
    }
    transport.update();
    goOn();
    const playing = live ?? transport.roll, pos = playing === live && live ? clock - live.since : transport.pos;
    on.clear();
    if (playing && playing === transport.roll) for (const n of playing.notes) { const d = pos - n.t; if (d >= 0 && d < Math.min(n.d * 0.94, n.d - 0.03)) on.set(n.m, n.v); }
    for (const h of down.values()) on.set(h.m, 0.5);
    piano.update(dt, clock, on, playing, pos, calm, (shown && girl.state.secret ? 0.35 : mode === 'her' ? 0.75 : 1.25) + world.dark * 0.9);
    world.dark = damp(world.dark, night, 1.1, dt);
    wall.update(clock, calm);
    neurons.update(dt, clock, playing, pos);
    activity.update(dt, playing, pos, neurons.spikes, clock);
    tubule.update(dt, clock, (sheet === machine.id || shown === 'mind' || shown === 'eyes' || shown === 'whole') && girl.state.up > 0.9 && spot > 0.95, on, girl.headPos, calm);

    // where she looks
    if (world.gaze === 'visitor') { eyes.copy(camera.position); if (mode === 'you') eyes.set(0, KEY_TOP, 0.1); else eyes.x += world.pointer.x * 0.9; eyes.y += world.pointer.y * 0.4; } else if (world.gaze === 'hands') eyes.set((girl.hands[0].x + girl.hands[1].x) / 2 + Math.sin(clock * 0.4) * 0.14, KEY_TOP, 0.12); else eyes.set(-0.3, 1.0, 1.6);
    look.lerp(eyes, 1 - Math.exp(-dt * 4));
    girl.state.look.copy(look);
    girl.update(dt, clock, piano, on, transport.roll === SONATA || (mode === 'her' && !live) ? playing : null, pos, calm);
    // when nobody asks, she stands up by herself
    if (heard && mode === 'her' && !sheet && !watching && !asking && !shown && girl.state.lift < 0.01 && girl.state.play > 0.99 && clock - aloneSince > 45) { aloneSince = 1e9; stand(); }
    const t = sheet && $('#sheet .tape');
    if (t) { if (transport.roll?.word) runTape(t, pos); }
    place(dt);
    stage.update(clock, ratio(), calm, world.dark);
  };
}

visit().then(() => world?.wall.set(names()));
transport.load(SONATA, 1.5);
setInterval(() => transport.update(), 50); // the music does not wait for a slow picture
async function light() {
  const slow = setTimeout(() => say(ui.candles, 60), 900);
  let step;
  try { step = await build(); } catch (e) { console.warn('No 3D here, so the piano stays in the dark.', e); }
  clearTimeout(slow);
  $('#caption').classList.remove('on');
  document.body.classList.add('lit');
  $('#hear').hidden = heard;
  if (!step) return;
  const { renderer, three, camera, girl, stage } = world, g = girl.state;
  if (mode !== 'her') { // the visitor was faster than the models
    spot = 1; path.getPointAt(1, eye); Object.assign(g, { up: 1, play: 0, lift: 0, x: eye.x, z: eye.z, yaw: FACING }); stage.stool.position.z = 1.14; world.gaze = 'visitor';
    if (mode === 'you') { labels(); world.piano.letters.visible = true; }
  }
  let before = 0;
  const loop = (now) => { const dt = Math.min(0.1, (now - before) / 1000 || 0.016); before = now; step(dt); renderer.render(three, camera); world.ease(dt); };
  if (import.meta.env.DEV) window.lab = { step, draw: () => renderer.render(three, camera), world, transport, stand, sit, pick, takeSeat, tour, midi, compose, cells, ask, turn, press, release, SONATA, say };
  if (!(import.meta.env.DEV && location.search.includes('still'))) renderer.setAnimationLoop(loop);
}
const eye = v3();
light.done = light();

const from = decodeURIComponent(location.hash.slice(1));
if (from.startsWith('say=')) openPunch(from.slice(4).slice(0, 18)); else {
  if (from) history.replaceState(null, '', location.pathname + location.search);
  light.done.then(() => { if (world && mode === 'her' && !sheet && !asking) tour(); }); // every visit begins with the exhibition
}
addEventListener('hashchange', () => { const h = decodeURIComponent(location.hash.slice(1)); if (h && h !== sheet) h === 'exhibition' ? shown || tour() : h.startsWith('say=') ? openPunch(h.slice(4)) : pick(h); });
