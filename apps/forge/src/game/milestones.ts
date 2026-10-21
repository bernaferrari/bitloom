import type { Circuit, Project } from "../model/types";
import type { Engine } from "../sim/engine";

/**
 * Milestones are checked on the LIVE workshop circuit, Factorio-style: the game watches
 * what your machine actually does, not how you built it. Some need observation over time
 * (a blinking light, a counter visiting every digit), so checks keep a small memory.
 */

export interface Watch {
  seen: Map<string, Set<number>>;
}

export const newWatch = (): Watch => ({ seen: new Map() });

const remember = (w: Watch, key: string, v: number) => {
  let s = w.seen.get(key);
  if (!s) w.seen.set(key, (s = new Set()));
  s.add(v);
  return s;
};

interface Ctx {
  engine: Engine;
  circuit: Circuit;
  project: Project;
  watch: Watch;
}

const inputValue = (c: Ctx, partId: string, pin: string, bits = 1) => {
  const { v, u } = c.engine.value(c.engine.netAt(partId, pin, "in"), bits);
  return u ? null : v;
};

export interface Progress {
  done: boolean;
  /** Short live progress text, e.g. "9/16 digits". */
  detail?: string;
}

export const CHECKS: Record<string, (c: Ctx) => Progress> = {
  light: (c) => ({ done: c.circuit.parts.some((p) => p.kind === "led" && inputValue(c, p.id, "i") === 1) }),
  digit: (c) => {
    const want = { a: 1, b: 1, c: 1, d: 0, e: 0, f: 0, g: 0 } as Record<string, number>;
    const ok = c.circuit.parts.some((p) => p.kind === "seg7" && Object.entries(want).every(([pin, v]) => (inputValue(c, p.id, pin) ?? 0) === v));
    return { done: ok };
  },
  sum: (c) => {
    const hasAdder = c.circuit.parts.some((p) => p.kind === "add" || (p.kind === "chip" && /add/i.test(c.project.circuits[String(p.props.circuit)]?.name ?? "")));
    const shows12 = c.circuit.parts.some((p) => p.kind === "probe" && inputValue(c, p.id, "i", Number(p.props.bits ?? 4)) === 12);
    return { done: hasAdder && shows12, detail: hasAdder ? undefined : "needs an adder" };
  },
  blink: (c) => {
    if (!c.circuit.parts.some((p) => p.kind === "clock")) return { done: false, detail: "needs a clock" };
    let best = 0;
    for (const p of c.circuit.parts.filter((x) => x.kind === "led")) {
      const v = inputValue(c, p.id, "i");
      if (v !== null) best = Math.max(best, remember(c.watch, `blink:${p.id}`, v).size);
    }
    return { done: best >= 2 };
  },
  count: (c) => {
    let best = 0;
    for (const p of c.circuit.parts.filter((x) => x.kind === "hex")) {
      const v = inputValue(c, p.id, "i", 4);
      if (v !== null) best = Math.max(best, remember(c.watch, `count:${p.id}`, v).size);
    }
    return { done: best >= 16, detail: `${best}/16` };
  },
  ram: (c) => {
    let best = 0;
    for (const n of c.engine.nodes) {
      if (n.part.kind !== "ram" || !n.state.mem) continue;
      best = Math.max(best, new Set([...n.state.mem].filter((x) => x !== 0)).size);
    }
    return { done: best >= 3, detail: `${Math.min(best, 3)}/3` };
  },
  pixels: (c) => {
    let best = 0;
    for (const n of c.engine.nodes) if (n.part.kind === "screen" && n.state.fb) best = Math.max(best, [...(n.state.fb as Uint8Array)].filter((x) => x).length);
    return { done: best >= 16, detail: `${Math.min(best, 16)}/16` };
  },
  gpu: (c) => {
    let painted = 0;
    let colors = 0;
    for (const n of c.engine.nodes) {
      if (n.part.kind !== "screen" || !n.state.fb) continue;
      const fb = n.state.fb as Uint8Array;
      if (fb.length < 256) continue;
      const written = n.state.fbWritten;
      const count = written?.reduce((sum, value) => sum + (value ? 1 : 0), 0) ?? 0;
      const colorCount = new Set([...fb].filter((_, index) => written?.[index])).size;
      if (count > painted || (count === painted && colorCount > colors)) {
        painted = count;
        colors = colorCount;
      }
      if (count === fb.length && colorCount >= 3) return { done: true, detail: `${count}/${fb.length} px · ${colorCount} colours` };
    }
    return { done: false, detail: `${painted} written px · ${colors} colours` };
  },
};

export function checkMilestone(id: string, ctx: Ctx): Progress {
  const f = CHECKS[id];
  return f ? f(ctx) : { done: false };
}
