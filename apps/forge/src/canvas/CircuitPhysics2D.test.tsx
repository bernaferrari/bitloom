// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { EXAMPLES } from "../game/examples";
import { editor, loadProject, stepClock } from "../state/editor";
import { buildScene } from "./scene";
import { CircuitPhysics2D } from "./CircuitPhysics2D";

it("only pulses the clock and counter on a new edge in Timing view", () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div"),
    root = createRoot(host);
  const project = EXAMPLES.find((e) => e.id === "scanner")!.build();
  loadProject(project, { fit: false });
  editor.set({ running: false, timingView: false });
  const circuit = project.circuits[project.main]!;
  const parts = buildScene(circuit, project).parts;
  const pulses = () => host.querySelectorAll(".cs-clock-pulse");
  try {
    act(() =>
      root.render(
        <svg>
          <CircuitPhysics2D project={project} circuit={circuit} parts={parts} />
        </svg>,
      ),
    );
    act(stepClock);
    expect(pulses()).toHaveLength(0);
    act(() => editor.set({ timingView: true }));
    expect(pulses()).toHaveLength(0);
    act(stepClock);
    expect(pulses()).toHaveLength(2);
    act(() => editor.set({ timingView: false }));
    expect(pulses()).toHaveLength(0);
    act(() => editor.set({ timingView: true }));
    expect(pulses()).toHaveLength(0);
  } finally {
    act(() => root.unmount());
    editor.set({ screen: "home", timingView: false });
    vi.unstubAllGlobals();
  }
});
