// A real piano: recordings of a Yamaha C5 by Alexander Holm (Salamander Grand Piano, CC BY 3.0).

const FILES = { Ds1: 27, Fs1: 30, A1: 33, C2: 36, Ds2: 39, Fs2: 42, A2: 45, C3: 48, Ds3: 51, Fs3: 54, A3: 57, C4: 60, Ds4: 63, Fs4: 66, A4: 69, C5: 72, Ds5: 75, Fs5: 78, A5: 81, C6: 84, Ds6: 87, Fs6: 90, A6: 93, C7: 96 };

export class Piano {
  ctx = null;
  samples = [];
  voices = new Set();
  muted = false;

  // The recordings are fetched and unpacked while the page opens, so that nothing is left to wait for.
  // Most browsers then keep the sound back until the visitor clicks or presses a key; start() may be called again then.
  start() {
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume();
    return (this.loaded ??= this.load());
  }
  get allowed() { return this.ctx?.state === 'running'; }
  async load() {
    const ctx = (this.ctx = new AudioContext({ latencyHint: 'interactive' }));
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    const soft = ctx.createDynamicsCompressor();
    soft.threshold.value = -14; soft.ratio.value = 3;
    this.master.connect(soft).connect(ctx.destination);
    this.dry = ctx.createGain();
    this.dry.gain.value = 2.1;
    this.dry.connect(this.master);
    const hall = ctx.createConvolver();
    hall.buffer = this.hall(3.4);
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    this.dry.connect(hall).connect(wet).connect(this.master);
    await Promise.all(Object.entries(FILES).map(async ([name, m]) => {
      try {
        const buffer = await ctx.decodeAudioData(await (await fetch(`./piano/${name}.mp3`)).arrayBuffer());
        const d = buffer.getChannelData(0);
        let i = 0;
        while (i < d.length && Math.abs(d[i]) < 0.004) i++;
        this.samples.push({ m, buffer, from: Math.max(0, i / buffer.sampleRate - 0.004) });
      } catch (e) { console.warn('A piano sample did not load', name, e); }
    }));
  }

  // An empty stone room.
  hall(seconds) {
    const { sampleRate: sr } = this.ctx, n = (seconds * sr) | 0, b = this.ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let low = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n, k = 0.55 - 0.45 * t;
        low += k * ((Math.random() * 2 - 1) - low);
        d[i] = low * Math.pow(1 - t, 3.2) * Math.min(1, i / (0.012 * sr));
      }
    }
    return b;
  }

  get ready() { return this.samples.length > 0; }

  // Plays a note at a time of the audio clock, and returns what stops it.
  play(m, v, at, d = Infinity) {
    if (!this.ready) return null;
    let s = this.samples[0];
    for (const x of this.samples) if (Math.abs(x.m - m) < Math.abs(s.m - m)) s = x;
    const { ctx } = this, src = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = s.buffer;
    src.playbackRate.value = 2 ** ((m - s.m) / 12);
    tone.type = 'lowpass';
    tone.frequency.value = 900 + 7000 * v * v + 18 * m;
    g.gain.value = 0.25 + v * 1.1;
    src.connect(tone).connect(g).connect(this.dry);
    at = Math.max(at, ctx.currentTime);
    src.start(at, s.from);
    const voice = { stop: (when = ctx.currentTime, fade = 0.35) => {
      when = Math.max(when, ctx.currentTime);
      g.gain.setValueAtTime(g.gain.value, when);
      g.gain.setTargetAtTime(0, when, fade / 3);
      src.stop(when + fade * 2);
    } };
    if (d < Infinity) voice.stop(at + d);
    this.voices.add(voice);
    src.onended = () => this.voices.delete(voice);
    return voice;
  }

  hush() { for (const v of this.voices) try { v.stop(undefined, 0.5); } catch { /* it has already ended */ } }

  mute(yes) {
    this.muted = yes;
    if (this.ctx) this.master.gain.setTargetAtTime(yes ? 0 : 1, this.ctx.currentTime, 0.08);
  }
}

// Turns a roll. It keeps its place whether or not there is sound yet.
export class Transport {
  roll = null;
  loops = 0;
  origin = 0;
  next = 0;
  constructor(piano) { this.piano = piano; }

  clock() { return this.piano.ctx?.state === 'running' ? this.piano.ctx.currentTime : performance.now() / 1000; }

  load(roll, lead = 0.8, from = 0) {
    this.piano.hush();
    this.roll = roll;
    this.loops = 0;
    this.origin = this.clock() + lead - from;
    this.next = Math.max(0, roll.notes.findIndex((n) => n.t >= from));
    this.source = this.clockName();
  }
  // Another roll takes over in the middle of the music, without a pause.
  swap(roll) {
    const turn = this.loops, i = roll.notes.findIndex((n) => n.t > this.pos + 0.3);
    this.roll = roll;
    this.next = i < 0 ? (turn + 1) * roll.notes.length : turn * roll.notes.length + i;
  }
  clockName() { return this.piano.ctx?.state === 'running' ? 'audio' : 'page'; }
  stop() { this.piano.hush(); this.roll = null; }

  // Seconds into the roll. It is negative while the paper runs up to the first hole.
  get pos() {
    if (!this.roll) return 0;
    const t = this.clock() - this.origin;
    return t < 0 ? t : t % this.roll.length;
  }

  update() {
    if (!this.roll) return;
    const name = this.clockName();
    if (name !== this.source) { // the sound has just been allowed: go on from the same place
      const old = (this.source === 'audio' ? this.lastPos : this.lastPos) ?? 0;
      this.source = name;
      this.origin = this.clock() - old;
      this.next = this.roll.notes.findIndex((n) => n.t >= old);
      if (this.next < 0) this.next = this.roll.notes.length;
      this.turn = 0;
    }
    const { notes, length } = this.roll, now = this.clock();
    this.loops = Math.max(0, Math.floor((now - this.origin) / length));
    // hand the notes of the next moment to the sound card
    for (let guard = 0; guard < 200; guard++) {
      const turn = Math.floor(this.next / notes.length), n = notes[this.next % notes.length];
      const at = this.origin + turn * length + n.t;
      if (at > now + 0.3) break;
      if (at > now - 0.25 && name === 'audio') this.piano.play(n.m, n.v, at, n.d + 0.12);
      this.next++;
    }
    this.lastPos = this.pos;
  }
}
