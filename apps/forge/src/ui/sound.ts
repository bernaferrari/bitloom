import { editor } from "../state/editor";

let ctx: AudioContext | null = null;

type Sfx = "pick" | "drop" | "connect" | "on" | "off" | "click" | "success" | "fail" | "unlock" | "tick" | "pass";

const NOTES: Record<Sfx, [number, number, OscillatorType, number][]> = {
  pick: [[660, 0.04, "sine", 0.05]],
  drop: [[420, 0.05, "sine", 0.05]],
  connect: [
    [880, 0.05, "triangle", 0.06],
    [1320, 0.07, "triangle", 0.05],
  ],
  on: [[990, 0.05, "square", 0.025]],
  off: [[520, 0.05, "square", 0.02]],
  click: [[740, 0.03, "triangle", 0.04]],
  tick: [[1200, 0.02, "sine", 0.015]],
  pass: [[1046, 0.06, "triangle", 0.04]],
  success: [
    [523, 0.09, "triangle", 0.07],
    [659, 0.09, "triangle", 0.07],
    [784, 0.09, "triangle", 0.07],
    [1046, 0.22, "triangle", 0.08],
  ],
  fail: [
    [330, 0.12, "sawtooth", 0.03],
    [247, 0.18, "sawtooth", 0.03],
  ],
  unlock: [
    [784, 0.08, "sine", 0.06],
    [1175, 0.08, "sine", 0.06],
    [1568, 0.25, "sine", 0.06],
  ],
};

export function sfx(name: Sfx) {
  if (!editor.get().sound) return;
  try {
    ctx ??= new AudioContext();
    let t = ctx.currentTime;
    for (const [freq, dur, type, vol] of NOTES[name]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
      t += dur * 0.8;
    }
  } catch {
    /* audio unavailable */
  }
}

/* ---------- Relaxing factory soundscape ---------- */

const PENTA = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
let lastPluck = 0;
let step = 0;

/** A soft plucked note for a delivery; consecutive deliveries walk a pentatonic scale, so it always sounds calm. */
export function pluck(lane = 0) {
  if (!editor.get().sound) return;
  const now = performance.now();
  if (now - lastPluck < 140) return;
  lastPluck = now;
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime;
    step = (step + 1 + (lane % 3)) % PENTA.length;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = PENTA[step]!;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.028, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(ctx.destination);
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
    ctx ??= new AudioContext();
    const c = ctx;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.022, c.currentTime + 3);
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
    filter.connect(master).connect(c.destination);
    lfo.start();
    pad = {
      stop: () => {
        const t = c.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(0, t + 1.5);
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
