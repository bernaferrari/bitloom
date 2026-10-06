import { describe, expect, it, vi } from "vitest";
import type { Scene } from "@signal-foundry/renderer";
import { buildSpatialGeometry, type SpatialScene } from "@signal-foundry/renderer/spatial";
import { createSpatialPartDrag, previewSpatialPartMoves } from "./spatialPartDrag";
import type { SpatialPartMove } from "./studioSpatialActions";
import { componentWorldPins, componentSize } from "./document/componentGeometry";
import { planConnectedComponentUpdate } from "./document/connectedMovement";
import type { YComponent, YWire, YJunction } from "@signal-foundry/collab";

function fixture(selected = true) {
  let allowed = true;
  let current: Scene = {
    gridSize: 8,
    components: [
      {
        id: "a",
        typeId: "C-INPUT",
        label: "A",
        x: 0,
        y: 0,
        width: 48,
        height: 40,
        layerId: "L1",
        selected,
        pins: [{ id: "y", x: 48, y: 20 }],
      },
      {
        id: "b",
        typeId: "C-OUTPUT",
        label: "Y",
        x: 180,
        y: 0,
        width: 48,
        height: 40,
        layerId: "L0",
        pins: [{ id: "a", x: 180, y: 20 }],
      },
    ],
    wires: [
      {
        id: "wire",
        points: [
          { x: 48, y: 20 },
          { x: 180, y: 20 },
        ],
      },
    ],
  };
  const original = JSON.stringify(current);
  const selectPart = vi.fn(),
    commit = vi.fn((_moves: readonly SpatialPartMove[]) => true),
    changed = vi.fn();
  const screenToPlane = vi.fn(
    (point: { x: number; y: number }, _layerId: string): { x: number; y: number } | null => point,
  );
  const drag = createSpatialPartDrag({
    getScene: () => current,
    canMovePart: (id) => allowed && id !== "locked",
    screenToPlane,
    selectPart,
    commit,
    changed,
  });
  const spatial = (): SpatialScene => ({
    ...current,
    layers: [
      { id: "L0", name: "Logic", z: 0 },
      { id: "L1", name: "Control", z: 100 },
    ],
    activeLayerId: "L0",
    wires: current.wires.map((wire) => ({
      ...wire,
      start: { componentId: "a", pinId: "y" },
      end: { componentId: "b", pinId: "a" },
    })),
  });
  return {
    drag,
    commit,
    selectPart,
    screenToPlane,
    original,
    current: () => current,
    spatial,
    update: (next: Scene) => {
      current = next;
    },
    allow: (next: boolean) => {
      allowed = next;
    },
  };
}

