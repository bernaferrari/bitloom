// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { levelById } from "../game/levels";
import { runLevel } from "../game/runner";
import type { Project } from "../model/types";
import { commit, editor, engine, loadProject } from "../state/editor";
import { experimentStore, returnToOriginal, startExperiment } from "../state/experiments";
import { loadStored, saveProject } from "../state/storage";
import { ExperimentPanel } from "./ExperimentPanel";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let container: HTMLDivElement;
function fixture(chain = 1, redundant = 0): Project {
  const parts: Project["circuits"][string]["parts"] = [
    { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
    { id: "y", kind: "led", x: 36, y: 0, rot: 0, props: {}, label: "Y" },
  ];
  const wires: Project["circuits"][string]["wires"] = [];
  for (let i = 1; i <= chain + redundant; i++) {
    parts.push({ id: `n${i}`, kind: "not", x: i * 6, y: i > chain ? 8 : 0, rot: 0, props: {} });
    wires.push({
      id: `w${i}`,
      from: { part: i === 1 || i > chain ? "a" : `n${i - 1}`, pin: "o" },
      to: { part: `n${i}`, pin: "i0" },
    });
  }
  wires.push({ id: "out", from: { part: `n${chain}`, pin: "o" }, to: { part: "y", pin: "i" } });
  return {
    id: "original",
    name: "Original circuit",
    levelId: "not",
    main: "main",
    updatedAt: 123,
    circuits: { main: { id: "main", name: "Main", notes: [], parts, wires } },
  };
}
const button = (text: string) =>
  [...container.querySelectorAll<HTMLButtonElement>("button")].find(
    (item) => item.textContent === text,
  )!;
const click = (text: string) => act(() => button(text).click());
beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  loadProject(fixture(), { fit: false });
  editor.set({ locale: "en", sound: false, view: "iso", camera: { x: 15, y: 20, zoom: 2 } });
  engine.setInput("a", 1);
  saveProject(editor.get().project);
  container = document.createElement("div");
  document.body.replaceChildren(container);
  root = createRoot(container);
  act(() => root.render(<ExperimentPanel showLaunch />));
});
afterEach(() => {
  vi.restoreAllMocks();
  act(() => {
    if (experimentStore.get().session) returnToOriginal();
    root.unmount();
  });
  editor.set({ screen: "home" });
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe("optional experiment panel", () => {
  it("opens a safe copy, marks changed behavior unverified, and returns to the original context", () => {
    const original = editor.get().project;
    click("Try a shorter path");
    expect(editor.get().project.id).not.toBe(original.id);
    expect(
      container.querySelector("[data-experiment-check]")!.getAttribute("data-experiment-check"),
    ).toBe("passed");
    expect(button("Highlight critical path").getAttribute("aria-pressed")).toBe("true");
    act(() => commit((c) => ({ ...c, wires: c.wires.filter((w) => w.id !== "out") })));
    expect(
      container.querySelector("[data-experiment-check]")!.getAttribute("data-experiment-check"),
    ).toBe("unchecked");
    expect(button("Keep version").disabled).toBe(true);
    click("Check this version");
    expect(
      container.querySelector("[data-experiment-check]")!.getAttribute("data-experiment-check"),
    ).toBe("failed");
    expect(button("Keep version").disabled).toBe(true);
    const difference = container.querySelector("[data-experiment-counterexample]")!;
    expect(difference.textContent).toContain("Show what changed");
    expect(difference.textContent).toContain("A=0");
    expect(difference.textContent).toContain("Expected");
    click("Inspect these inputs on canvas");
    expect(engine.getInput("a")).toBe(0);
    click("Return to original");
    expect(editor.get().project).toEqual(original);
    expect(editor.get().view).toBe("iso");
    expect(editor.get().camera).toEqual({ x: 15, y: 20, zoom: 2 });
    expect(engine.getInput("a")).toBe(1);
    expect(loadStored(original.id)).toEqual(original);
  });

  it("shows a smaller-but-slower checked version as factual measurements", () => {
    act(() => loadProject(fixture(1, 4), { fit: false }));
    click("Try fewer gates");
    act(() => commit((c) => ({ ...fixture(3).circuits.main!, id: c.id })));
    click("Check this version");
    const details = container.querySelector("details")!;
    expect(details.open).toBe(false);
    act(() => details.querySelector("summary")!.click());
    const rows = [...container.querySelectorAll("tbody tr")];
    expect([...rows[0]!.querySelectorAll("td")].map((cell) => cell.textContent)).toEqual([
      "5",
      "3",
    ]);
    expect([...rows[1]!.querySelectorAll("td")].map((cell) => cell.textContent)).toEqual([
      "1",
      "3",
    ]);
    expect(button("Keep version").disabled).toBe(false);
    expect(container.textContent).not.toMatch(/better|winner|best version/i);
    click("Keep version");
    expect(experimentStore.get().session).toBeNull();
    expect(editor.get().project.sandbox).toBe(true);
    expect(editor.get().project.levelId).toBeUndefined();
    expect(loadStored("original")!.circuits.main!.parts).toHaveLength(7);
  });

  it("keeps a save failure visible and allows recovery without losing the original", () => {
    click("Try fewer gates");
    const copyId = editor.get().project.id;
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Storage unavailable");
    });
    click("Keep version");
    expect(container.querySelector("[role=alert]")!.textContent).toContain("Could not save");
    expect(editor.get().project.id).toBe(copyId);
    expect(experimentStore.get().session).not.toBeNull();
    write.mockRestore();
    click("Keep version");
    expect(experimentStore.get().session).toBeNull();
    expect(loadStored(copyId)!.sandbox).toBe(true);
    expect(loadStored("original")!.id).toBe("original");
  });

  it("shows a captured throughput target separately from passing correctness", () => {
    const level = levelById("not")!;
    act(() =>
      startExperiment("throughput", {
        label: "Captured line",
        targetRate: 100,
        check: (p) => ({ ...runLevel(level, p), rate: 4 }),
      }),
    );
    expect(
      container.querySelector("[data-experiment-check]")!.getAttribute("data-experiment-check"),
    ).toBe("passed");
    expect(button("Keep version").disabled).toBe(false);
    const details = container.querySelector("details")!;
    act(() => details.querySelector("summary")!.click());
    expect(details.textContent).toContain("Captured line");
    expect(details.textContent).toContain("100");
    expect(details.textContent).toContain("4");
    expect(details.textContent).toContain("Whole circuit");
  });

  it("explains why an unsupported launch stays in the original editor", () => {
    act(() => editor.set((s) => ({ project: { ...s.project, levelId: undefined } })));
    const original = editor.get().project;
    click("Try fewer gates");
    expect(container.querySelector("[role=alert]")!.textContent).toContain(
      "captured behavior check",
    );
    expect(editor.get().project).toBe(original);
    expect(experimentStore.get().session).toBeNull();
  });
});
