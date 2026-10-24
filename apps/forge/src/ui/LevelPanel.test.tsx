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
    // The spec states the formula derived from the truth table, its plain words, and par.
    expect(host.querySelector(".cs-spec-formula")?.textContent).toBe("Y = ¬A");
    expect(host.textContent).toContain("Y is the inverse of A.");
    expect(host.querySelector(".cs-spec-id")?.textContent).toBe("02.01");
    expect(host.querySelector(".cs-spec-par")?.textContent).toBe("par 1 gate · 10 ps");
    expect(host.querySelector(".cs-spec-step")?.textContent).toContain("Drag NAND from the parts bar onto the board.");
    // a two-row table sits in the spec itself, every row still open
    expect(host.querySelectorAll(".cs-spec-table tbody tr")).toHaveLength(2);
    expect(host.querySelectorAll('.cs-spec-table tr[data-mark="pass"]')).toHaveLength(0);
    expect(host.querySelector('[role="progressbar"]')).toBeNull();
    expect(host.querySelector(".lv-gates, .lv-stars, .lv-assisted")).toBeNull();
    expect(host.textContent).not.toMatch(/best score|stars|with help|!/i);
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
    // one concise result strip: what you built, next to par
    expect(host.querySelector(".cs-result-line")?.textContent).toBe("Solved3 gates · 38 ps");
    expect(host.querySelector(".cs-result-sub")?.textContent).toBe("par 1 gate · 10 ps · over par");
    expect(host.querySelector(".cs-spread")).not.toBeNull();
    expect(button("Next puzzle")).toBeDefined();
    expect(button("Improve")).toBeDefined();
    expect(host.querySelectorAll(".lv-next")).toHaveLength(1);
    expect(host.querySelector(".lv-stars, .lv-gates, .lv-assisted, .cs-goal-stars")).toBeNull();
    expect(host.textContent).not.toMatch(/with help|can you get there|!/i);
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
    expect(host.querySelectorAll(".cs-spec-table tbody tr")).toHaveLength(2);
    act(() => commit((c) => ({ ...c, wires: [] })));
    await finishCheck();
    expect(getProgress().not).toBeUndefined();
    expect(host.querySelector(".cs-result")).toBeNull();
    expect(host.querySelectorAll('.cs-spec-table tr[data-mark="pass"]')).toHaveLength(0);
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
    expect(host.querySelector(".cs-spec-step-num")?.textContent).toBe("1/3");
    click("Place NAND");
    expect(host.querySelector(".lv-try")).toBeNull();
    expect(editor.get().placing?.kind).toBe("nand");
    expect(host.textContent).toContain("Click between A and Y to place NAND.");
    let id: string | undefined;
    act(() => { id = placeHeld(12, 8) ?? undefined; editor.set({ placing: null }); });
    expect(id).toBeTruthy();
    expect(host.querySelector(".cs-spec-step-num")?.textContent).toBe("2/3");
    expect(host.textContent).toContain("Connect A to both NAND inputs.");
    act(() => commit((c) => ({ ...c, wires: [
      { id: "a", from: { part: "io_A", pin: "o" }, to: { part: id!, pin: "i0" } },
      { id: "b", from: { part: "io_A", pin: "o" }, to: { part: id!, pin: "i1" } },
    ] })));
    expect(host.querySelector(".cs-spec-step-num")?.textContent).toBe("3/3");
    expect(host.textContent).toContain("Connect NAND’s output to Y.");
    expect(getProgress().not).toBeUndefined();
  });

  it("teaches connection then activation, and celebrates the light the learner actually turned on", async () => {
    mount(buildLevelProject(levelById("wire")!));
    expect(host.querySelector(".cs-spec-step-num")?.textContent).toBe("1/2");
    expect(host.textContent).toContain("Drag a wire from A to Y.");
    act(() => setUserInput("io_A", 1));
    expect(inputPractice.get().wireLitProject).toBeNull();
    act(() => {
      setUserInput("io_A", 0);
      commit((c) => ({ ...c, wires: [{ id: "first", from: { part: "io_A", pin: "o" }, to: { part: "io_Y", pin: "i" } }] }));
    });
    expect(host.querySelector(".cs-spec-step-num")?.textContent).toBe("2/2");
    expect(host.querySelector('[role="progressbar"]')).toBeNull();
    // Test playback cannot substitute for a learner interacting with the source.
    act(() => engine.setInput("io_A", 1));
    await finishCheck();
    expect(host.querySelector(".cs-result")).toBeNull();
    expect(getProgress().wire).toBeUndefined();
    act(() => { setUserInput("io_A", 0); setUserInput("io_A", 1); });
    await finishCheck();
    expect(host.querySelector(".cs-result-line")?.textContent).toBe("Solved");
    expect(host.textContent).toContain("The wire carries A’s value to Y.");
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
    expect(host.querySelector(".cs-result")).toBeNull();
    expect(getProgress().not).toBeUndefined();
    act(() => endCanvasPointer(8));
    await finishCheck();
    expect(host.querySelector(".cs-result")).not.toBeNull();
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
    expect(host.querySelector(".cs-result, .cs-spec-body")).toBeNull();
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
    // small tables sit in the spec: no extra click, every row is a button that sets the switches
    const cases = host.querySelectorAll<HTMLButtonElement>("td.cs-spec-mark button");
    expect(cases).toHaveLength(2);
    expect(cases[1]!.tagName).toBe("BUTTON");
    cases[1]!.focus();
    act(() => cases[1]!.click());
    expect(engine.getInput("io_A")).toBe(1);
  });
});

