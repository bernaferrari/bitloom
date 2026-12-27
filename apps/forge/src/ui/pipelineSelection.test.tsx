// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { buildPipelineCpu } from "../game/pipelineCpu";
import { changeDepth } from "../game/depth";
import type { Project } from "../model/types";
import { usePipelineTrace } from "./pipelineSelection";

it("keeps the selected instruction while moving a stage and gives a new pipeline its own view", () => {
  const p = buildPipelineCpu();
  const main = p.circuits[p.main]!;
  const moved = {
    ...p,
    circuits: {
      ...p.circuits,
      [p.main]: { ...main, parts: main.parts.map((part) => ({ ...part, y: part.y + 1 })) },
    },
  };
  const root = createRoot(document.createElement("div"));
  let trace: ReturnType<typeof usePipelineTrace>;
  function Probe({ project }: { project: Project }) {
    trace = usePipelineTrace(project);
    return null;
  }
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  try {
    act(() => root.render(<Probe project={p} />));
    act(() => trace.view.set({ selected: 2, timing: true }));
    const route = trace!.route;
    expect(route).toBeDefined();
    act(() => root.render(<Probe project={moved} />));
    expect(trace!.route).toBe(route);
    expect(trace!.timing).toBe(true);
    act(() => root.render(<Probe project={changeDepth(moved, 6)} />));
    expect(trace!.selected).toBeNull();
    act(() => root.render(<Probe project={p} />));
    expect(trace!.route).toBe(route);
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
