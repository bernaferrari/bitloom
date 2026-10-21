import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildLogicDeck, LOGIC_DECK_TOP } from "./logicDeck3d";

describe("logic work deck", () => {
  it("grounds a circuit with three grid units of room and keeps every surface below the wires", () => {
    const deck = buildLogicDeck({ x0: -22, y0: -9, x1: 21, y1: 14 });
    const slab = deck.getObjectByName("deck-slab")!;
    const bounds = new THREE.Box3().setFromObject(slab);
    expect(bounds.min.x).toBeCloseTo(-2.5, 5);
    expect(bounds.max.x).toBeCloseTo(2.4, 5);
    expect(bounds.min.z).toBeCloseTo(-1.2, 5);
    expect(bounds.max.z).toBeCloseTo(1.7, 5);
    expect(bounds.max.y).toBeCloseTo(LOGIC_DECK_TOP, 6);
    expect(new THREE.Box3().setFromObject(deck).max.y).toBeLessThan(-0.017);
    expect(bounds.min.y).toBeLessThan(-0.06);
    expect(bounds.min.y).toBeGreaterThan(-0.1);
  });

  it("keeps the decorative layer bounded on large designs and owns its disposable resources", () => {
    const deck = buildLogicDeck({ x0: -10_000, y0: -10_000, x1: 10_000, y1: 10_000 });
    const grid = deck.getObjectByName("deck-major-grid") as THREE.LineSegments;
    expect(grid.geometry.getAttribute("position").count).toBeLessThanOrEqual(128);
    expect(deck.children.length).toBe(4);
    const other = buildLogicDeck({ x0: 0, y0: 0, x1: 0, y1: 0 });
    expect((deck.children[0] as THREE.Mesh).geometry).not.toBe((other.children[0] as THREE.Mesh).geometry);
    const empty = new THREE.Box3().setFromObject(other);
    expect(empty.min.x).toBeCloseTo(-0.3, 5);
    expect(empty.max.x).toBeCloseTo(0.3, 5);
    expect(Number.isFinite(empty.max.y)).toBe(true);
  });
});
