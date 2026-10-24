import { editor } from "../state/editor";

/*
 * Forge's sound set: one small, soft instrument family, so a hundred clicks in a row never grate.
 *
 * - Mechanical actions (toggle, press, place, connect) are short "clicks": a 2–4 ms filtered noise
 *   transient for the contact plus a quiet sine body for its pitch. Like real switches, on is a
 *   touch higher than off.
 * - Outcomes (row passes, puzzle solved, unlock, lane delivers) are soft sine/triangle bells on one
 *   pentatonic scale, so any two of them in a row still sound like they belong together.
 * - Everything goes through one master bus: a gentle compressor and one volume, remembered across
 *   visits together with the on/off switch in the More menu.
 * - Repeats are humane: the same sound inside 30 ms is dropped, quick repeats get quieter, and every
 *   hit is detuned by a few cents so a row of identical clicks never sounds like a machine gun.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
/** Where every voice plugs in: the compressor in front of the master volume. */
let bus: AudioNode | null = null;
let noise: AudioBuffer | null = null;

export type Sfx = "pick" | "drop" | "connect" | "on" | "off" | "click" | "success" | "fail" | "unlock" | "tick" | "pass" | "lane" | "remove";

/** A tone: frequency (Hz), length (s), wave, peak gain, start offset (s), optional glide target (Hz). */
type Tone = { f: number; d: number; w: OscillatorType; g: number; at?: number; to?: number };
/** A contact transient: band-passed noise at `f` for `d` seconds. */
type Contact = { f: number; d: number; g: number; at?: number };
interface Voice {
  tones: Tone[];
  contact?: Contact;
}

// C major pentatonic, so every outcome chime is consonant with every other.
const C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, A5 = 880, C6 = 1046.5, E6 = 1318.5;

export const VOICES: Record<Sfx, Voice> = {
  // Lifting a part off the shelf: a light, high tick.
  pick: { tones: [{ f: 1480, d: 0.03, w: "sine", g: 0.025 }], contact: { f: 4200, d: 0.003, g: 0.05 } },
  // A part seating on the board: a low soft tock with a tiny drop in pitch.
  drop: { tones: [{ f: 300, to: 210, d: 0.06, w: "sine", g: 0.07 }], contact: { f: 2400, d: 0.004, g: 0.06 } },
  // A wire end snapping into a pin: a crisp contact and a short metallic body.
  connect: { tones: [{ f: 1760, d: 0.045, w: "triangle", g: 0.03 }, { f: 2637, d: 0.03, w: "sine", g: 0.012, at: 0.012 }], contact: { f: 5200, d: 0.003, g: 0.08 } },
  // A toggle reaching its detents: on a little brighter than off.
  on: { tones: [{ f: 1320, d: 0.035, w: "sine", g: 0.035 }], contact: { f: 3800, d: 0.003, g: 0.09 } },
  off: { tones: [{ f: 990, d: 0.035, w: "sine", g: 0.03 }], contact: { f: 2800, d: 0.003, g: 0.08 } },
  click: { tones: [{ f: 1180, d: 0.03, w: "sine", g: 0.028 }], contact: { f: 3400, d: 0.003, g: 0.07 } },
  // Removing a part: the drop, reversed (a soft rising lift).
  remove: { tones: [{ f: 220, to: 330, d: 0.06, w: "sine", g: 0.045 }], contact: { f: 1800, d: 0.004, g: 0.04 } },
  tick: { tones: [{ f: 2093, d: 0.018, w: "sine", g: 0.012 }] },
  // One truth-table row passing.
  pass: { tones: [{ f: A5, d: 0.12, w: "sine", g: 0.035 }] },
  // All rows green: one warm beat (a soft major third resolving up), never a fanfare.
  success: {
    tones: [
      { f: C5, d: 0.32, w: "triangle", g: 0.045 },
      { f: E5, d: 0.32, w: "triangle", g: 0.035 },
      { f: G5, d: 0.42, w: "sine", g: 0.045, at: 0.09 },
      { f: C6, d: 0.5, w: "sine", g: 0.03, at: 0.09 },
    ],
  },
  // A miss: a low, short, rounded "dum" (no buzz: being wrong should not feel like a punishment).
  fail: { tones: [{ f: 220, to: 185, d: 0.16, w: "sine", g: 0.06 }, { f: 330, to: 277, d: 0.12, w: "sine", g: 0.02 }] },
  unlock: { tones: [{ f: G5, d: 0.16, w: "sine", g: 0.04 }, { f: D5 * 2, d: 0.34, w: "sine", g: 0.04, at: 0.08 }] },
  // A Workshop lane delivering its first item: a two-note rising chime.
  lane: { tones: [{ f: E5, d: 0.18, w: "sine", g: 0.04 }, { f: A5, d: 0.36, w: "sine", g: 0.04, at: 0.07 }, { f: E6, d: 0.3, w: "sine", g: 0.01, at: 0.07 }] },
};

const VOLUME_KEY = "forge:volume";
const SOUND_KEY = "forge:sound";
const MIN_GAP_MS = 30;

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

let volume = (() => {
  const saved = Number(storage()?.getItem(VOLUME_KEY));
  return Number.isFinite(saved) && saved > 0 && saved <= 1 ? saved : 0.8;
})();

