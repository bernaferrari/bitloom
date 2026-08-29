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
    expect(componentIdsInRect({ x: 95, y: 70 }, { x: 75, y: 0 }, components, sizeOf)).toEqual([
      "b",
    ]);
  });

  it("treats a zero-area marquee as an exact center or vertex hit", () => {
    expect(componentIdsInRect({ x: 30, y: 30 }, { x: 30, y: 30 }, components, sizeOf)).toEqual([
      "a",
    ]);
    expect(
      wireIdsInRect({ x: 20, y: 20 }, { x: 20, y: 20 }, [
        { id: "wire", points: [0, 0, 20, 20, 40, 0] },
      ]),
    ).toEqual(["wire"]);
  });

  it("selects wires with a vertex or crossing segment inside the rectangle", () => {
    const wires = [
      { id: "inside", points: [0, 0, 20, 20, 40, 0] },
      { id: "crossing", points: [0, 20, 40, 20] },
      { id: "outside", points: [0, 10, 40, 10] },
    ];
    expect(wireIdsInRect({ x: 15, y: 15 }, { x: 25, y: 25 }, wires)).toEqual([
      "inside",
      "crossing",
    ]);
  });

  it("includes boundary touches and ignores incomplete or non-finite points", () => {
    const wires = [
      { id: "touch", points: [0, 0, 10, 10] },
      { id: "odd", points: [20, 20, 30] },
      { id: "invalid", points: [Number.NaN, 5, 20, 20] },
    ];
    expect(wireIdsInRect({ x: 10, y: 10 }, { x: 15, y: 15 }, wires)).toEqual(["touch"]);
  });
});
