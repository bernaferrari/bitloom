// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { editor, emptyProject } from "../state/editor";
import { BottomPanel } from "./BottomPanel";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let host: HTMLDivElement;
beforeEach(() => {
  const project = emptyProject("Export");
  editor.set({ project, active: project.main, instanceTrail: [], trail: [], locale: "en", selection: [], bottom: "verilog", running: false });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});

describe("Verilog export diagnostics", () => {
  it("keeps unsupported circuits inspectable without exposing misleading source", () => {
    const project = editor.get().project;
    project.circuits[project.main]!.parts.push({ id: "display", kind: "screen", label: "Display", x: 0, y: 0, rot: 0, props: {} });
    act(() => root.render(<BottomPanel />));
    expect(host.textContent).toContain("Export unavailable");
    expect(host.textContent).toContain("Display: screen has no Verilog implementation");
    expect(host.querySelector("pre")).toBeNull();
    expect([...host.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Copy")?.disabled).toBe(true);
    const inspect = [...host.querySelectorAll("button")].find((button) => button.textContent === "Inspect Display")!;
    act(() => inspect.click());
    expect(editor.get().selection).toEqual(["display"]);
  });

  it("copies only a complete export and reports clipboard failure without losing the source", async () => {
    const clipboard = { writeText: vi.fn().mockRejectedValue(new Error("blocked")) };
    vi.stubGlobal("navigator", { clipboard });
    act(() => root.render(<BottomPanel />));
    const copy = [...host.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Copy")!;
    expect(copy.disabled).toBe(false);
    await act(async () => copy.click());
    expect(clipboard.writeText).toHaveBeenCalledOnce();
    expect(host.textContent).toContain("Copy failed. Select and copy the code below.");
    expect(host.querySelector("pre")?.textContent).toContain("Verilog-2001 export");
    vi.unstubAllGlobals();
  });
});
