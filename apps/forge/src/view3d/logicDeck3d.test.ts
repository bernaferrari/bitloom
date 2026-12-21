import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildLogicDeck, LOGIC_DECK_BOTTOM, LOGIC_DECK_TOP } from "./logicDeck3d";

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
    expect(new THREE.Box3().setFromObject(deck).max.y).toBeLessThan(0);
    expect(bounds.min.y).toBeCloseTo(LOGIC_DECK_BOTTOM, 6);
    expect(bounds.min.y).toBeGreaterThan(-0.1);
  });

  it("prints the board's dot grid as one texture, at any size, and owns its disposable resources", () => {
    const deck = buildLogicDeck({ x0: -10_000, y0: -10_000, x1: 10_000, y1: 10_000 });
    const slab = deck.getObjectByName("deck-slab") as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial[]>;
    expect(deck.children.length).toBe(2);
    const shadow = deck.getObjectByName("deck-contact") as THREE.Mesh;
    expect(shadow.geometry.getAttribute("position").count).toBe(4);
    expect(shadow.position.y).toBeGreaterThan(LOGIC_DECK_BOTTOM);
    expect(shadow.position.y).toBeLessThan(LOGIC_DECK_TOP);
    expect(slab.material[0]!.map).toBe(slab.userData.tex);
    expect(slab.material[0]!.map!.repeat.x).toBeCloseTo(5);
    const other = buildLogicDeck({ x0: 0, y0: 0, x1: 0, y1: 0 });
    expect((deck.children[0] as THREE.Mesh).geometry).not.toBe((other.children[0] as THREE.Mesh).geometry);
    const empty = new THREE.Box3().setFromObject(other.getObjectByName("deck-slab")!);
    expect(empty.min.x).toBeCloseTo(-0.3, 5);
    expect(empty.max.x).toBeCloseTo(0.3, 5);
    expect(Number.isFinite(empty.max.y)).toBe(true);
  });
});
