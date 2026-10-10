import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { DROP_FALL, DROP_SETTLE, canConnect, dropPose, nearestPin, overlaps, pinsOf, previewRoute, rectUnder, rectsInBox, wireUnder, type PinPick } from "./build3d";
import { Batches } from "./three-util";
import type { Circuit, Project } from "../model/types";

const pin = (part: string, id: string, dir: "in" | "out", x: number, y: number, dx = dir === "out" ? 1 : -1): PinPick => ({ part, pin: id, dir, width: 1, x, y, dx, dy: 0 });

describe("3D build: pins and wiring", () => {
  const project: Project = {
    id: "p",
    name: "t",
    main: "c",
    updatedAt: 0,
    circuits: {
      c: {
        id: "c",
        name: "Main",
        notes: [],
        wires: [],
        parts: [
          { id: "a", kind: "nand", x: 0, y: 0, rot: 0, props: {} },
          { id: "b", kind: "nand", x: 10, y: 0, rot: 0, props: {} },
        ],
      } as Circuit,
    },
  };

  it("lists every placed pin with its outward direction", () => {
    const pins = pinsOf(project.circuits.c!, project);
    const outA = pins.find((p) => p.part === "a" && p.dir === "out")!;
    expect(outA.dx).toBe(1);
    expect(pins.filter((p) => p.part === "b" && p.dir === "in").every((p) => p.dx === -1)).toBe(true);
  });

  it("only connects opposite directions on different parts (like the 2D editor)", () => {
    const from = pin("a", "o", "out", 5, 2);
    expect(canConnect(from, pin("b", "i0", "in", 10, 1))).toBe(true);
    expect(canConnect(from, pin("a", "i0", "in", 0, 1))).toBe(false);
    expect(canConnect(from, pin("b", "o", "out", 15, 2))).toBe(false);
  });

  it("finds the nearest accepted pin within tolerance", () => {
    const pins = [pin("a", "o", "out", 5, 2), pin("b", "i0", "in", 10, 1), pin("b", "i1", "in", 10, 3)];
    expect(nearestPin(pins, 10.2, 2.6, 1)?.pin).toBe("i1");
    expect(nearestPin(pins, 20, 20, 1)).toBeNull();
    expect(nearestPin(pins, 5.1, 2, 1, (p) => p.dir === "in")).toBeNull();
  });

  it("routes the belt preview pin-to-pin and pin-to-cursor", () => {
    const a = pin("a", "o", "out", 5, 2);
    const b = pin("b", "i0", "in", 10, 1);
    const r = previewRoute(a, b, { x: 0, y: 0 });
    expect(r[0]).toEqual({ x: 5, y: 2 });
    expect(r[r.length - 1]).toEqual({ x: 10, y: 1 });
    // dragging backwards from an input still draws output → input order on screen
    const back = previewRoute(b, a, { x: 0, y: 0 });
    expect(back[0]).toEqual({ x: 10, y: 1 });
    expect(back[back.length - 1]).toEqual({ x: 5, y: 2 });
    const free = previewRoute(a, null, { x: 9.3, y: 6.1 });
    expect(free[free.length - 1]).toEqual({ x: 9.5, y: 6 });
  });
});

describe("3D build: footprints", () => {
  const rects = [
    { id: "big", x0: 0, y0: 0, x1: 10, y1: 10 },
    { id: "small", x0: 2, y0: 2, x1: 4, y1: 4 },
  ];
  it("picks the smallest footprint under the cursor", () => {
    expect(rectUnder(rects, 3, 3)).toBe("small");
    expect(rectUnder(rects, 8, 8)).toBe("big");
    expect(rectUnder(rects, 20, 20)).toBeNull();
  });
  it("box-selects in any drag direction", () => {
    expect(rectsInBox(rects, 5, 5, 1, 1).sort()).toEqual(["big", "small"]);
    expect(rectsInBox(rects, 11, 11, 12, 12)).toEqual([]);
  });
  it("blocks overlapping placements but allows touching edges", () => {
    expect(overlaps(rects, 9, 9, 2, 2)).toBe(true);
    expect(overlaps(rects, 10, 0, 2, 2)).toBe(false);
    expect(overlaps(rects, 9, 9, 2, 2, new Set(["big"]))).toBe(false);
  });
  it("finds belts near a point", () => {
    const routes = new Map([["w", [{ x: 0, y: 0 }, { x: 10, y: 0 }]]]);
    expect(wireUnder(routes, 5, 0.2, 0.5)).toBe("w");
    expect(wireUnder(routes, 5, 2, 0.5)).toBeNull();
  });
});

