import { describe, expect, it } from "vitest";
import type { Project, Rot } from "../model/types";
import { buildScene } from "./scene";
import { screenPoint } from "./signalLayout";
import { selectionBounds2D } from "./selectionBounds2D";

const fixture = (rot: Rot): Project => ({ id: "bounds", name: "Bounds", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
  { id: "gate", kind: "xor", x: 0, y: 0, rot, props: { bits: 4 } },
  { id: "split", kind: "split", x: 25, y: 0, rot: 0, props: { bits: 4 } },
], wires: [{ id: "word", from: { part: "gate", pin: "o" }, to: { part: "split", pin: "i" } }] } } });

describe("2D selection envelope", () => {
  it.each([0, 1, 2, 3] as Rot[])("covers actual rotated ports and stable pre-overlay pill space at rotation%i", (rot) => {
    const project = fixture(rot), scene = buildScene(project.circuits.main!, project), camera = { x: -100, y: -100, zoom: 2 };
    const body = selectionBounds2D(scene, ["gate"], camera, false)!;
    const detail = selectionBounds2D(scene, ["gate"], camera, true)!;
    for (const pin of scene.partById.get("gate")!.pins) {
      const at = screenPoint(pin.pos.x * 10, pin.pos.y * 10, camera);
      expect(body.x).toBeLessThanOrEqual(at.x - 4); expect(body.x + body.w).toBeGreaterThanOrEqual(at.x + 4);
      expect(detail.y).toBeLessThanOrEqual(at.y - 9); expect(detail.y + detail.h).toBeGreaterThanOrEqual(at.y + 9);
    }
    expect(detail.w).toBeGreaterThan(body.w); expect(detail.h).toBeGreaterThan(body.h);
    const moved = selectionBounds2D(scene, ["gate"], { ...camera, x: camera.x + 10 }, true)!;
    expect(moved.x).toBeCloseTo(detail.x - 20); expect(moved.w).toBe(detail.w);
  });
  it("tracks selected wire routing and returns null for stale selection", () => {
    const project = fixture(0), scene = buildScene(project.circuits.main!, project), camera = { x: -100, y: -100, zoom: 1 };
    const bounds = selectionBounds2D(scene, ["word"], camera, true)!;
    for (const point of scene.wireById.get("word")!.px) {
      const at = screenPoint(point.x, point.y, camera);
      expect(bounds.x).toBeLessThanOrEqual(at.x); expect(bounds.x + bounds.w).toBeGreaterThanOrEqual(at.x);
      expect(bounds.y).toBeLessThanOrEqual(at.y); expect(bounds.y + bounds.h).toBeGreaterThanOrEqual(at.y);
    }
    expect(selectionBounds2D(scene, ["stale"], camera, true)).toBeNull();
  });
});
