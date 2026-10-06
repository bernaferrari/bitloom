import { describe, expect, it } from "vitest";
import { createBoardCrossingExample, inspectBoard, type BoardDocument } from "@signal-foundry/project-model";
import { assistBoardRoute, boardRouteCandidate, boardRouteProblems, changeBoardRouteLayer, commitBoardRoute, extendBoardRoute, type BoardRouteDraft } from "./boardRouting";
import { createBoardSession } from "./boardSession";

const unrouted = () => {
  const board = createBoardCrossingExample();
  return { ...board, tracks: board.tracks.filter((track) => track.netId !== "east-west"), vias: [] };
};
const start = (): BoardRouteDraft => ({ id: "test", netId: "east-west", layerId: "top", points: [{ x: 4, y: 14 }], tracks: [], vias: [], widthMm: 0.3 });

describe("physical board routing", () => {
  it("rejects a short at a same-layer crossing instead of changing the net", () => {
    const board = unrouted(), draft = extendBoardRoute(start(), { x: 36, y: 14 });
    expect(boardRouteProblems(board, draft).length).toBeGreaterThan(0);
    expect(commitBoardRoute(board, draft)).toBeNull();
    expect(board.tracks).toHaveLength(1);
  });
  it("connects a manual underpass through two explicit plated vias and preserves the other net", () => {
    const board = unrouted();
    let draft = changeBoardRouteLayer(extendBoardRoute(start(), { x: 16, y: 14 }), "bottom");
    draft = changeBoardRouteLayer(extendBoardRoute(draft, { x: 24, y: 14 }), "top");
    draft = extendBoardRoute(draft, { x: 36, y: 14 });
    expect(boardRouteProblems(board, draft)).toEqual([]);
    const next = commitBoardRoute(board, draft)!;
    expect(next.vias).toHaveLength(2); expect(next.tracks).toHaveLength(4);
    expect(next.vias.every((via) => via.netId === "east-west")).toBe(true);
    expect(inspectBoard(next).connectivity.map((net) => net.connected)).toEqual([true, true]);
    expect(inspectBoard(next).issues).toEqual([]);
    expect(next.tracks[0]).toBe(board.tracks[0]);
  });
  it("keeps assisted previews transient, applies the entire route once, and restores with undo/redo", () => {
    const board = unrouted(), assisted = assistBoardRoute(board, "east-west", "top")!;
    expect(assisted).not.toBeNull(); expect(board.vias).toHaveLength(0);
    const candidate = boardRouteCandidate(board, assisted);
    expect(candidate.vias).toHaveLength(2); expect(board.vias).toHaveLength(0);
    let saved: BoardDocument = board; let saves = 0;
    const session = createBoardSession(board, (next, expected) => {
      expect(expected).toBe(saved); saved = next!; saves++; return true;
    }, () => true);
    const applied = commitBoardRoute(board, assisted)!;
    expect(session.commit(applied)).toBe(true); expect(saves).toBe(1);
    expect(session.undo()).toBe(true); expect(session.board()).toEqual(board);
    expect(session.redo()).toBe(true); expect(session.board()).toEqual(applied);
    expect(inspectBoard(saved).connectivity.every((net) => net.connected)).toBe(true);
  });
  it("does not mutate history or board on denied, stale, or failed persistence", () => {
    const board = unrouted(), next = commitBoardRoute(board, assistBoardRoute(board, "east-west", "top")!)!;
    const denied = createBoardSession(board, () => { throw new Error("should not save"); }, () => false);
    expect(denied.commit(next)).toBe(false); expect(denied.board()).toBe(board);
    for (const save of [() => false, () => { throw new Error("quota"); }]) {
      const session = createBoardSession(board, save, () => true);
      expect(session.commit(next)).toBe(false); expect(session.canUndo()).toBe(false);
      expect(session.board()).toBe(board); expect(session.error()).toBe(true);
    }
  });
  it("refuses a layer transition outside the explicit stackup", () => {
    const draft = changeBoardRouteLayer(extendBoardRoute(start(), { x: 16, y: 14 }), "fictional");
    expect(boardRouteProblems(unrouted(), draft).length).toBeGreaterThan(0);
    expect(commitBoardRoute(unrouted(), draft)).toBeNull();
  });

  it("does not save a zero-length click or a route returning to its starting pin", () => {
    const board = unrouted();
    expect(commitBoardRoute(board, start())).toBeNull();
    expect(extendBoardRoute(start(), start().points[0]!).points).toEqual(start().points);
    const returned = extendBoardRoute(extendBoardRoute(start(), { x: 8, y: 14 }), start().points[0]!);
    expect(commitBoardRoute(board, returned)).toBeNull();
    expect(board.vias).toEqual([]);
  });

  it("requires a real matching destination pad rather than saving a floating stub", () => {
    const board = unrouted();
    const stub = extendBoardRoute(start(), { x: 8, y: 14 });
    expect(boardRouteProblems(board, stub)).toEqual([]);
    expect(commitBoardRoute(board, stub)).toBeNull();
  });

  it("requires start and destination pins to exist on their actual routing copper plane", () => {
    const original = unrouted();
    const board: BoardDocument = { ...original, footprints: [{ ...original.footprints[0]!, pads: [{
      id: "pad-1", packagePin: "1", positionMm: { x: 0, y: 0 }, sizeMm: { x: 1.8, y: 1.8 }, shape: "circle", copperLayerIds: ["top"],
    }] }] };
    const wrongStart = extendBoardRoute({ ...start(), layerId: "bottom" }, { x: 36, y: 14 });
    expect(boardRouteProblems(board, wrongStart)).toEqual([]);
    expect(commitBoardRoute(board, wrongStart)).toBeNull();
    const wrongEnd = extendBoardRoute(changeBoardRouteLayer(extendBoardRoute(start(), { x: 16, y: 14 }), "bottom"), { x: 36, y: 14 });
    expect(boardRouteProblems(board, wrongEnd)).toEqual([]);
    expect(commitBoardRoute(board, wrongEnd)).toBeNull();
  });

  it("reverses an unextended layer toggle without leaving phantom vias or duplicate tracks", () => {
    const route = extendBoardRoute(start(), { x: 16, y: 14 });
    const down = changeBoardRouteLayer(route, "bottom");
    expect(down.vias).toHaveLength(1);
    const restored = changeBoardRouteLayer(down, "top");
    expect(restored).toEqual(route);
    expect(changeBoardRouteLayer(changeBoardRouteLayer(start(), "bottom"), "top")).toEqual(start());
  });

  it("coalesces successive layer choices at one point into one explicit span", () => {
    const original = extendBoardRoute(start(), { x: 16, y: 14 });
    const changed = changeBoardRouteLayer(changeBoardRouteLayer(original, "inner"), "bottom");
    expect(changed.vias).toHaveLength(1);
    expect(changed.vias[0]).toMatchObject({ startCopperLayerId: "top", endCopperLayerId: "bottom" });
    expect(changed.tracks).toHaveLength(1);
    expect(boardRouteProblems(unrouted(), changed)).toEqual([]);
  });

  it("keeps distinct transitions after copper has actually extended on another plane", () => {
    let route = changeBoardRouteLayer(extendBoardRoute(start(), { x: 16, y: 14 }), "bottom");
    route = changeBoardRouteLayer(extendBoardRoute(route, { x: 24, y: 14 }), "top");
    expect(route.vias).toHaveLength(2);
    expect(route.tracks.map((track) => track.copperLayerId)).toEqual(["top", "bottom"]);
    expect(commitBoardRoute(unrouted(), extendBoardRoute(route, { x: 36, y: 14 }))).not.toBeNull();
  });

  it("returns no assisted duplicate for an already connected net and tolerates empty draft actions", () => {
    expect(assistBoardRoute(createBoardCrossingExample(), "east-west", "top")).toBeNull();
    const empty = { ...start(), points: [] };
    expect(extendBoardRoute(empty, { x: 4, y: 14 })).toBe(empty);
    expect(changeBoardRouteLayer(empty, "bottom")).toBe(empty);
    expect(commitBoardRoute(unrouted(), empty)).toBeNull();
  });

  it("rejects mixed-net draft copper before it can become a saved route", () => {
    const route = changeBoardRouteLayer(extendBoardRoute(start(), { x: 16, y: 14 }), "bottom");
    const mixed = { ...route, vias: route.vias.map((via) => ({ ...via, netId: "north-south" })) };
    expect(boardRouteProblems(unrouted(), mixed)).toEqual(["All route copper must belong to the selected net"]);
    expect(commitBoardRoute(unrouted(), mixed)).toBeNull();
    expect(boardRouteProblems(unrouted(), { ...start(), netId: "missing" })).toEqual(["Choose a known board net"]);
  });
});
