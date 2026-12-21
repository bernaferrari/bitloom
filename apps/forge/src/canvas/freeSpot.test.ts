import { describe, expect, it } from "vitest";
import type { Circuit, Part, Project } from "../model/types";
import { partBounds } from "../model/geometry";
import { activeCircuit, beginGesture, editor, endGesture, live, loadProject, undo } from "../state/editor";
import { boxesOverlap, clearOffset, nearestFreeSpot, overlappingParts, settleDrop } from "./freeSpot";

const part = (id: string, kind: string, x: number, y: number, locked = false): Part => ({ id, kind, x, y, rot: 0, props: {}, ...(locked ? { locked } : {}) });
const board = (parts: Part[]): Project => ({ id: "free", name: "Free", main: "m", updatedAt: 0, circuits: { m: { id: "m", name: "Main", parts, wires: [], notes: [] } } });

describe("free spots", () => {
  it("keeps facing pins visibly separate when the first reusable chip is dragged against a NAND", () => {
    const project = { ...board([part("g", "nand", 0, 0), part("n", "not", 10, 0)]), levelId: "and" };
    const before = project.circuits.m!;
    const after = { ...before, parts: [before.parts[0]!, { ...before.parts[1]!, x: 5 }] };
    const offset = settleDrop(before, after, project);
    expect(offset?.dx).toBe(3);
    expect(offset?.dy).toBe(0);
  });

  it("keeps a clear spot and otherwise finds the nearest one with a one-cell gap", () => {
    expect(nearestFreeSpot(20, 20, { w: 4, h: 4 }, [{ x: 0, y: 0, w: 4, h: 4 }])).toEqual({ x: 20, y: 20 });
    const spot = nearestFreeSpot(0, 0, { w: 4, h: 4 }, [{ x: 0, y: 0, w: 4, h: 4 }]);
    expect(boxesOverlap({ ...spot, w: 4, h: 4 }, { x: -1, y: -1, w: 6, h: 6 })).toBe(false);
    expect(Math.abs(spot.x) + Math.abs(spot.y)).toBe(5);
  });

  it("moves a pasted block as one, only when it would land on something", () => {
    expect(clearOffset([{ x: 10, y: 0, w: 2, h: 2 }], [{ x: 0, y: 0, w: 4, h: 4 }])).toEqual({ dx: 0, dy: 0 });
    const { dx, dy } = clearOffset([{ x: 2, y: 2, w: 4, h: 4 }, { x: 2, y: 8, w: 4, h: 2 }], [{ x: 0, y: 0, w: 4, h: 4 }]);
    expect(dx || dy).toBeTruthy();
    expect(boxesOverlap({ x: 2 + dx, y: 2 + dy, w: 4, h: 8 }, { x: 0, y: 0, w: 4, h: 4 })).toBe(false);
  });

  it("flags overlapping bodies but not ones that only touch, nor fixtures a level placed", () => {
    const project = board([part("a", "and", 0, 0), part("b", "and", 2, 1), part("c", "and", 40, 0), part("l1", "and", 80, 0, true), part("l2", "and", 81, 0, true)]);
    const c = project.circuits.m!;
    const touching = partBounds(c.parts[0]!, project).w;
    const ids = overlappingParts({ ...c, parts: [...c.parts, part("t", "and", 40 + touching, 0)] }, project);
    expect([...ids].sort()).toEqual(["a", "b"]);
  });
});

describe("dropping a dragged part", () => {
  const drop = (before: Circuit, after: Circuit, project: Project) => settleDrop(before, after, project);
  it("leaves a drag that only grazes a neighbour exactly where it was put", () => {
    const project = board([part("a", "and", 0, 0), part("b", "and", 30, 0)]);
    const before = project.circuits.m!;
    const width = partBounds(before.parts[0]!, project).w;
    const after = { ...before, parts: [before.parts[0]!, { ...before.parts[1]!, x: width - 1, y: 1 }] };
    expect(drop(before, after, project)).toBeNull();
  });

  it("slides a part let go right on top of another to the nearest clear spot, in the same undo step", () => {
    loadProject(board([part("a", "and", 0, 0), part("b", "and", 30, 0)]), { fit: false });
    beginGesture();
    live((c) => ({ ...c, parts: c.parts.map((p) => (p.id === "b" ? { ...p, x: 1, y: 0 } : p)) }));
    endGesture();
    const project = editor.get().project;
    const [a, b] = activeCircuit().parts.map((p) => partBounds(p, project));
    expect(boxesOverlap(a!, b!)).toBe(false);
    undo();
    expect(activeCircuit().parts.find((p) => p.id === "b")).toMatchObject({ x: 30, y: 0 });
  });
});
