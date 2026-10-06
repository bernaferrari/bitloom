import { describe, expect, it } from "vitest";
import { createBoardCrossingExample, type BoardDocument } from "@signal-foundry/project-model";
import { createBoardSession } from "./boardSession";

describe("physical board edit history", () => {
  it("undoes board creation to absence and redoes the exact created board", () => {
    let stored: BoardDocument | undefined;
    const transitions: (BoardDocument | undefined)[] = [];
    const session = createBoardSession(undefined, (next, expected) => {
      expect(expected).toBe(stored); stored = next; transitions.push(next); return true;
    }, () => true);
    const board = createBoardCrossingExample();
    expect(session.commit(board)).toBe(true); expect(session.canUndo()).toBe(true);
    expect(session.undo()).toBe(true); expect(session.board()).toBeUndefined();
    expect(session.canUndo()).toBe(false); expect(session.canRedo()).toBe(true);
    expect(session.redo()).toBe(true); expect(session.board()).toBe(board);
    expect(transitions).toEqual([board, undefined, board]);
  });

  it("retains board and history when an undo/redo save fails or permission is revoked", () => {
    const original = createBoardCrossingExample(), edited = { ...original, name: "Edited" };
    let allowed = true, succeeds = true, saves = 0;
    const session = createBoardSession(original, () => { saves++; return succeeds; }, () => allowed);
    expect(session.commit(edited)).toBe(true);
    succeeds = false;
    expect(session.undo()).toBe(false); expect(session.board()).toBe(edited);
    expect(session.canUndo()).toBe(true); expect(session.canRedo()).toBe(false);
    expect(session.error()).toBe(true);
    succeeds = true; allowed = false;
    expect(session.undo()).toBe(false); expect(saves).toBe(2);
    allowed = true;
    expect(session.undo()).toBe(true); expect(session.error()).toBe(false);
    succeeds = false;
    expect(session.redo()).toBe(false); expect(session.board()).toBe(original);
    expect(session.canRedo()).toBe(true);
    succeeds = true;
    expect(session.redo()).toBe(true); expect(session.board()).toBe(edited);
  });

  it("does not create history for unchanged or structurally invalid documents", () => {
    const board = createBoardCrossingExample(); let saves = 0;
    const session = createBoardSession(board, () => { saves++; return true; }, () => true);
    expect(session.commit({ ...board })).toBe(false);
    expect(session.commit({ ...board, units: "px" as "mm" })).toBe(false);
    expect(saves).toBe(0); expect(session.canUndo()).toBe(false);
    expect(session.board()).toBe(board);
  });

  it("clears abandoned redo only after another edit is successfully persisted", () => {
    const board = createBoardCrossingExample(); let success = true;
    const session = createBoardSession(board, () => success, () => true);
    expect(session.commit({ ...board, name: "First" })).toBe(true);
    expect(session.undo()).toBe(true); expect(session.canRedo()).toBe(true);
    success = false;
    expect(session.commit({ ...board, name: "Second" })).toBe(false); expect(session.canRedo()).toBe(true);
    success = true;
    expect(session.commit({ ...board, name: "Second" })).toBe(true); expect(session.canRedo()).toBe(false);
  });
});
