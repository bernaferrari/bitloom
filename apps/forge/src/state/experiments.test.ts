// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { levelById } from "../game/levels";
import { runLevel } from "../game/runner";
import { translate } from "../i18n";
import type { Project } from "../model/types";
import { Engine } from "../sim/engine";
import { activeCircuit, commit, editor, engine, loadProject, redo, undo } from "./editor";
import {
  checkExperiment,
  experimentStore,
  keepExperiment,
  returnToOriginal,
  startExperiment,
  showExperimentCounterexample,
} from "./experiments";
import { flushPendingSave, listProjects, loadStored, openWithoutSaving, saveProject } from "./storage";

function workingNot(gates = 1, redundant = 0): Project {
  const parts: Project["circuits"][string]["parts"] = [
    { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
    { id: "y", kind: "led", x: 30, y: 0, rot: 0, props: {}, label: "Y" },
  ];
  const wires: Project["circuits"][string]["wires"] = [];
  for (let i = 1; i <= gates + redundant; i++) {
    parts.push({ id: `n${i}`, kind: "not", x: i * 6, y: i > gates ? 8 : 0, rot: 0, props: {} });
    wires.push({
      id: `in${i}`,
      from: { part: i === 1 || i > gates ? "a" : `n${i - 1}`, pin: "o" },
      to: { part: `n${i}`, pin: "i0" },
    });
  }
  wires.push({ id: "out", from: { part: `n${gates}`, pin: "o" }, to: { part: "y", pin: "i" } });
  return {
    id: "p_original",
    name: "Working inversion",
    main: "main",
    levelId: "not",
    updatedAt: 100,
    circuits: { main: { id: "main", name: "Main", parts, wires, notes: [] } },
  };
}
const replaceCircuit = (project: Project) =>
  commit((c) => ({ ...project.circuits[project.main]!, id: c.id }));
const removeOutputWire = () =>
  commit((c) => ({ ...c, wires: c.wires.filter((wire) => wire.to.part !== "y") }));

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  loadProject(workingNot(), { fit: false });
  editor.set({
    locale: "en",
    selection: ["n1"],
    running: true,
    camera: { x: 12, y: -18, zoom: 2 },
    view: "iso",
    showCritical: false,
    slowmo: false,
  });
  engine.setInput("a", 1);
});
afterEach(() => {
  vi.restoreAllMocks();
  if (experimentStore.get().session) returnToOriginal();
  editor.set({ screen: "home" });
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe("safe optimization experiments", () => {
  it("retains the first useful disagreement and applies only captured combinational inputs", () => {
    startExperiment("smaller");
    removeOutputWire();
    checkExperiment();
    const row = experimentStore.get().session!.check.counterexample!;
    expect(row).toMatchObject({ inputs: { A: 0 }, expected: { Y: 1 }, got: { Y: "X" }, output: "Y", index: 0 });
    const before = editor.get().project;
    expect(showExperimentCounterexample()).toBe(true);
    expect(editor.get().project).toBe(before);
    expect(engine.getInput("a")).toBe(0);
    expect(editor.get().selection).toEqual(["y"]);
    undo();
    expect(experimentStore.get().session!.check.counterexample).toBeUndefined();
    redo();
    expect(experimentStore.get().session!.check.counterexample).toEqual(row);
  });

  it("shows sequential disagreements without pretending one input row reproduces their history", () => {
    let altered = false;
    startExperiment("faster", { label: "Sequential check", check: () => ({ pass: !altered, cases: [{ pass: !altered, inputs: { A: 1 }, expected: { Y: 0 }, got: { Y: altered ? 1 : 0 } }] }) });
    altered = true;
    checkExperiment();
    expect(experimentStore.get().session!.check.counterexample?.got).toEqual({ Y: 1 });
    expect(showExperimentCounterexample()).toBe(false);
  });
  it("distinguishes repeated saved copies and protected baselines without changing localized names", () => {
    const source = structuredClone(editor.get().project);
    const spec = levelById("not")!;
    editor.set({ locale: "pt" });
    const validation = {
      label: "Captured inversion",
      sourceProject: source,
      check: (project: Project) => runLevel(spec, project),
    };
    expect(startExperiment("smaller", validation).ok).toBe(true);
    const first = editor.get().project;
    const firstBaseline = listProjects().find((project) => project.id.startsWith("p_baseline_"))!;
    expect(returnToOriginal().ok).toBe(true);
    expect(startExperiment("faster", validation).ok).toBe(true);
    const second = editor.get().project;
    expect(second.id).not.toBe(first.id);
    expect(second.name).toBe(`${first.name} 2`);
    const baselineNames = listProjects()
      .filter((project) => project.id.startsWith("p_baseline_"))
      .map((project) => project.name);
    expect(baselineNames).toContain(`${firstBaseline.name} 2`);
    expect(new Set(baselineNames).size).toBe(2);
    expect(first.name).toContain(source.name);
    expect(first.name).toBe(translate("pt", "experiment.versionName", { name: source.name }));
    expect(returnToOriginal().ok).toBe(true);
    expect(loadStored(source.id)).toEqual(source);
  });

  it("distinguishes a zero-case failed candidate from an unverified zero-case pass", () => {
    const spec = levelById("not")!;
    let broken = false;
    startExperiment("faster", {
      label: "Captured line",
      check: (p) => (broken ? { pass: false, cases: 0 } : runLevel(spec, p)),
    });
    broken = true;
    expect(checkExperiment()).toEqual({ ok: false, reason: "notWorking" });
    expect(experimentStore.get().session!.check).toMatchObject({
      status: "failed",
      cases: 0,
      failed: null,
    });
    returnToOriginal();
    expect(
      startExperiment("smaller", {
        label: "Missing cases",
        check: () => ({ pass: true, cases: 0 }),
      }),
    ).toEqual({ ok: false, reason: "error" });
    expect(experimentStore.get().session).toBeNull();
  });

  it("isolates document identity and restores original history, inputs, view and camera", () => {
    commit((c) => ({ ...c, name: "Edited main" }));
    const original = editor.get();
    const bytes = JSON.stringify(original.project);
    expect(startExperiment("faster")).toEqual({ ok: true });
    const copy = editor.get().project;
    expect(copy.id).not.toBe(original.project.id);
    expect(copy.sandbox).toBe(true);
    expect(copy.circuits.main).not.toBe(original.project.circuits.main);
    expect(editor.get().showCritical).toBe(true);
    removeOutputWire();
    engine.setInput("a", 0);
    editor.set({ camera: { x: 500, y: 400, zoom: 0.5 }, view: "2d" });
    vi.advanceTimersByTime(400);
    expect(JSON.stringify(loadStored(original.project.id))).toBe(bytes);
    expect(returnToOriginal()).toEqual({ ok: true });
    expect(JSON.stringify(editor.get().project)).toBe(bytes);
    expect(editor.get().past).toEqual(original.past);
    expect(editor.get().selection).toEqual(original.selection);
    expect(editor.get().camera).toEqual(original.camera);
    expect(editor.get().view).toBe("iso");
    expect(editor.get().running).toBe(true);
    expect(editor.get().showCritical).toBe(false);
    expect(engine.getInput("a")).toBe(1);
  });

  it("refuses a failing baseline or a circuit without a captured behavior spec", () => {
    removeOutputWire();
    const before = editor.get().project;
    expect(startExperiment("smaller")).toEqual({ ok: false, reason: "notWorking" });
    expect(editor.get().project).toBe(before);
    expect(experimentStore.get().session).toBeNull();
    editor.set({ project: { ...before, levelId: undefined } });
    expect(startExperiment("faster")).toEqual({ ok: false, reason: "unsupported" });
  });

  it("does not promote a lower-cost version when its behavior is wrong", () => {
    expect(startExperiment("smaller").ok).toBe(true);
    removeOutputWire();
    expect(experimentStore.get().session!.check.status).toBe("unchecked");
    expect(checkExperiment()).toEqual({ ok: false, reason: "notWorking" });
    expect(experimentStore.get().session!.check.status).toBe("failed");
    expect(keepExperiment()).toEqual({ ok: false, reason: "notWorking" });
    expect(experimentStore.get().session).not.toBeNull();
    expect(loadStored("p_original")!.circuits.main!.wires).toHaveLength(2);
  });

  it("restores correctness status for each checked version through undo and redo", () => {
    startExperiment("smaller");
    removeOutputWire();
    checkExperiment();
    expect(experimentStore.get().session!.check.status).toBe("failed");
    undo();
    expect(experimentStore.get().session!.check.status).toBe("passed");
    redo();
    expect(experimentStore.get().session!.check.status).toBe("failed");
    undo();
    commit((c) => ({ ...c, parts: c.parts.map((p) => ({ ...p, x: p.x + 2 })) }));
    expect(experimentStore.get().session!.check.status).toBe("passed");
  });

  it("records a real smaller-but-slower tradeoff without declaring a winner", () => {
    loadProject(workingNot(1, 4), { fit: false });
    const original = editor.get().project;
    startExperiment("smaller");
    replaceCircuit(workingNot(3));
    const current = experimentStore.get().session!;
    expect(current.current.gates).toBeLessThan(current.baseline.gates);
    expect(current.current.critical).toBeGreaterThan(current.baseline.critical);
    expect(current.check.status).toBe("unchecked");
    expect(checkExperiment().ok).toBe(true);
    expect(keepExperiment().ok).toBe(true);
    expect(editor.get().project.id).not.toBe(original.id);
    expect(editor.get().project.levelId).toBeUndefined();
    expect(loadStored(original.id)).toEqual(original);
    undo();
    expect(editor.get().project.levelId).toBeUndefined();
    expect(editor.get().project.sandbox).toBe(true);
  });

  it("checks captured completed work while preserving the live next-order project for return", () => {
    const completed = workingNot();
    const live = workingNot();
    live.workshop = true;
    delete live.levelId;
    live.circuits.main!.parts = live.circuits.main!.parts.filter((p) => p.kind !== "not");
    live.circuits.main!.wires = [
      { id: "next", from: { part: "a", pin: "o" }, to: { part: "y", pin: "i" } },
    ];
    loadProject(live, { fit: false });
    const spec = levelById("not")!;
    expect(
      startExperiment("throughput", {
        label: "Completed inversion",
        sourceProject: completed,
        targetRate: 100,
        check: (p) => ({ ...runLevel(spec, p), rate: 4 }),
      }).ok,
    ).toBe(true);
    expect(activeCircuit().parts.some((p) => p.kind === "not")).toBe(true);
    expect(editor.get().project.workshop).toBeUndefined();
    expect(loadStored(live.id)).toEqual(live);
    const protectedBaseline = listProjects().find((p) => p.id.startsWith("p_baseline_"))!;
    expect(
      loadStored(protectedBaseline.id)!.circuits.main!.parts.some((p) => p.kind === "not"),
    ).toBe(true);
    expect(experimentStore.get().session!.targetRate).toBe(100);
    expect(checkExperiment().ok).toBe(true);
    // A chosen rate target is not a correctness requirement.
    expect(experimentStore.get().session!.current.rate).toBe(4);
    returnToOriginal();
    expect(editor.get().project).toEqual(live);
    expect(editor.get().project.workshop).toBe(true);
  });

  it("keeps storage failures recoverable at start, keep and navigation", () => {
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Quota exceeded");
    });
    const before = editor.get().project;
    expect(startExperiment("smaller")).toEqual({ ok: false, reason: "saveFailed" });
    expect(editor.get().project).toBe(before);
    write.mockRestore();
    expect(startExperiment("smaller").ok).toBe(true);
    const copyId = editor.get().project.id;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Quota exceeded");
    });
    expect(keepExperiment()).toEqual({ ok: false, reason: "saveFailed" });
    expect(editor.get().project.id).toBe(copyId);
    expect(experimentStore.get().session!.saveFailed).toBe(true);
    editor.set({ screen: "home" });
    expect(editor.get().screen).toBe("editor");
    expect(editor.get().project.id).toBe(copyId);
    expect(returnToOriginal().ok).toBe(true);
    expect(editor.get().project.id).toBe(before.id);
  });

  it("retains a failed-check experiment when its captured checker throws", () => {
    let fail = false;
    const spec = levelById("not")!;
    startExperiment("faster", {
      label: "Inversion",
      check: (p) => {
        if (fail) throw new Error("Unavailable checker");
        return runLevel(spec, p);
      },
    });
    fail = true;
    expect(checkExperiment()).toEqual({ ok: false, reason: "error" });
    expect(experimentStore.get().session!.check.status).toBe("error");
    expect(keepExperiment()).toEqual({ ok: false, reason: "error" });
    expect(returnToOriginal().ok).toBe(true);
  });

  it("saves standalone sandbox drafts on navigation and does not overwrite original progress", () => {
    localStorage.setItem("forge:progress", JSON.stringify({ not: { best: 1, solvedAt: 100 } }));
    startExperiment("smaller");
    const copyId = editor.get().project.id;
    removeOutputWire();
    editor.set({ screen: "home" });
    expect(experimentStore.get().session).toBeNull();
    expect(loadStored(copyId)!.sandbox).toBe(true);
    expect(loadStored(copyId)!.levelId).toBeUndefined();
    expect(loadStored(copyId)!.circuits.main!.wires).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem("forge:progress")!)).toEqual({
      not: { best: 1, solvedAt: 100 },
    });
  });
});

