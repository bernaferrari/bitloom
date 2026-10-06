import { beforeEach, describe, expect, it } from "vitest";
import { createBoardCrossingExample, createEmptyProject } from "@signal-foundry/project-model";
import { createPhysicalBoardPersistence } from "./physicalBoardPersistence";
import { loadProject, saveProject } from "../lib/projectStore";

const memory = new Map<string, string>();
beforeEach(() => {
  memory.clear();
  Object.defineProperty(globalThis, "localStorage", { configurable: true,
    value: { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => memory.set(key, value) } });
});
describe("physical board project persistence", () => {
  it("preserves newly saved circuits and unrelated boards and rejects stale overwrites", () => {
    let live = createEmptyProject(); saveProject(live);
    const saved = { ...live, name: "Recent project name", metadata: { ...live.metadata, note: "recent" } };
    saveProject(saved);
    const board = createBoardCrossingExample();
    const save = createPhysicalBoardPersistence(() => live, (next) => { live = next; }, () => true);
    expect(save(board, undefined)).toBe(true);
    expect(loadProject(live.id)?.name).toBe("Recent project name");
    expect(loadProject(live.id)?.metadata.note).toBe("recent");
    const changed = { ...board, name: "Changed externally" };
    saveProject({ ...live, boards: [changed] });
    expect(save({ ...board, name: "Stale edit" }, board)).toBe(false);
    expect(loadProject(live.id)?.boards?.[0]?.name).toBe("Changed externally");
  });
  it("does not save or publish when mutation access is denied", () => {
    const project = createEmptyProject(); saveProject(project); let publishes = 0;
    const save = createPhysicalBoardPersistence(() => project, () => { publishes++; }, () => false);
    expect(save(createBoardCrossingExample(), undefined)).toBe(false);
    expect(publishes).toBe(0); expect(loadProject(project.id)?.boards).toBeUndefined();
  });
});
