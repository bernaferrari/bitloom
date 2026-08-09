import { describe, expect, it } from "vitest";
import { componentIdsInRect, selectionBoundsOf, wireIdsInRect } from "./geometry";

type Component = { id: string; x: number; y: number; w: number; h: number };
const sizeOf = ({ w, h }: Component) => ({ w, h });

describe("selection geometry", () => {
  const components: Component[] = [
    { id: "a", x: 10, y: 20, w: 40, h: 20 },
    { id: "b", x: 80, y: 5, w: 10, h: 60 },
  ];

  it("bounds selected components and ignores missing ids", () => {
    expect(selectionBoundsOf(["missing", "a", "b"], components, sizeOf)).toEqual({
      x: 10,
      y: 5,
      w: 80,
      h: 60,
    });
    expect(selectionBoundsOf(["missing"], components, sizeOf)).toBeNull();
  });

  it("selects components by center with either drag direction", () => {
    expect(componentIdsInRect({ x: 0, y: 0 }, { x: 55, y: 45 }, components, sizeOf)).toEqual(["a"]);
    expect(componentIdsInRect({ x: 95, y: 70 }, { x: 75, y: 0 }, components, sizeOf)).toEqual(["b"]);
  });

  it("selects a wire when one of its stored vertices is inside the rectangle", () => {
    const wires = [
      { id: "inside", points: [0, 0, 20, 20, 40, 0] },
      { id: "crossing-only", points: [0, 10, 40, 10] },
    ];
    expect(wireIdsInRect({ x: 15, y: 15 }, { x: 25, y: 25 }, wires)).toEqual(["inside"]);
  });
});
