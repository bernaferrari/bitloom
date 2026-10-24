/**
 * Timing helpers for performance tests that must not flake on a loaded CI machine.
 *
 * - `medianMs` runs a function several times and keeps the median, so one descheduled run does not count;
 * - `machineFactor` times a fixed reference workload (Map, array and number work similar to the router)
 *   and says how much slower this machine is right now than a quiet laptop. Budgets are multiplied by it.
 */

/** Median wall time of `runs` calls (after `warmup` untimed calls). */
export function medianMs(fn: () => void, runs = 5, warmup = 1): number {
  for (let i = 0; i < warmup; i++) fn();
  const times: number[] = [];
  for (let i = 0; i < runs; i++) {
    const t0 = performance.now();
    fn();
    times.push(performance.now() - t0);
  }
  times.sort((a, b) => a - b);
  return times[times.length >> 1]!;
}

/** About 6 ms on a quiet Apple M-class laptop. */
const REFERENCE_MS = 6;

function referenceWork() {
  const m = new Map<number, number>();
  let acc = 0;
  for (let i = 0; i < 40_000; i++) m.set((i * 7919) % 50_021, i);
  const a: number[] = [];
  for (const [k, v] of m) a.push(k ^ v);
  a.sort((x, y) => x - y);
  for (let i = 0; i < a.length; i++) acc += Math.sqrt(a[i]! + i);
  return acc;
}

let sink = 0;
/** How much slower than the reference machine this one is right now (never below 1). */
export function machineFactor(): number {
  const ms = medianMs(() => {
    sink += referenceWork();
  }, 7, 2);
  return Math.max(1, ms / REFERENCE_MS);
}

/** A budget scaled to the machine, with a floor so a fast machine does not get a stricter test. */
export function budget(ms: number, factor = machineFactor()): number {
  return ms * factor;
}

/** Keep the optimiser from removing the reference work. */
export const _sink = () => sink;
