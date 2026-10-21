// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildGpuProject } from "../game/gpuExample";
import { editor, engine, loadProject, openCircuit } from "../state/editor";
import { PixelInspector } from "./PixelInspector";

let root: Root, host: HTMLDivElement;
const button = (name: string) => [...host.querySelectorAll<HTMLButtonElement>("button")].find((item) => item.textContent === name)!;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers(); localStorage.clear();
  engine.explanation.stop();
  const project = buildGpuProject();
  loadProject(project, { fit: false }); editor.set({ locale: "en", running: false });
  const screen = project.circuits[project.main]!.parts.find((part) => part.kind === "screen")!;
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
  act(() => root.render(<PixelInspector part={screen} />));
  const details = host.querySelector("details")!;
  act(() => { details.open = true; details.dispatchEvent(new Event("toggle")); });
});
afterEach(() => {
  act(() => root.unmount()); host.remove(); engine.explanation.stop();
  editor.set({ screen: "home" }); vi.clearAllTimers(); vi.useRealTimers(); vi.unstubAllGlobals();
});

describe("stored pixel inspection", () => {
  it("discards armed and frozen state when a different root sheet reuses the same screen IDs", () => {
    const project = editor.get().project;
    const second = { ...structuredClone(project.circuits[project.main]!), id: "other-sheet", name: "Other sheet" };
    act(() => editor.set({ project: { ...project, circuits: { ...project.circuits, [second.id]: second } } }));
    act(() => button("Capture next write · pause").click());
    act(() => openCircuit(second.id));
    expect(engine.root.circuit.id).toBe(second.id);
    expect(engine.explanation.enabled).toBe(false);
    expect(host.querySelector("details")?.open).toBe(false);
    act(() => { editor.set({ running: true }); for (let i = 0; i < 512; i++) engine.tick(); });
    expect(editor.get().running).toBe(true);
    expect(host.querySelector("[data-pixel-write]")).toBeNull();
  });
  it("distinguishes untouched black and known black, with keyboard coordinate selection", () => {
    expect(engine.explanation.enabled).toBe(false);
    expect(host.querySelector("[data-pixel-stored]")?.textContent).toBe("Untouched · shown black");
    act(() => { for (let i = 0; i < 512; i++) engine.tick(); });
    expect(host.querySelector("[data-pixel-stored]")?.textContent).toBe("000");
    const map = host.querySelector(".cs-pixel-map")!;
    act(() => map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })));
    expect(host.querySelector("[data-pixel-stored]")?.getAttribute("data-pixel-stored")).toBe("1");
    act(() => map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })));
    expect(host.querySelector("[data-pixel-stored]")?.getAttribute("data-pixel-stored")).toBe("17");
    expect(host.textContent).toContain("Current inputs can address a different pixel");
  });

  it("captures the next actual selected write, pauses only by request and preserves its causal snapshot", () => {
    act(() => button("Capture next write · pause").click());
    expect(engine.explanation.enabled).toBe(true);
    act(() => {
      editor.set({ running: true });
      for (let i = 0; i < 1024 && editor.get().running; i++) engine.tick();
    });
    expect(editor.get().running).toBe(false);
    const captured = host.querySelector("[data-pixel-write]")!;
    expect(captured).not.toBeNull();
    expect(engine.nodes.find((node) => node.part.kind === "screen")!.state.fbLastWrite?.index).toBe(0);
    const id = captured.getAttribute("data-pixel-write");
    expect(host.textContent).toContain("Recorded write · historical");
    expect(host.textContent).toContain("Captured explanation");
    act(() => { engine.explanation.clear(); for (let i = 0; i < 64; i++) engine.tick(); });
    expect(host.querySelector("[data-pixel-write]")?.getAttribute("data-pixel-write")).toBe(id);
    expect(host.querySelector("[data-captured-evaluation]")).not.toBeNull();
  });

  it("can freeze an existing recorded pixel write while the live machine keeps running", () => {
    engine.explanation.start();
    act(() => { editor.set({ running: true }); for (let i = 0; i < 512; i++) engine.tick(); });
    // Older writes are intentionally outside the bounded history; choose the final address.
    const map = host.querySelector(".cs-pixel-map")!;
    for (let i = 0; i < 15; i++) act(() => map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })));
    act(() => map.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true })));
    act(() => button("Explain recorded write").click());
    expect(editor.get().running).toBe(true);
    expect(host.querySelector("[data-pixel-write]")).not.toBeNull();
  });

  it("cancels its capture when closed and never fabricates a past explanation", () => {
    expect(host.querySelector("[data-captured-evaluation]")).toBeNull();
    act(() => button("Capture next write · pause").click());
    const details = host.querySelector("details")!;
    act(() => { details.open = false; details.dispatchEvent(new Event("toggle")); });
    expect(engine.explanation.enabled).toBe(false);
    act(() => { editor.set({ running: true }); for (let i = 0; i < 512; i++) engine.tick(); });
    expect(editor.get().running).toBe(true);
  });
});
