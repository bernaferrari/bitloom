// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addPart, commit, editor, emptyProject, loadProject, undo } from "./editor";
import { openStarter } from "./starter";
import { deleteProject, flushPendingSave, listProjects, loadStored, saveDraft, saveProject } from "./storage";
import { newPath } from "../campaign/hardware";

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
});

afterEach(() => {
  editor.set({ screen: "home" });
  localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("circuit recovery", () => {
  it("retains the last guided edit across navigation if the fallback store fills up", () => {
    const p = newPath();
    saveDraft(p);
    const full = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Full"); });
    editor.set({ screen: "campaign" });
    for (const count of [1, 2]) {
      saveDraft({ ...p, computerPath: { ...p.computerPath, hints: { not: count } } });
    }
    editor.set({ screen: "course" });
    expect(flushPendingSave()).toBe(false);
    expect(loadStored(p.id)?.computerPath?.hints.not).toBe(2);
    full.mockRestore();
    expect(flushPendingSave()).toBe(true);
    expect(JSON.parse(localStorage.getItem(`forge:project:${p.id}`)!).computerPath.hints.not).toBe(2);
  });

  it("retries a failed save after switching boards and keeps the latest revision available", () => {
    const first = emptyProject("Original");
    loadProject(first, { fit: false });
    addPart("not", 3, 1);
    const failure = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Full"); });
    loadProject(emptyProject("Next"), { fit: false });
    expect(flushPendingSave()).toBe(false);
    expect(listProjects().map((p) => p.id)).toEqual([first.id]);
    expect(loadStored(first.id)?.circuits[first.main]?.parts).toHaveLength(1);
    failure.mockRestore();
    expect(flushPendingSave()).toBe(true);
    expect(JSON.parse(localStorage.getItem(`forge:project:${first.id}`)!).circuits[first.main].parts).toHaveLength(1);
  });

  it("never resurrects a deleted draft during a later retry", () => {
    const first = emptyProject();
    loadProject(first, { fit: false });
    addPart("not", 1, 2);
    const failure = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Full"); });
    editor.set({ screen: "home" });
    failure.mockRestore();
    deleteProject(first.id);
    expect(flushPendingSave()).toBe(true);
    expect(loadStored(first.id)).toBeNull();
  });

  it("opens with a damaged project list and preserves the usable entries", () => {
    localStorage.setItem("forge:projects", "{}");
    expect(listProjects()).toEqual([]);
    localStorage.setItem("forge:projects", '[null,{"id":"older"}]');
    saveProject(emptyProject("New board"));
    expect(listProjects()).toHaveLength(2);
  });

  it("persists undo back to an example after the first edit has been saved", () => {
    openStarter();
    const original = editor.get().project;
    commit((c) => ({ ...c, wires: [] }));
    expect(flushPendingSave()).toBe(true);
    expect(loadStored(original.id)?.circuits[original.main]?.wires).toHaveLength(0);
    undo();
    editor.set({ screen: "home" });
    expect(loadStored(original.id)?.circuits).toEqual(original.circuits);
  });

  it("keeps an example temporary if the edit is undone before autosave", () => {
    openStarter();
    addPart("not", 0, 0);
    undo();
    expect(flushPendingSave()).toBe(true);
    expect(listProjects()).toEqual([]);
  });

  it("saves a deliberate clear of a reopened circuit even before the first debounce", () => {
    const project = emptyProject("Working board");
    loadProject(project, { fit: false });
    expect(flushPendingSave()).toBe(true);
    expect(listProjects()).toEqual([]);
    addPart("switch", 0, 0);
    saveProject(editor.get().project);
    loadProject(loadStored(project.id)!, { fit: false });
    commit((c) => ({ ...c, parts: [] }));
    expect(flushPendingSave()).toBe(true);
    expect(loadStored(project.id)?.circuits[project.main]?.parts).toEqual([]);
  });

  it("continues saving when the user pans or selects without changing the document", () => {
    const project = emptyProject();
    loadProject(project, { fit: false });
    addPart("switch", 0, 0);
    for (let i = 0; i < 5; i++) {
      vi.advanceTimersByTime(100);
      editor.set({ camera: { x: i, y: 0, zoom: 1 } });
    }
    expect(loadStored(project.id)?.circuits[project.main]?.parts).toHaveLength(1);
  });
});