// Remember the More menu's Sound switch across visits.
if (storage()?.getItem(SOUND_KEY) === "0" && editor.get().sound) editor.set({ sound: false });
let lastSound = editor.get().sound;
editor.subscribe(() => {
  const on = editor.get().sound;
  if (on === lastSound) return;
  lastSound = on;
  storage()?.setItem(SOUND_KEY, on ? "1" : "0");
  if (!on) ambient(false);
});

/** Master volume, 0..1 (remembered). */
export function getVolume() {
  return volume;
}
export function setVolume(v: number) {
  volume = Math.min(1, Math.max(0, v));
  storage()?.setItem(VOLUME_KEY, String(volume));
  if (master && ctx) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.02);
}

function audio(): { c: AudioContext; out: AudioNode } | null {
  if (typeof AudioContext === "undefined") return null;
  if (!ctx) {
    ctx = new AudioContext();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.002;
    comp.release.value = 0.12;
    master = ctx.createGain();
    master.gain.value = volume;
    comp.connect(master).connect(ctx.destination);
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.02), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    bus = comp;
  }
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});
  return bus ? { c: ctx, out: bus } : null;
}

const recent = new Map<Sfx, { at: number; run: number }>();

/** How loud a repeat is: the 1st hit is full, quick repeats settle to ~55 %, a pause restores it. */
export function repeatGain(name: Sfx, now: number, memory = recent): number | null {
  const last = memory.get(name);
  if (last && now - last.at < MIN_GAP_MS) return null;
  const run = last && now - last.at < 450 ? last.run + 1 : 0;
  memory.set(name, { at: now, run });
  return Math.max(0.55, 1 - run * 0.12);
}

let lastLane = -Infinity;

export function sfx(name: Sfx) {
  if (!editor.get().sound) return;
  const now = performance.now();
  const k = repeatGain(name, now);
  if (k === null) return;
  if (name === "lane") lastLane = now;
  try {
    const a = audio();
    if (!a) return;
    play(a.c, a.out, VOICES[name], k);
  } catch {
    /* audio unavailable */
  }
}

function play(c: AudioContext, out: AudioNode, voice: Voice, k: number) {
  const t0 = c.currentTime + 0.005;
  // A few cents of random detune per hit keeps identical repeats from sounding mechanical.
  const detune = (Math.random() - 0.5) * 24;
  if (voice.contact && noise) {
    const { f, d, g, at = 0 } = voice.contact;
    const src = c.createBufferSource();
    src.buffer = noise;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = f;
    bp.Q.value = 1.4;
    const env = c.createGain();
    const t = t0 + at;
    env.gain.setValueAtTime(g * k, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(bp).connect(env).connect(out);
    src.start(t);
    src.stop(t + d + 0.01);
  }
  for (const { f, d, w, g, at = 0, to } of voice.tones) {
    const o = c.createOscillator();
    const env = c.createGain();
    const t = t0 + at;
    o.type = w;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    o.detune.value = detune;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(g * k, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(env).connect(out);
    o.start(t);
    o.stop(t + d + 0.02);
  }
}

/* ---------- Relaxing factory soundscape ---------- */

const PENTA = [392, 440, C5, D5, E5, G5, A5, C6];
let lastPluck = 0;
let step = 0;

/** A soft plucked note for a delivery; consecutive deliveries walk a pentatonic scale, so it always sounds calm. */
export function pluck(lane = 0) {
  if (!editor.get().sound) return;
  const now = performance.now();
  // A lane's first-delivery chime already sounds this tick.
  if (now - lastPluck < 140 || now - lastLane < 240) return;
  lastPluck = now;
  try {
    const a = audio();
    if (!a) return;
    const t = a.c.currentTime;
    step = (step + 1 + (lane % 3)) % PENTA.length;
    const o = a.c.createOscillator();
    const g = a.c.createGain();
    o.type = "sine";
    o.frequency.value = PENTA[step]!;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.028, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(a.out);
    o.start(t);
    o.stop(t + 1);
  } catch {
    /* audio unavailable */
  }
}

let pad: { stop: () => void } | null = null;

/** A quiet, slowly breathing drone while the factory runs. */
export function ambient(on: boolean) {
  if (!on || !editor.get().sound) {
    pad?.stop();
    pad = null;
    return;
  }
  if (pad) return;
  try {
    const a = audio();
    if (!a) return;
    const c = a.c;
    const level = c.createGain();
    level.gain.value = 0;
    level.gain.linearRampToValueAtTime(0.022, c.currentTime + 3);
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 700;
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 300;
    lfo.connect(lfoGain).connect(filter.frequency);
    const oscs = [130.81, 196, 261.63, 329.63].map((f, i) => {
      const o = c.createOscillator();
      o.type = i % 2 ? "triangle" : "sine";
      o.frequency.value = f;
      o.detune.value = (i - 1.5) * 6;
      o.connect(filter);
      o.start();
      return o;
    });
    filter.connect(level).connect(a.out);
    lfo.start();
    pad = {
      stop: () => {
        const t = c.currentTime;
        level.gain.cancelScheduledValues(t);
        level.gain.setValueAtTime(level.gain.value, t);
        level.gain.linearRampToValueAtTime(0, t + 1.5);
        setTimeout(() => {
          oscs.forEach((o) => o.stop());
          lfo.stop();
        }, 1700);
      },
    };
  } catch {
    /* audio unavailable */
  }
}
