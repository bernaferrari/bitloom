import type { Engine } from "../sim/engine";
import { createStore } from "../state/store";

export interface TimelineSample {
  v: number[];
  u: number[];
}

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
  const live: TimelineSample = { v: [], u: [] };
  for (const trace of engine.traces) {
    const value = engine.value(trace.net, trace.width);
    live.v.push(value.v);
    live.u.push(value.u);
  }
  return { samples: engine.traces.length ? [live] : [], first: engine.recorded };
}

const same = (a: TimelineSample, b: TimelineSample, row: number) => a.v[row] === b.v[row] && a.u[row] === b.u[row];

/** Indices (into samples) where a row changes value: the edge sits at the start of sample i. */
export function rowEdges(samples: readonly TimelineSample[], row: number): number[] {
  const edges: number[] = [];
  for (let i = 1; i < samples.length; i++) if (!same(samples[i - 1]!, samples[i]!, row)) edges.push(i);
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
