// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { circuitDemo, copyDemoMachine, dismissDemo, finishDemoRecording, playDemo, receiveDemo, startDemoRecording } from "./circuitDemo";
import { commit, editor, emptyProject, engine, loadProject } from "./editor";
import { listProjects } from "./storage";

function fixture() {
  const project = emptyProject("A shared machine");
  project.circuits[project.main]!.parts = [
    { id: "data", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "clock", kind: "clock", x: 0, y: 6, rot: 0, props: {} },
    { id: "memory", kind: "dff", x: 10, y: 0, rot: 0, props: {} },
    { id: "light", kind: "led", x: 20, y: 0, rot: 0, props: {} },
  ];
  project.circuits[project.main]!.wires = [
    { id: "d", from: { part: "data", pin: "o" }, to: { part: "memory", pin: "d" } },
    { id: "c", from: { part: "clock", pin: "o" }, to: { part: "memory", pin: "clk" } },
    { id: "q", from: { part: "memory", pin: "q" }, to: { part: "light", pin: "i" } },
  ];
  loadProject(project, { fit: false });
  return project;
}
beforeEach(() => {
  vi.useFakeTimers(); dismissDemo(); localStorage.clear();
  Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
  fixture();
});
afterEach(() => { dismissDemo(); vi.clearAllTimers(); vi.useRealTimers(); });

describe("recording and sharing a working machine", () => {
  it("records actual changes and clock edges, then replays the same state without changing the project", () => {
    const original = editor.get().project;
    expect(startDemoRecording()).toBe(true);
    engine.setInput("data", 1); engine.tick(); engine.tick(); engine.setInput("data", 0); engine.tick();
    finishDemoRecording();
    expect(circuitDemo.get().demo!.steps).toEqual([{ type: "input", key: "data", value: 1 }, { type: "ticks", count: 2 }, { type: "input", key: "data", value: 0 }, { type: "ticks", count: 1 }]);
    const result = engine.value(engine.netAt("light", "i", "in"), 1);
    expect(playDemo()).toBe(true); vi.advanceTimersByTime(2000);
    expect(circuitDemo.get().phase).toBe("finished");
    expect(engine.value(engine.netAt("light", "i", "in"), 1)).toEqual(result);
    expect(engine.ticks).toBe(3);
    expect(editor.get().project).toBe(original);
    expect(editor.get().past).toHaveLength(0);
  });
  it("stops at the recording bounds and aborts an edited circuit instead of sharing stale behavior", () => {
    startDemoRecording();
    for (let index = 0; index < 520; index++) engine.tick();
    expect(circuitDemo.get().phase).toBe("ready");
    expect(circuitDemo.get().demo!.steps).toEqual([{ type: "ticks", count: 512 }]);
    startDemoRecording();
    commit((circuit) => ({ ...circuit, wires: circuit.wires.slice(1) }));
    expect(circuitDemo.get().phase).toBe("error");
    expect(editor.get().running).toBe(false);
  });
  it("expires after thirty seconds and pauses playback when the user changes inputs", () => {
    startDemoRecording(); engine.tick(); vi.advanceTimersByTime(30_000);
    expect(circuitDemo.get().phase).toBe("ready");
    playDemo(); engine.setInput("data", 1);
    expect(circuitDemo.get().phase).toBe("error");
    expect(playDemo()).toBe(true);
    vi.advanceTimersByTime(2000);
    expect(circuitDemo.get().phase).toBe("finished");
    editor.set({ screen: "home" });
    expect(circuitDemo.get().phase).toBe("idle");
  });
  it("opens shared demos paused and creates an independently saved copy", () => {
    startDemoRecording(); engine.tick(); finishDemoRecording();
    const project = editor.get().project, demo = circuitDemo.get().demo!;
    dismissDemo();
    expect(receiveDemo(project, demo)).toBe(true);
    expect(circuitDemo.get().phase).toBe("received");
    expect(editor.get().running).toBe(false);
    expect(copyDemoMachine()).toBe(true);
    expect(editor.get().project.id).not.toBe(project.id);
    expect(editor.get().project.circuits).toBe(project.circuits);
    expect(listProjects().map((entry) => entry.id)).toEqual(expect.arrayContaining([project.id, editor.get().project.id]));
    expect(circuitDemo.get().phase).toBe("idle");
  });
});