function oneNand() {
  const project = buildLevelProject(levelById("not")!);
  const main = project.circuits[project.main]!;
  main.parts.push({ id: "g", kind: "nand", x: 0, y: 0, rot: 0, props: { inputs: 2, bits: 1 } });
  main.wires.push({ id: "a0", from: { part: "io_A", pin: "o" }, to: { part: "g", pin: "i0" } }, { id: "a1", from: { part: "io_A", pin: "o" }, to: { part: "g", pin: "i1" } }, { id: "y", from: { part: "g", pin: "o" }, to: { part: "io_Y", pin: "i" } });
  return project;
}

describe("the solved puzzle's result strip", () => {
  const sub = () => host.querySelector(".cs-result-sub")?.textContent ?? "";

  it("states the result next to par, without stars", async () => {
    mount(oneNand());
    await finishCheck();
    expect(host.querySelector(".cs-result-line")?.textContent).toBe("Solved1 gate · 10 ps");
    expect(sub()).toBe("par 1 gate · 10 ps · at par");
    expect(host.querySelector(".cs-goal-stars, [data-stars]")).toBeNull();
    act(() => root.unmount());
    root = createRoot(host);
    localStorage.clear();
    mount(threeInverters());
    await finishCheck();
    expect(sub()).toContain("over par");
  });

  it("shows gates, delay and gates × delay among typical solutions, with your bar marked", async () => {
    mount(threeInverters());
    await finishCheck();
    const rows = [...host.querySelectorAll(".cs-spread-row")];
    expect(rows.map((r) => r.querySelector(".cs-spread-label")?.textContent)).toEqual(["Gates", "Delay", "Gates × delay"]);
    expect(rows[0]!.querySelector(".cs-spread-value")?.textContent).toBe("3");
    expect(rows[1]!.querySelector(".cs-spread-value")?.textContent).toMatch(/ps$/);
    for (const r of rows) expect(r.querySelectorAll(".cs-spread-bar[data-me]")).toHaveLength(1);
    expect(rows[0]!.hasAttribute("data-scored")).toBe(true);
    // honest label: typical solutions, explained on request, never "players"
    expect(host.querySelector(".cs-spread-source")?.textContent).toContain("Typical solutions");
    expect(host.textContent).not.toMatch(/players/i);
    act(() => host.querySelector<HTMLButtonElement>("button.cs-spread-source")!.click());
    expect(host.querySelector(".cs-spread-why")?.textContent).toContain("Not real players.");
  });

  it("Improve keeps the board, waits for a change, and says New best when you improve", async () => {
    const project = threeInverters();
    mount(project);
    await finishCheck();
    const board = editor.get().project.circuits[project.main];
    click("Improve");
    await finishCheck();
    expect(host.querySelector(".cs-spread")).toBeNull();
    expect(editor.get().project.circuits[project.main]).toBe(board);
    expect(host.querySelector(".cs-spec-improve")?.textContent).toContain("Your board is kept. Best so far: 3 gates.");
    // remove two inverters: one NAND is the best design
    act(() =>
      commit((c) => ({
        ...c,
        parts: c.parts.filter((p) => p.id !== "nand_1" && p.id !== "nand_2"),
        wires: [...c.wires.filter((w) => !["nand_1", "nand_2"].includes(w.to.part) && !["nand_1", "nand_2"].includes(w.from.part)), { id: "y2", from: { part: "nand_0", pin: "o" }, to: { part: "io_Y", pin: "i" } }],
      })),
    );
    await finishCheck();
    await finishCheck();
    expect(sub()).toContain("at par");
    expect(sub()).toContain("New best. You were at 3 gates.");
    expect(getProgress().not?.best).toBe(1);
  });
});
