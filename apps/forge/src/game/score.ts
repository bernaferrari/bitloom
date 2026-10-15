import type { Level, Score } from "./levels";

/**
 * Scoring. Most levels count gates (area). Levels about speed score the critical path instead:
 * the longest chain of gates a signal must pass between two clocked parts (or a pin), in gate
 * delays, as `engine.stats().critical` counts it (a gate is 1, a block like an adder or a
 * chooser is 2, wiring is free). For a pipelined circuit that is the clock period.
 * "area×delay" multiplies the two: the figure of merit 6.004 uses to compare designs.
 */

export interface Measure {
  gates: number;
  critical: number;
}

export const scoreKind = (level: Level): Score => level.score ?? "gates";

/** The level's score for a circuit: lower is better. */
export function scoreOf(level: Level, m: Measure): number {
  const kind = scoreKind(level);
  if (kind === "delay") return m.critical;
  if (kind === "area×delay") return Math.max(1, m.gates) * Math.max(1, m.critical);
  return m.gates;
}

/** 3 stars at or under par, 2 within about half again, 1 for any working circuit. */
export function starsFor(level: Level, m: Measure): number {
  const s = scoreOf(level, m);
  if (s <= level.par) return 3;
  if (s <= Math.ceil(level.par * 1.5) + 1) return 2;
  return 1;
}

/** Short name of the score unit, for the goal card. */
export function scoreName(level: Level): string {
  const kind = scoreKind(level);
  return kind === "delay" ? "Delay" : kind === "area×delay" ? "Gates × delay" : "Gates";
}

/** One sentence on what is being measured, shown under the goal on speed levels. */
export function scoreBlurb(level: Level): string | null {
  const kind = scoreKind(level);
  if (kind === "delay")
    return level.steps
      ? "Scored on speed: the clock period, the longest chain of gates between two registers (a gate is 1, an adder 2)."
      : "Scored on speed: the longest chain of gates a signal must pass through (a gate is 1, a block like an adder is 2).";
  if (kind === "area×delay") return "Scored on gates × delay: small and fast both count, like a real chip.";
  return null;
}
