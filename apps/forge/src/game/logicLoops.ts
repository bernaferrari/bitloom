import { ops, stock, type Gates, type Op } from "./bitArt";

// One bit per sixteenth note. Bit 0 is the downbeat, and a positive
// offset moves B to the right through the loop, wrapping after step 16.
export interface Patch {
  a: number;
  b: number;
  op: Op;
  offset: number;
}
export interface Mix {
  bpm: number;
  tracks: Patch[];
}
export interface Soundcheck {
  start: Mix;
  goal: number[];
  edit: number[];
  shift: boolean;
}
export const steps = Array.from({ length: 16 }, (_, i) => i);
export const on = (mask: number, i: number) => (mask >>> i) & 1;
export function rotate(mask: number, offset: number) {
  return ((mask << offset) | (mask >>> (16 - offset))) & 65535;
}
export function playPatch(p: Patch, gates: Gates = stock) {
  const b = rotate(p.b, p.offset);
  return steps.reduce((m, i) => m | (gates[p.op][on(p.a, i) * 2 + on(b, i)]! << i), 0);
}
const patch = (a: number, b: number, op: Op = "or", offset = 0): Patch => ({ a, b, op, offset });
const kick = patch(0x1111, 0x0101, "and");
const snare = patch(0x1111, 0x0101, "anotb");
const hats = patch(0x1111, 0x4444);
export function freshMix(): Mix {
  return { bpm: 108, tracks: [{ ...kick }, { ...snare }, { ...hats }] };
}

function check(bpm: number, edit: number[], tracks: Patch[], shift = false): Soundcheck {
  const goal = tracks.map((p) => playPatch(p));
  const start = {
    bpm,
    tracks: tracks.map((p, i) => {
      if (!edit.includes(i)) return p;
      const guess = { ...p, offset: 0 };
      for (const op of ops) {
        guess.op = op;
        if (playPatch(guess) !== goal[i] && playPatch(guess) !== 0) break;
      }
      return guess;
    }),
  };
  return { start, goal, edit, shift };
}
export const checks = [
  check(92, [0], [kick, snare, hats]),
  check(96, [2], [kick, snare, patch(0x1515, 0x5454)]),
  check(104, [1], [kick, patch(0x1111, 0x0181, "xor"), hats]),
  check(112, [2], [kick, snare, patch(0x7777, 0x3113, "anotb")]),
  check(98, [1], [kick, patch(0x1115, 0x0181, "and", 4), hats], true),
  check(110, [0], [patch(0x0111, 0x0404, "or", 5), snare, hats], true),
  check(116, [2], [kick, snare, patch(0x5555, 0x1249, "xor", 2)], true),
  check(122, [1], [kick, patch(0x9292, 0x1109, "anotb", 3), patch(0x5555, 0x8880)], true),
  check(106, [0, 1], [patch(0x4141, 0x0009, "or", 7), patch(0x3333, 0x0707, "and", 2), hats], true),
  check(
    120,
    [0, 2],
    [patch(0x5555, 0x2489, "and", 4), snare, patch(0xaaaa, 0x2409, "xor", 3)],
    true,
  ),
  check(
    132,
    [1, 2],
    [kick, patch(0x1111, 0x1010, "xor", 6), patch(0xbbbb, 0x1405, "anotb", 9)],
    true,
  ),
  check(
    124,
    [0, 1, 2],
    [
      patch(0x4141, 0x4088, "or", 6),
      patch(0x5555, 0x2112, "and", 3),
      patch(0x3333, 0x2492, "xor", 7),
    ],
    true,
  ),
];

// Give one nudge toward the closest equivalent patch. A single turn of
// the phase dial counts as one step, in either direction around the loop.
export function nudge(p: Patch, goal: number, shift: boolean) {
  let best = p,
    cost = Infinity;
  for (const op of ops)
    for (const offset of shift ? steps : [0]) {
      const next = { ...p, op, offset };
      const d = Math.abs(offset - p.offset);
      const score = Number(op !== p.op) + Math.min(d, 16 - d);
      if (score < cost && playPatch(next) === goal) {
        cost = score;
        best = next;
      }
    }
  if (best.op !== p.op) return { op: best.op };
  if (best.offset !== p.offset)
    return { offset: (p.offset + ((best.offset - p.offset + 16) % 16 <= 8 ? 1 : 15)) % 16 };
  return undefined;
}

// Fixed-length, URL-safe and versioned. Only the tempo and three patches
// are portable. Loading a friend's mix never awards campaign progress.
export function packMix(mix: Mix) {
  return (
    "LG1-" +
    mix.bpm.toString(16).padStart(2, "0") +
    mix.tracks
      .map(
        (p) =>
          [p.a, p.b].map((n) => n.toString(16).padStart(4, "0")).join("") +
          ops.indexOf(p.op) +
          p.offset.toString(16),
      )
      .join("")
  );
}
export function unpackMix(code: string): Mix | undefined {
  if (!/^LG1-[0-9a-f]{32}$/i.test(code.trim())) return;
  const body = code.trim().slice(4);
  const bpm = parseInt(body.slice(0, 2), 16);
  if (bpm < 60 || bpm > 180) return;
  const tracks: Patch[] = [];
  for (let i = 2; i < 32; i += 10) {
    const op = ops[Number(body[i + 8])];
    if (!op) return;
    tracks.push(
      patch(
        parseInt(body.slice(i, i + 4), 16),
        parseInt(body.slice(i + 4, i + 8), 16),
        op,
        parseInt(body[i + 9]!, 16),
      ),
    );
  }
  return { bpm, tracks };
}
export const loopKey = "logigood:loops:v1";
export function readLoops() {
  let data: { mix?: string; level?: number; drafts?: string[]; wins?: number[] } = {};
  try {
    data = JSON.parse(localStorage.getItem(loopKey) ?? "{}") ?? {};
  } catch {
    /* use the starter kit */
  }
  const unpack = (s: unknown) => (typeof s === "string" ? unpackMix(s) : undefined);
  const level =
    Number.isInteger(data.level) &&
    data.level !== undefined &&
    (data.level === -1 || checks[data.level])
      ? data.level
      : 0;
  const drafts = checks.map((c, i) => {
    const mix = unpack(data.drafts?.[i]);
    if (!mix) return c.start;
    return {
      bpm: mix.bpm,
      tracks: c.start.tracks.map((p, j) =>
        c.edit.includes(j)
          ? { ...p, op: mix.tracks[j]!.op, offset: c.shift ? mix.tracks[j]!.offset : 0 }
          : p,
      ),
    };
  });
  const wins = checks.flatMap((_, i) =>
    Array.isArray(data.wins) && data.wins.includes(i) ? [i] : [],
  );
  return { level, drafts, wins, mix: unpack(data.mix) ?? freshMix() };
}
export function saveLoops(save: ReturnType<typeof readLoops>) {
  try {
    localStorage.setItem(
      loopKey,
      JSON.stringify({ ...save, mix: packMix(save.mix), drafts: save.drafts.map(packMix) }),
    );
  } catch {
    /* playable for the session */
  }
}