describe("3D build: drop animation", () => {
  it("falls stretched, squashes on impact, settles to rest", () => {
    const start = dropPose(0);
    expect(start.y).toBeGreaterThan(0.4);
    expect(start.sy).toBeGreaterThan(1);
    const hit = dropPose(DROP_FALL + 1);
    expect(hit.impact).toBe(true);
    expect(hit.y).toBe(0);
    expect(hit.sy).toBeLessThan(0.8);
    const end = dropPose(DROP_FALL + DROP_SETTLE + 1);
    expect(end.done).toBe(true);
    expect(end.sy).toBeCloseTo(1, 5);
  });
});

describe("live instanced batches", () => {
  const make = () => ({ geo: new THREE.BoxGeometry(1, 1, 1), mat: new THREE.MeshBasicMaterial() });
  const at = (x: number) => new THREE.Matrix4().makeTranslation(x, 0, 0);
  const I = new THREE.Matrix4();
  const xOf = (m: THREE.InstancedMesh, i: number) => {
    const t = new THREE.Matrix4();
    m.getMatrixAt(i, t);
    return new THREE.Vector3().setFromMatrixPosition(t).x;
  };

  it("adds after finalize, frees slots on removal and reuses them", () => {
    const b = new Batches();
    const root = new THREE.Group();
    b.add("box", make, at(1), I, 0xffffff, 0, 0, "p1");
    b.add("box", make, at(2), I, 0xffffff, 0, 0, "p2");
    b.finalize(root);
    const batch = b.map.get("box")!;
    expect(batch.mesh!.count).toBe(2);
    b.removePart("p1");
    expect(batch.free).toEqual([0]);
    const [, i] = b.add("box", make, at(7), I, 0xff0000, 0, 0, "p3");
    expect(i).toBe(0); // reused the freed slot
    expect(xOf(batch.mesh!, 0)).toBeCloseTo(7);
    expect(b.byPart.has("p1")).toBe(false);
  });

  it("grows its buffers without losing instances", () => {
    const b = new Batches();
    const root = new THREE.Group();
    b.add("box", make, at(0), I, 0xffffff, 0, 0, "p0");
    b.finalize(root);
    const batch = b.map.get("box")!;
    const cap = batch.capacity;
    for (let k = 1; k <= cap + 3; k++) b.add("box", make, at(k), I, 0xffffff, 0, 0, `p${k}`);
    expect(batch.capacity).toBeGreaterThan(cap);
    expect(batch.mesh!.count).toBe(cap + 4);
    expect(xOf(batch.mesh!, 0)).toBeCloseTo(0);
    expect(xOf(batch.mesh!, cap + 3)).toBeCloseTo(cap + 3);
    // the grown mesh replaced the old one in the scene
    expect(root.children.filter((c) => (c as THREE.InstancedMesh).isInstancedMesh)).toHaveLength(1);
  });

  it("new shapes after finalize get their own mesh", () => {
    const b = new Batches();
    const root = new THREE.Group();
    b.finalize(root);
    b.add("late", make, at(3), I, 0xffffff, 0, 0, "p");
    expect(b.map.get("late")!.mesh!.count).toBe(1);
    expect(root.children).toHaveLength(1);
  });
});
