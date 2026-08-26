import { describe, expect, it } from "vitest";
import {
  LocalAwareness,
  defaultAwarenessState,
  listRemoteCursors,
  listRemoteCursorsInViewport,
  listRemoteSelections,
  projectRemoteSelectionAnchors,
  projectWorldToViewport,
  worldFromViewport,
} from "./awareness";

describe("LocalAwareness", () => {
  it("tracks local cursor and ignores self in remote list", () => {
    const a = new LocalAwareness();
    const me = defaultAwarenessState("Ada");
    a.setLocalStateField("user", me.user);
    a.setLocalStateField("cursor", { x: 10, y: 20 });
    expect(listRemoteCursors(a)).toHaveLength(0);
    a.applyRemote(99, {
      user: { id: "b", name: "Bob", color: "#fff" },
      cursor: { x: 1, y: 2 },
    });
    const remotes = listRemoteCursors(a);
    expect(remotes).toHaveLength(1);
    expect(remotes[0]?.name).toBe("Bob");
    a.clearRemoteStates();
    expect(listRemoteCursors(a)).toHaveLength(0);
    expect(a.getStates().has(a.clientID)).toBe(true);
  });

  it("projects remote world cursors through the local camera so zoom/pan move the viewport point", () => {
    const awareness = new LocalAwareness();
    awareness.applyRemote(7, {
      user: { id: "b", name: "Bob", color: "#fff" },
      cursor: { x: 100, y: 40 },
      viewport: null,
      selection: ["c1"],
    });
    const identity = listRemoteCursorsInViewport(awareness, { x: 0, y: 0, zoom: 1 });
    const zoomed = listRemoteCursorsInViewport(awareness, { x: 0, y: 0, zoom: 2 });
    const panned = listRemoteCursorsInViewport(awareness, { x: 20, y: 10, zoom: 1 });

    expect(identity[0]).toMatchObject({ x: 100, y: 40, name: "Bob" });
    expect(zoomed[0]).toMatchObject({ x: 200, y: 80 });
    expect(panned[0]).toMatchObject({ x: 80, y: 30 });
    expect(worldFromViewport(zoomed[0]!, { x: 0, y: 0, zoom: 2 })).toEqual({ x: 100, y: 40 });
  });

  it("converts a remote viewport-space cursor into local viewport coordinates", () => {
    const awareness = new LocalAwareness();
    awareness.applyRemote(8, {
      user: { id: "c", name: "Cara", color: "#0f0" },
      cursor: { x: 50, y: 10 },
      viewport: { x: 20, y: 4, zoom: 2 },
      selection: [],
    });
    const local = listRemoteCursorsInViewport(awareness, { x: 0, y: 0, zoom: 1 });
    expect(local[0]).toMatchObject({ x: 45, y: 9, name: "Cara" });
  });

  it("keeps remote selection ids stable across camera changes and projects their world anchors", () => {
    const awareness = new LocalAwareness();
    awareness.applyRemote(9, {
      user: { id: "d", name: "Dee", color: "#00f" },
      cursor: null,
      viewport: { x: 0, y: 0, zoom: 1 },
      selection: ["gate-a", "gate-b"],
    });
    const before = listRemoteSelections(awareness);
    const afterZoom = listRemoteSelections(awareness);
    expect(before).toEqual([{ clientID: 9, selection: ["gate-a", "gate-b"] }]);
    expect(afterZoom).toEqual(before);

    const anchors = projectRemoteSelectionAnchors(
      before[0]!.selection,
      { "gate-a": { x: 10, y: 0 }, "gate-b": { x: 30, y: 20 } },
      { x: 0, y: 0, zoom: 2 },
    );
    expect(anchors).toEqual([
      { id: "gate-a", x: 20, y: 0 },
      { id: "gate-b", x: 60, y: 40 },
    ]);
    expect(projectWorldToViewport({ x: 10, y: 0 }, { x: 0, y: 0, zoom: 2 })).toEqual({
      x: 20,
      y: 0,
    });
  });
});
