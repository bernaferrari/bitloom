// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { levelById } from "../game/levels";
import { buildLevelProject, runLevel } from "../game/runner";
import { hintReached } from "../game/help";
import type { Project } from "../model/types";
import { commit, editor, engine, loadProject } from "../state/editor";
import { getProgress } from "../state/storage";
import { experimentStore } from "../state/experiments";
import { inputPractice, setUserInput } from "../state/inputInteraction";
import { placeHeld } from "./game/placing";
import { beginCanvasPointer, endCanvasPointer, resetCanvasActivity } from "../state/canvasActivity";
import { LevelPanel } from "./LevelPanel";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  experimentStore.set({ session: null });
  inputPractice.set({ wireLitProject: null });
  resetCanvasActivity();
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => window.setTimeout(() => callback(performance.now()), 16));
  vi.stubGlobal("cancelAnimationFrame", (id: number) => window.clearTimeout(id));
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  editor.set({ locale: "en", sound: false, running: false, toasts: [] });
});

afterEach(() => {
  act(() => root.unmount());
  experimentStore.set({ session: null });
  document.body.replaceChildren();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mount(project: Project) {
  act(() => {
    loadProject(project, { fit: false });
    root.render(<LevelPanel />);
  });
}

function button(text: string): HTMLButtonElement {
  const found = Array.from(host.querySelectorAll<HTMLButtonElement>("button")).find((el) => el.textContent?.trim() === text || el.getAttribute("aria-label") === text);
  if (!found) throw new Error(`Missing button: ${text}`);
  return found;
}

function click(text: string) {
  act(() => button(text).click());
}

async function finishCheck() {
  await act(async () => { await vi.advanceTimersByTimeAsync(1600); });
}

function threeInverters() {
  const project = buildLevelProject(levelById("not")!);
  const main = project.circuits[project.main]!;
  for (let i = 0; i < 3; i++) {
    const id = `nand_${i}`;
    main.parts.push({ id, kind: "nand", x: i * 8, y: 0, rot: 0, props: { inputs: 2, bits: 1 } });
    for (let pin = 0; pin < 2; pin++) main.wires.push({ id: `wire_${i}_${pin}`, from: { part: i ? `nand_${i - 1}` : "io_A", pin: "o" }, to: { part: id, pin: `i${pin}` } });
  }
  main.wires.push({ id: "output", from: { part: "nand_2", pin: "o" }, to: { part: "io_Y", pin: "i" } });
  return project;
}

describe("learning completion workflows", () => {
  it("keeps the goal about correctness and offers hints without a penalty", () => {
    mount(buildLevelProject(levelById("not")!));
    // The goal stays visible while the first step teaches placing; there is nothing to check yet.
    expect(host.textContent).toContain("Make Y the opposite of A.");
    expect(host.textContent).toContain("Drag NAND from the parts bar onto the board.");
    expect(host.querySelector('[role="progressbar"]')).toBeNull();
    expect(host.querySelector(".lv-gates, .lv-stars, .lv-assisted")).toBeNull();
    expect(host.textContent).not.toMatch(/\bpar\b|best score|stars|with help/i);
    click("Hint");
    expect(host.textContent).toContain("Hints help you learn. Your progress counts the same.");
    expect(host.textContent).not.toMatch(/free hint|cost|clears.*help/i);
    click("More help");
    click("More help");
    expect(hintReached("not")).toBe(2);
    const current = host.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')!;
    current.focus();
    act(() => current.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true, cancelable: true })));
    const first = host.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')!;
    expect(first.getAttribute("aria-label")).toBe("Hint 1");
    expect(document.activeElement).toBe(first);
    expect(first.tabIndex).toBe(0);
    expect(host.querySelector('[role="tabpanel"]')?.getAttribute("aria-labelledby")).toBe(first.id);
    act(() => first.dispatchEvent(new KeyboardEvent("keydown", { key: "End", isComposing: true, bubbles: true })));
    expect(first.getAttribute("aria-selected")).toBe("true");
    act(() => first.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true })));
    expect(host.querySelector('[role="tab"][aria-selected="true"]')?.getAttribute("aria-label")).toBe("Hint 3");
  });

  it("fully celebrates a correct, larger design after hints and preserves saved history", async () => {
    const project = threeInverters();
    const checked = runLevel(levelById("not")!, project);
    expect(checked.pass).toBe(true);
    expect(checked.gates).toBeGreaterThan(levelById("not")!.par);
    const oldHistory = { best: 9, solvedAt: 1, main: "old", circuits: {} };
    localStorage.setItem("forge:progress", JSON.stringify({ historical: oldHistory }));
    localStorage.setItem("forge:assisted", JSON.stringify({ historical: true }));
    mount(project);
    click("Hint");
    click("More help");
    click("More help");
    await finishCheck();
    expect(host.querySelector('[role="status"]')?.textContent).toMatch(/^Your circuit works\./);
    // the cost of what you built sits calmly next to our best; improving it is optional
    expect(host.querySelector(".cs-goal-cost")?.textContent).toContain("Our best");
    expect(host.querySelector(".cs-goal-cost")?.textContent).toContain("Optional");
    expect(button("Next puzzle")).toBeDefined();
    expect(host.querySelectorAll(".lv-next")).toHaveLength(1);
    expect(host.querySelector(".lv-stars, .lv-gates, .lv-assisted")).toBeNull();
    expect(host.textContent).not.toMatch(/\bpar\b|with help|can you get there|improve.*gates/i);
    expect(getProgress().not?.circuits).toEqual(project.circuits);
    expect(getProgress().historical).toEqual(oldHistory);
    expect(JSON.parse(localStorage.getItem("forge:assisted")!).historical).toBe(true);
    expect(hintReached("not")).toBe(2);
    expect(button("Explore improvements").getAttribute("aria-expanded")).toBe("false");
    expect(host.querySelector(".cs-experiment-launch")).toBeNull();
    click("Next puzzle");
    expect(experimentStore.get().session).toBeNull();
    expect(editor.get().project.id !== project.id || editor.get().screen !== "editor").toBe(true);
  });

  it("keeps old hint history usable if the current hint ladder has fewer steps", () => {
    localStorage.setItem("forge:hints", JSON.stringify({ not: 99 }));
    mount(buildLevelProject(levelById("not")!));
    click("Hint");
    expect(host.querySelector('[role="tabpanel"]')?.textContent?.length).toBeGreaterThan(0);
    const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    expect(tabs[tabs.length - 1]!.getAttribute("aria-selected")).toBe("true");
    expect(hintReached("not")).toBe(99);
  });

  it("cancels an in-flight check if a circuit stops being correct", async () => {
    mount(threeInverters());
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(host.querySelectorAll(".lv-dots i")).toHaveLength(2);
    act(() => commit((c) => ({ ...c, wires: [] })));
    await finishCheck();
    expect(getProgress().not).toBeUndefined();
    expect(host.querySelector(".lv-win")).toBeNull();
    expect(host.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow")).toBe("0");
  });

  it("continues from the first wire into the next available circuit lesson", async () => {
    const project = buildLevelProject(levelById("wire")!);
    project.circuits[project.main]!.wires.push({ id: "wire", from: { part: "io_A", pin: "o" }, to: { part: "io_Y", pin: "i" } });
    mount(project);
    act(() => setUserInput("io_A", 1));
    await finishCheck();
    act(() => editor.set({ view: "3d", view3dReady: false, viewLeaving: null }));
    click("Next puzzle");
    expect(editor.get().project.levelId).toBe("not");
    expect(editor.get().project.workshop).toBeUndefined();
    expect(editor.get().screen).toBe("editor");
    expect(editor.get().view).toBe("3d");
  });

  it("turns the NAND introduction into a real placement and teaches each next connection", () => {
    mount(buildLevelProject(levelById("not")!));
    expect(host.textContent).toContain("Step 1 of 3");
    click("Place NAND");
    expect(host.querySelector(".lv-try")).toBeNull();
    expect(editor.get().placing?.kind).toBe("nand");
    expect(host.textContent).toContain("Click between A and Y to place NAND.");
    let id: string | undefined;
    act(() => { id = placeHeld(12, 8) ?? undefined; editor.set({ placing: null }); });
    expect(id).toBeTruthy();
    expect(host.textContent).toContain("Step 2 of 3");
    expect(host.textContent).toContain("Connect A to both NAND inputs.");
    act(() => commit((c) => ({ ...c, wires: [
      { id: "a", from: { part: "io_A", pin: "o" }, to: { part: id!, pin: "i0" } },
      { id: "b", from: { part: "io_A", pin: "o" }, to: { part: id!, pin: "i1" } },
    ] })));
    expect(host.textContent).toContain("Step 3 of 3");
    expect(host.textContent).toContain("Connect NAND’s output to Y.");
    expect(getProgress().not).toBeUndefined();
  });

  it("teaches connection then activation, and celebrates the light the learner actually turned on", async () => {
    mount(buildLevelProject(levelById("wire")!));
    expect(host.textContent).toContain("Step 1 of 2");
    expect(host.textContent).toContain("Drag a wire from A to Y.");
    act(() => setUserInput("io_A", 1));
    expect(inputPractice.get().wireLitProject).toBeNull();
    act(() => {
      setUserInput("io_A", 0);
      commit((c) => ({ ...c, wires: [{ id: "first", from: { part: "io_A", pin: "o" }, to: { part: "io_Y", pin: "i" } }] }));
    });
    expect(host.textContent).toContain("Step 2 of 2");
    expect(host.querySelector('[role="progressbar"]')).toBeNull();
    // Test playback cannot substitute for a learner interacting with the source.
    act(() => engine.setInput("io_A", 1));
    await finishCheck();
    expect(host.querySelector(".lv-win")).toBeNull();
    expect(getProgress().wire).toBeUndefined();
    act(() => { setUserInput("io_A", 0); setUserInput("io_A", 1); });
    await finishCheck();
    expect(host.textContent).toContain("You turned the light on!");
    expect(host.textContent).toContain("Your wire carries A’s signal to Y.");
    expect(engine.value(engine.netAt("io_Y", "i", "in"), 1)).toMatchObject({ v: 1, u: 0 });
    expect(getProgress().wire).toBeDefined();
  });

  it("checks a still-correct edit again instead of losing Continue permanently", async () => {
    const project = threeInverters();
    mount(project);
    await finishCheck();
    expect(button("Next puzzle")).toBeDefined();
    act(() => commit((c) => ({ ...c, parts: c.parts.map((p) => p.id === "nand_0" ? { ...p, label: "First inversion" } : p) })));
    await finishCheck();
    expect(button("Next puzzle")).toBeDefined();
    expect(getProgress().not?.circuits[project.main]?.parts.find((p) => p.id === "nand_0")?.label).toBe("First inversion");
  });

  it("waits until a held canvas gesture ends before checking and celebrating", async () => {
    mount(threeInverters());
    act(() => beginCanvasPointer(8));
    await finishCheck();
    expect(host.querySelector(".lv-win")).toBeNull();
    expect(getProgress().not).toBeUndefined();
    act(() => endCanvasPointer(8));
    await finishCheck();
    expect(host.querySelector(".lv-win")).not.toBeNull();
    expect(getProgress().not).toBeDefined();
  });

  it("offers an optional experiment, verifies broken edits, and returns to the complete original", async () => {
    const project = threeInverters();
    mount(project);
    await finishCheck();
    act(() => {
      editor.set({ camera: { x: 42, y: 18, zoom: 1.25 }, selection: ["nand_0"] });
      engine.setInput("io_A", 0);
    });
    const before = editor.get();
    const progress = localStorage.getItem("forge:progress");
    expect(host.querySelector(".cs-experiment-panel")).toBeNull();
    click("Explore improvements");
    expect(editor.get().project.id).toBe(project.id);
    expect(button("Explore improvements").getAttribute("aria-expanded")).toBe("true");
    expect(host.textContent).toContain("A separate copy. Your working version stays safe.");
    click("Try a shorter path");
    expect(editor.get().project.id).not.toBe(project.id);
    expect(editor.get().project.sandbox).toBe(true);
    expect(host.querySelectorAll("[data-experiment-panel]")).toHaveLength(1);
    expect(host.querySelector(".lv-win, .lv-progress")).toBeNull();
    expect(host.textContent).toContain("The longest chain crosses 3 gate delays.");
    expect(button("Highlight critical path").getAttribute("aria-pressed")).toBe("true");
    const disclosure = host.querySelector<HTMLDetailsElement>(".cs-experiment-comparison")!;
    expect(disclosure.open).toBe(false);
    act(() => disclosure.querySelector("summary")!.click());
    expect(disclosure.open).toBe(true);
    act(() => commit((c) => ({ ...c, wires: [] })));
    expect(host.querySelector("[data-experiment-check]")?.getAttribute("data-experiment-check")).toBe("unchecked");
    expect(button("Keep version").disabled).toBe(true);
    click("Check this version");
    expect(host.querySelector("[data-experiment-check]")?.getAttribute("data-experiment-check")).toBe("failed");
    expect(button("Keep version").disabled).toBe(true);
    expect(localStorage.getItem("forge:progress")).toBe(progress);
    click("Return to original");
    await finishCheck();
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().camera).toEqual(before.camera);
    expect(editor.get().selection).toEqual(before.selection);
    expect(engine.getInput("io_A")).toBe(0);
    expect(button("Next puzzle")).toBeDefined();
    expect(experimentStore.get().session).toBeNull();
    expect(localStorage.getItem("forge:progress")).toBe(progress);
  });

  it("keeps a checked experiment as a standalone circuit without awarding progression again", async () => {
    const project = threeInverters();
    mount(project);
    await finishCheck();
    const progress = localStorage.getItem("forge:progress");
    click("Explore improvements");
    click("Try fewer gates");
    const id = editor.get().project.id;
    act(() => commit((c) => ({ ...c, parts: c.parts.map((p) => p.id === "nand_0" ? { ...p, label: "Experiment note" } : p) })));
    expect(button("Keep version").disabled).toBe(true);
    click("Check this version");
    expect(button("Keep version").disabled).toBe(false);
    click("Keep version");
    await finishCheck();
    expect(editor.get().project.id).toBe(id);
    expect(editor.get().project.levelId).toBeUndefined();
    expect(editor.get().project.sandbox).toBe(true);
    expect(editor.get().past.every((p) => p.sandbox && !p.levelId)).toBe(true);
    expect(host.querySelector(".lv-card")).toBeNull();
    expect(experimentStore.get().session).toBeNull();
    expect(localStorage.getItem("forge:progress")).toBe(progress);
  });

  it("lets keyboard users put a truth-table case on the live circuit", () => {
    mount(buildLevelProject(levelById("not")!));
    click("Truth table");
    const cases = host.querySelectorAll<HTMLButtonElement>("td.res button");
    expect(cases).toHaveLength(2);
    expect(cases[1]!.tagName).toBe("BUTTON");
    cases[1]!.focus();
    act(() => cases[1]!.click());
    expect(engine.getInput("io_A")).toBe(1);
  });
});
