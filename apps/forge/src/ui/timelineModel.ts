import { mask } from "../model/library";
import { sampleTraces, type Engine, type Sample } from "../sim/engine";
import { createStore } from "../state/store";

export type TimelineSample = Sample;

/** Cursors are sample numbers (Engine.recorded), so they stay on their moment while new samples stream in. */
export const timelineStore = createStore<{ a: number | null; b: number | null; hover: number | null; snap: boolean }>({
  a: null,
  b: null,
  hover: null,
  snap: true,
});

/**
 * The samples to draw and the sample number of the first one. Right after a compile nothing has been
 * recorded yet, so the timeline shows the live values as its one sample instead of an empty sheet.
 */
export function timelineSamples(engine: Pick<Engine, "history" | "recorded" | "traces" | "value">): { samples: TimelineSample[]; first: number } {
  if (engine.history.length) return { samples: engine.history, first: engine.recorded - engine.history.length };
  return { samples: engine.traces.length ? [sampleTraces(engine)] : [], first: engine.recorded };
}

export function sameReading(a: TimelineSample, b: TimelineSample, row: number) {
  return a.v[row] === b.v[row] && a.u[row] === b.u[row] &&
    a.high?.[row] === b.high?.[row] && a.highU?.[row] === b.highU?.[row];
}

/** The plot uses compact X and ? labels for entirely and partly unknown words. */
export function busLabel(sample: TimelineSample, row: number, width: number) {
  const u = sample.u[row]!;
  const highU = sample.highU?.[row] ?? 0;
  if (u || highU) return u === mask(width) && highU === mask(Math.max(0, width - 32)) ? "X" : "?";
  const low = sample.v[row]!;
  const word = width > 32 ? (BigInt(sample.high?.[row] ?? 0) << 32n) | BigInt(low) : low;
  return "0x" + word.toString(16).toUpperCase().padStart(Math.ceil(width / 4), "0");
}

/** Indices (into samples) where a row changes value: the edge sits at the start of sample i. */
export function rowEdges(samples: readonly TimelineSample[], row: number): number[] {
  const edges: number[] = [];
  for (let i = 1; i < samples.length; i++) if (!sameReading(samples[i - 1]!, samples[i]!, row)) edges.push(i);
  return edges;
}

/** Snap a sample index to the nearest edge of one row, within `reach` samples; otherwise keep it. */
export function snapToEdge(samples: readonly TimelineSample[], row: number, index: number, reach = 3): number {
  let best = index;
  let distance = reach + 1;
  for (const edge of rowEdges(samples, row)) {
    const d = Math.abs(edge - index);
    if (d < distance) {
      distance = d;
      best = edge;
    }
  }
  return best;
}