describe("spatial part drag transactions", () => {
  it("previews snapped motion on the part's own floor with attached copper and no document writes", () => {
    const app = fixture();
    expect(app.drag.begin(7, { x: 100, y: 100 }, "a")).toBe(true);
    app.drag.move(7, { x: 112, y: 89 });
    expect(app.drag.state()).toBe("moving");
    expect(app.drag.delta()).toEqual({ x: 16, y: -8 });
    expect(app.screenToPlane).toHaveBeenLastCalledWith({ x: 112, y: 89 }, "L1");
    const preview = app.drag.preview(app.spatial());
    expect(preview.components[0]).toMatchObject({
      x: 16,
      y: -8,
      pins: [{ id: "y", x: 64, y: 12 }],
    });
    expect(preview.wires[0]!.points).toEqual([
      { x: 64, y: 12 },
      { x: 122, y: 12 },
      { x: 122, y: 20 },
      { x: 180, y: 20 },
    ]);
    const route = buildSpatialGeometry(preview).routes[0]!;
    expect(route.points[0]).toEqual({ x: 64, y: 12, z: 114 });
    expect(route.points.at(-1)).toEqual({ x: 180, y: 20, z: 14 });
    expect(JSON.stringify(app.current())).toBe(app.original);
    expect(app.commit).not.toHaveBeenCalled();
    expect(app.drag.end(7)).toBe(true);
    expect(app.commit).toHaveBeenCalledOnce();
    expect(app.commit).toHaveBeenCalledWith([
      { componentId: "a", from: { x: 0, y: 0, layerId: "L1" }, to: { x: 16, y: -8 } },
    ]);
    expect(app.drag.state()).toBe("idle");
    expect(app.drag.end(7)).toBe(false);
  });

  it("preserves selected editable parts and stretches internal route terminals", () => {
    const app = fixture();
    app.update({
      ...app.current(),
      components: [
        app.current().components[0]!,
        { ...app.current().components[1]!, selected: true },
        { ...app.current().components[1]!, id: "locked", selected: true, locked: true },
      ],
    });
    app.drag.begin(1, { x: 0, y: 0 }, "a");
    app.drag.move(1, { x: 17, y: 10 });
    expect(app.selectPart).not.toHaveBeenCalled();
    const preview = app.drag.preview(app.spatial());
    expect(preview.components.map((part) => [part.id, part.x, part.y])).toEqual([
      ["a", 16, 8],
      ["b", 196, 8],
      ["locked", 180, 0],
    ]);
    expect(preview.wires[0]!.points).toEqual([
      { x: 64, y: 28 },
      { x: 196, y: 28 },
    ]);
    app.drag.end(1);
    expect(app.commit.mock.calls[0]![0].map((move) => move.componentId)).toEqual(["a", "b"]);
  });

  it("selects an unselected body once and treats subthreshold motion as a click", () => {
    const app = fixture(false);
    app.drag.begin(1, { x: 0, y: 0 }, "a");
    app.drag.move(1, { x: 3, y: 2 });
    expect(app.selectPart).toHaveBeenCalledWith("a");
    expect(app.drag.state()).toBe("pending");
    app.drag.end(1);
    expect(app.commit).not.toHaveBeenCalled();
    app.drag.begin(1, { x: 0, y: 0 }, "a");
    app.drag.move(1, { x: 8, y: 0 });
    app.drag.move(1, { x: 0, y: 0 });
    app.drag.end(1);
    expect(app.commit).not.toHaveBeenCalled();
  });

  it("cancels previews on permission loss, explicit cancellation and stale source poses", () => {
    for (const reason of ["permission", "cancel", "stale"] as const) {
      const app = fixture();
      app.drag.begin(1, { x: 0, y: 0 }, "a");
      app.drag.move(1, { x: 20, y: 10 });
      if (reason === "permission") {
        app.allow(false);
        app.drag.move(1, { x: 24, y: 12 });
      }
      if (reason === "cancel") app.drag.cancel();
      if (reason === "stale")
        app.drag.reconcile({
          ...app.current(),
          components: app.current().components.map((part) => ({ ...part, x: part.x + 1 })),
        });
      expect(app.drag.state()).toBe("idle");
      expect(app.drag.delta()).toBeNull();
      app.drag.end(1);
      expect(app.commit).not.toHaveBeenCalled();
    }
  });

  it("refuses protected parts, ignores foreign pointers and never commits a missing plane", () => {
    const app = fixture();
    app.allow(false);
    expect(app.drag.begin(1, { x: 0, y: 0 }, "a")).toBe(false);
    app.allow(true);
    app.drag.begin(1, { x: 0, y: 0 }, "a");
    app.drag.move(9, { x: 30, y: 20 });
    expect(app.drag.state()).toBe("pending");
    expect(app.drag.end(9)).toBe(false);
    app.screenToPlane.mockReturnValueOnce(null);
    app.drag.move(1, { x: 30, y: 20 });
    expect(app.drag.state()).toBe("idle");
    expect(app.commit).not.toHaveBeenCalled();
  });

  it.each([0, 90, 180, 270])(
    "matches shared command routes for a rotated %s° via, legacy terminal and fixed junction",
    (rotation) => {
      const parts = [
        { id: "via", typeId: "C-VIA", x: 0, y: 0, rotation, layerId: "L0" },
        { id: "sink", typeId: "C-OUTPUT", x: 180, y: 0, rotation: 0, layerId: "L0" },
      ] as YComponent[];
      const source = componentWorldPins(parts[0]!, {})[0]!,
        target = componentWorldPins(parts[1]!, {})[0]!;
      const route = [
        { x: source.x, y: source.y },
        { x: 90, y: source.y },
        { x: 90, y: target.y },
        { x: target.x, y: target.y },
      ];
      const scene: SpatialScene = {
        layers: [{ id: "L0", name: "Logic", z: 0 }],
        components: parts.map((part) => {
          const size = componentSize(part);
          return {
            ...part,
            label: part.id,
            width: size.w,
            height: size.h,
            pins: componentWorldPins(part, {}),
          };
        }),
        wires: [
          { id: "route", layerId: "L0", points: route },
          { id: "foreign", layerId: "L1", points: route },
        ],
      };
      const junctions = [{ id: "junction", x: 90, y: source.y, wireIds: ["route"] }] as YJunction[];
      let stored = scene.wires.map((wire) => ({
        ...wire,
        points: wire.points.flatMap((point) => [point.x, point.y]),
      })) as YWire[];
      const delta = { x: 16, y: 8 };
      const moves = parts.map((part) => ({
        componentId: part.id,
        from: { x: part.x, y: part.y, layerId: "L0" },
        to: { x: part.x + delta.x, y: part.y + delta.y },
      }));
      for (const move of moves) {
        const part = parts.find((part) => part.id === move.componentId)!;
        const updates = new Map(
          planConnectedComponentUpdate(part, move.to, stored, junctions, {}).map((update) => [
            String(update.id),
            update.fields,
          ]),
        );
        stored = stored.map((wire) => {
          const update = updates.get(String(wire.id));
          return update
            ? { ...wire, ...update, points: update.points.flatMap((point) => [point.x, point.y]) }
            : wire;
        });
      }
      const preview = previewSpatialPartMoves(scene, moves, delta, junctions);
      expect(
        preview.wires.map((wire) => wire.points.flatMap((point) => [point.x, point.y])),
      ).toEqual(stored.map((wire) => wire.points));
      expect(preview.wires[1]).toBe(scene.wires[1]);
      expect(preview.wires[0]!.start).toMatchObject({ componentId: "via", pinId: source.id });
      expect(preview.wires[0]!.end).toMatchObject({ componentId: "sink", pinId: target.id });
    },
  );

  it("indexes a thousand selected parts without sweeping every route for every part", () => {
    const count = 1000,
      delta = { x: 16, y: 8 };
    const components = Array.from({ length: count }, (_, index) => ({
      id: `part-${index}`,
      typeId: "C-NOT",
      label: "NOT",
      x: index * 100,
      y: 0,
      width: 40,
      height: 28,
      selected: true,
      pins: [
        { id: "a", dir: "in", x: index * 100, y: 14 },
        { id: "y", dir: "out", x: index * 100 + 40, y: 14 },
      ],
    }));
    let reads = 0;
    const wires = components.slice(0, -1).map((part, index) => {
      const points = [
        { x: part.x + 40, y: 14 },
        { x: part.x + 100, y: 14 },
      ];
      return {
        id: `wire-${index}`,
        start: { componentId: part.id, pinId: "y" },
        end: { componentId: components[index + 1]!.id, pinId: "a" },
        get points() {
          reads++;
          return points;
        },
      };
    });
    const preview = previewSpatialPartMoves(
      { components, wires, layers: [] },
      components.map((part) => ({
        componentId: part.id,
        from: { x: part.x, y: part.y },
        to: { x: part.x + 16, y: 8 },
      })),
      delta,
    );
    // Counts actual route reads, avoiding a machine-dependent timing threshold.
    expect(reads).toBeLessThan(count * 50);
    expect(preview.wires.at(-1)!.points.at(-1)).toEqual({ x: 99916, y: 22 });
    expect(preview.components[0]!.x).toBe(16);
  });
});
