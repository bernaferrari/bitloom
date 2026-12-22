// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { buildGpuProject } from "../game/gpuExample";
import { observePicture } from "../game/pictureActivity";
import { editor, engine, loadProject, redo, undo } from "../state/editor";
import { pictureGate, setPictureGate } from "../state/pictureActivity";
import { useStore } from "../state/store";
import { ColourGatePicker } from "./ColourGatePicker";

let host: HTMLDivElement, root: Root;
function Picker() {
  const project = useStore(editor, (s) => s.project);
  return <ColourGatePicker project={project} size={16} />;
}
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  localStorage.clear();
  host = document.createElement("div");
  root = createRoot(host);
  loadProject(buildGpuProject(), { fit: false });
  editor.set({ running: false, sound: false });
});
afterEach(() => {
  act(() => root.unmount());
  editor.set({ screen: "home" });
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("keeps the camera and wires while redrawing the real display for each edit and undo", () => {
  const { project, camera } = editor.get(),
    ticks = engine.ticks;
  const compute = project.pictureActivity!.compute;
  act(() => root.render(<Picker />));
  expect(engine.ticks).toBe(ticks);
  const click = (label: string) =>
    act(() => host.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!.click());
  const check = (kind: string, operation: (x: number, y: number) => number) => {
    const state = editor.get();
    expect(pictureGate(state.project)?.kind).toBe(kind);
    expect(state.project.circuits[compute]!.wires).toEqual(project.circuits[compute]!.wires);
    expect(state.camera).toEqual(camera);
    expect(state.active).toBe(project.main);
    expect(state.running).toBe(false);
    const result = observePicture(state.project, engine);
    expect(result.written).toBe(256);
    expect(result.pixels).toEqual(
      Array.from({ length: 256 }, (_, i) => operation(i % 16, i >> 4) >>> 1),
    );
  };
  click("XOR");
  expect(editor.get().past).toHaveLength(0);
  click("AND");
  check("and", (x, y) => x & y);
  click("OR");
  check("or", (x, y) => x | y);
  act(undo);
  check("and", (x, y) => x & y);
  act(redo);
  check("or", (x, y) => x | y);
  click("XOR");
  check("xor", (x, y) => x ^ y);
});
it("preserves custom names and will not replace a locked shader", () => {
  const p = buildGpuProject();
  p.name = "My patterns";
  loadProject(p);
  setPictureGate("and");
  expect(editor.get().project.name).toBe(p.name);
  const locked = buildGpuProject();
  pictureGate(locked)!.locked = true;
  loadProject(locked);
  act(() => root.render(<Picker />));
  expect(host.querySelector("button")).toBeNull();
  setPictureGate("or");
  expect(pictureGate(editor.get().project)?.kind).toBe("xor");
  expect(editor.get().past).toHaveLength(0);
});