describe("autosave preserves the version it was scheduled for", () => {
  it("saves the latest edit on page exit without waiting for the debounce", () => {
    const project = { ...workingNot(2), id: "exit-save" };
    loadProject(project, { fit: false });
    expect(loadStored(project.id)).toBeNull();
    window.dispatchEvent(new Event("pagehide"));
    expect(loadStored(project.id)).toEqual(project);
  });

  it("keeps a failed pending save available for recovery and leaves untouched examples alone", () => {
    const project = { ...workingNot(2), id: "recovery-save" };
    loadProject(project, { fit: false });
    const failure = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Full"); });
    vi.advanceTimersByTime(400);
    expect(flushPendingSave()).toBe(false);
    failure.mockRestore();
    expect(flushPendingSave()).toBe(true);
    expect(loadStored(project.id)).toEqual(project);
    const example = { ...workingNot(), id: "untouched-example" };
    loadProject(openWithoutSaving(example), { fit: false });
    window.dispatchEvent(new Event("pagehide"));
    expect(loadStored(example.id)).toBeNull();
  });

  it("flushes pending work before switching projects and retries after a failed write", () => {
    const original = editor.get().project;
    const other = { ...workingNot(3), id: "p_other" };
    loadProject(other, { fit: false });
    expect(loadStored(original.id)).toEqual(original);
    const failure = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Unavailable storage");
    });
    vi.advanceTimersByTime(400);
    expect(loadStored(other.id)).toBeNull();
    failure.mockRestore();
    editor.set({ selection: ["a"] });
    vi.advanceTimersByTime(400);
    expect(loadStored(other.id)).toEqual(other);
    expect(loadStored(original.id)).toEqual(original);
  });

  it("persists a sandbox as a standalone design even while its in-memory level is active", () => {
    const project = { ...workingNot(), id: "p_sandbox", sandbox: true, workshop: true };
    expect(saveProject(project)).toBe(true);
    const saved = loadStored(project.id)!;
    expect(saved.sandbox).toBe(true);
    expect(saved.levelId).toBeUndefined();
    expect(saved.workshop).toBeUndefined();
    expect(project.levelId).toBe("not");
    expect(project.workshop).toBe(true);
    const e = new Engine();
    e.compile(saved, saved.main);
    expect(e.stats().gates).toBe(1);
  });
});
