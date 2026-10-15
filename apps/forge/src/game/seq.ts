import type { SeqStep } from "./levels";

/**
 * Sequential spec builders shared by the campaign files. Specs come from a small model of the
 * machine, so the expected outputs can't drift from the story.
 *
 * Every clocked step changes inputs only while the clock is low, and the rising edge is a step
 * of its own: a correct circuit never sees data and clock change in the same instant.
 */

export type Ins = Record<string, number>;

/** Moore machine: outputs depend on the state only. Checked after every edge and while inputs change. */
export function moore<S>(init: S, ticks: Ins[], next: (s: S, i: Ins) => S, out: (s: S) => Ins, clk = "CLK", from = 0): SeqStep[] {
  const steps: SeqStep[] = [];
  const cur: Ins = {};
  let s = init;
  ticks.forEach((set, i) => {
    Object.assign(cur, set);
    steps.push({ set: { [clk]: 0, ...set }, ...(i > from ? { expect: out(s) } : {}) });
    s = next(s, { ...cur });
    steps.push({ set: { [clk]: 1 }, ...(i >= from ? { expect: out(s) } : {}) });
  });
  return steps;
}

/** Mealy machine: outputs depend on the state and the inputs right now, checked before each edge (and after it, if `high`). */
export function mealy<S>(init: S, ticks: Ins[], next: (s: S, i: Ins) => S, out: (s: S, i: Ins) => Ins, high = false, clk = "CLK"): SeqStep[] {
  const steps: SeqStep[] = [];
  const cur: Ins = {};
  let s = init;
  for (const set of ticks) {
    Object.assign(cur, set);
    steps.push({ set: { [clk]: 0, ...set }, expect: out(s, { ...cur }) });
    s = next(s, { ...cur });
    steps.push({ set: { [clk]: 1 }, ...(high ? { expect: out(s, { ...cur }) } : {}) });
  }
  return steps;
}

