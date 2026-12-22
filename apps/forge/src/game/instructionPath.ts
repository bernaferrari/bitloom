import type { PipelineFrame } from "./pipelineSignals";

// Identity is a fetch event. Consecutive iterations can have the same PC
// and word, and a stalled fetch can occupy several adjacent cycles.
export function instructionPaths(frames: PipelineFrame[]) {
  type Visit = {
    cycle: number;
    stage: number;
    word: number;
    state: "advance" | "held" | "flushed";
  };
  const paths: Visit[][] = [];
  const cycles: Array<Array<Visit[] | undefined>> = [];
  let slots: Array<Visit[] | undefined> = [];
  for (const [cycle, frame] of frames.entries()) {
    if (frame.words[0] && !slots[0]) {
      slots[0] = [];
      paths.push(slots[0]);
    }
    cycles.push(slots);
    slots.forEach((path, stage) => {
      const word = frame.words[stage];
      if (path && word)
        path.push({
          cycle,
          stage,
          word,
          state: frame.blocked
            ? "held"
            : stage < frame.layout.ex &&
                frame.take &&
                (frame.clearBuffers || stage >= frame.layout.ex - 2)
              ? "flushed"
              : stage < frame.layout.ex && frame.hold
                ? "held"
                : "advance",
        });
    });
    if (frame.blocked) {
      slots = slots.slice();
      continue;
    }
    const prev = slots;
    slots = frame.words.map((_, i) => {
      if (i > frame.layout.ex) return prev[i - 1];
      if (frame.take && (frame.clearBuffers || i >= frame.layout.ex - 1)) return undefined;
      if (frame.hold) return i === frame.layout.ex ? undefined : prev[i];
      return prev[i - 1];
    });
  }
  return { cycles, paths };
}
