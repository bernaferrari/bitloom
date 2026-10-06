import { beforeEach, describe, expect, it } from "vitest";
import { createBoardCrossingExample, createEmptyProject, serializeCanonical, type ProjectDocument } from "@signal-foundry/project-model";
import { createPhysicalBoardPersistence } from "./physicalBoardPersistence";
import { loadProject, saveProject } from "../lib/projectStore";
import { createBoardSession } from "./boardSession";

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

  it("preserves board ordering, unrelated boards and newly saved circuit bodies", () => {
    const first = createBoardCrossingExample(), other = { ...first, id: "other", name: "Other" };
    let live = { ...createEmptyProject(), boards: [first, other] };
    saveProject(live);
    const circuitId = live.activeCircuitId!;
    const latest: ProjectDocument = { ...live, circuitDocuments: { ...live.circuitDocuments,
      [circuitId]: { ...live.circuitDocuments[circuitId]!, name: "Most recent circuit body" } } };
    saveProject(latest);
    const save = createPhysicalBoardPersistence(() => live, (next) => { live = next as typeof live; }, () => true);
    expect(save({ ...first, name: "First edited" }, first)).toBe(true);
    expect(loadProject(live.id)?.boards?.map((board) => board.id)).toEqual([first.id, other.id]);
    expect(loadProject(live.id)?.boards?.[1]).toEqual(other);
    expect(loadProject(live.id)?.circuitDocuments[circuitId]?.name).toBe("Most recent circuit body");
  });

  it("compares semantic board content without mistaking canonical key/order changes for stale edits", () => {
    const board = createBoardCrossingExample();
    const project = { ...createEmptyProject(), boards: [board] };
    saveProject(project);
    const reordered = JSON.parse(serializeCanonical(project)).boards[0] as typeof board;
    expect(Object.keys(reordered)).not.toEqual(Object.keys(board));
    const save = createPhysicalBoardPersistence(() => project, () => {}, () => true);
    expect(save({ ...board, name: "Renamed" }, reordered)).toBe(true);
    expect(loadProject(project.id)?.boards?.[0]?.name).toBe("Renamed");
  });

  it("persists creation undo/redo without deleting another board or changing its order", () => {
    const existing = { ...createBoardCrossingExample(), id: "existing" };
    let live: ProjectDocument = { ...createEmptyProject(), boards: [existing] };
    saveProject(live);
    const adapter = createPhysicalBoardPersistence(() => live, (next) => { live = next; }, () => true);
    const session = createBoardSession(undefined, adapter, () => true);
    const created = createBoardCrossingExample();
    expect(session.commit(created)).toBe(true);
    expect(live.boards?.map((board) => board.id)).toEqual([existing.id, created.id]);
    expect(session.undo()).toBe(true); expect(loadProject(live.id)?.boards).toEqual([existing]);
    expect(session.redo()).toBe(true);
    expect(loadProject(live.id)?.boards?.map((board) => board.id)).toEqual([existing.id, created.id]);
  });

  it("rejects missing storage, deleted projects and corrupt backups instead of overwriting them", () => {
    const project = createEmptyProject(); let publishes = 0;
    const save = createPhysicalBoardPersistence(() => project, () => { publishes++; }, () => true);
    expect(save(createBoardCrossingExample(), undefined)).toBe(false);
    memory.set("circuit-studio.m0.projects", "broken backup {");
    expect(save(createBoardCrossingExample(), undefined)).toBe(false);
    expect(memory.get("circuit-studio.m0.projects")).toBe("broken backup {");
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: undefined });
    expect(save(createBoardCrossingExample(), undefined)).toBe(false);
    expect(publishes).toBe(0);
  });

  it("rejects invalid logical mappings, malformed stored projects and wrong board identities", () => {
    const project = createEmptyProject(), board = createBoardCrossingExample();
    saveProject(project); let publishes = 0;
    const save = createPhysicalBoardPersistence(() => project, () => { publishes++; }, () => true);
    const invalid = { ...board, devices: [{ ...board.devices[0]!, pinBindings: [{
      circuitId: project.activeCircuitId!, componentId: "missing", portId: "Y", packagePin: "1",
    }] }] };
    expect(save(invalid, undefined)).toBe(false);
    expect(save({ ...board, id: "different" }, board)).toBe(false);
    expect(loadProject(project.id)?.boards).toBeUndefined();
    saveProject({ ...project, boards: "invalid" as unknown as typeof project.boards });
    expect(save(board, undefined)).toBe(false);
    expect(publishes).toBe(0);
  });

  it("keeps saved data, session history and published project intact when storage is full", () => {
    const project = createEmptyProject(), board = createBoardCrossingExample();
    saveProject(project); let publishes = 0;
    const before = memory.get("circuit-studio.m0.projects");
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: () => { throw new Error("Storage quota exceeded"); },
    } });
    const adapter = createPhysicalBoardPersistence(() => project, () => { publishes++; }, () => true);
    const session = createBoardSession(undefined, adapter, () => true);
    expect(session.commit(board)).toBe(false);
    expect(session.board()).toBeUndefined(); expect(session.canUndo()).toBe(false); expect(session.error()).toBe(true);
    expect(memory.get("circuit-studio.m0.projects")).toBe(before); expect(publishes).toBe(0);
  });

  it("does not apply an old board session to a different or incorrectly keyed project", () => {
    const board = createBoardCrossingExample();
    const first = { ...createEmptyProject({ random: () => 0.1 }), boards: [board] };
    const second = { ...createEmptyProject({ random: () => 0.2 }), boards: [board] };
    saveProject(first); saveProject(second);
    let live: ProjectDocument = first, publishes = 0;
    const save = createPhysicalBoardPersistence(() => live, () => { publishes++; }, () => true);
    live = second;
    expect(save({ ...board, name: "Old session edit" }, board)).toBe(false);
    expect(loadProject(second.id)?.boards?.[0]?.name).toBe(board.name);
    live = first;
    memory.set("circuit-studio.m0.projects", JSON.stringify({ [first.id]: second }));
    expect(save({ ...board, name: "Incorrect owner" }, board)).toBe(false);
    expect(publishes).toBe(0);
  });
});
