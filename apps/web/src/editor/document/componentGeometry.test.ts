import { describe, expect, it } from "vitest";
import { selectionBoundsOf } from "../selection/geometry";
import { studioHitComponents, studioHitTest } from "../studioHitSelection";
import {
  componentGeometry,
  componentSize,
  componentWorldPins,
  type GeometryCircuitLibrary,
  type GeometryComponent,
} from "./componentGeometry";

const library: GeometryCircuitLibrary = {
  child: {
    components: [
      { id: "in-a", typeId: "C-INPUT", label: "A" },
      { id: "in-b", typeId: "C-INPUT", label: "B" },
      { id: "out-y", typeId: "C-OUTPUT", label: "Y" },
    ],
  },
};

const rotations = [0, 90, 180, 270] as const;
const fixtures: {
  name: string;
  component: GeometryComponent;
  baseWidth: number;
  baseHeight: number;
  pins: Record<(typeof rotations)[number], number[][]>;
}[] = [
  {
    name: "editable code block",
    component: { typeId: "C-CODE" },
    baseWidth: 128,
    baseHeight: 72,
    pins: {
      0: [
        [100, 98],
        [100, 134],
        [228, 116],
      ],
      90: [
        [154, 80],
        [118, 80],
        [136, 208],
      ],
      180: [
        [228, 134],
        [228, 98],
        [100, 116],
      ],
      270: [
        [118, 208],
        [154, 208],
        [136, 80],
      ],
    },
  },
  {
    name: "reusable subcircuit",
    component: { typeId: "C-SUBCIRCUIT", refCircuitId: "child" },
    baseWidth: 120,
    baseHeight: 80,
    pins: {
      0: [
        [100, 100],
        [100, 140],
        [220, 100],
      ],
      90: [
        [160, 80],
        [120, 80],
        [160, 200],
      ],
      180: [
        [220, 140],
        [220, 100],
        [100, 140],
      ],
      270: [
        [120, 200],
        [160, 200],
        [120, 80],
      ],
    },
  },
];

describe.each(fixtures)("$name geometry", (fixture) => {
  it.each(rotations)("aligns body, selection, hit area and pins at %i degrees", (rotation) => {
    const component = { ...fixture.component, id: "part", x: 100, y: 80, rotation };
    const geometry = componentGeometry(component, library);
    const quarterTurn = rotation === 90 || rotation === 270;
    const width = quarterTurn ? fixture.baseHeight : fixture.baseWidth;
    const height = quarterTurn ? fixture.baseWidth : fixture.baseHeight;
    expect(geometry).toMatchObject({
      width,
      height,
      baseWidth: fixture.baseWidth,
      baseHeight: fixture.baseHeight,
    });
    const sizeOf = (part: GeometryComponent) => componentSize(part, library);
    expect(sizeOf(component)).toEqual({ w: width, h: height });
    expect(selectionBoundsOf([component.id], [component], sizeOf)).toEqual({
      x: 100,
      y: 80,
      w: width,
      h: height,
    });
    const hits = studioHitComponents([component], sizeOf);
    expect(studioHitTest({ x: 100 + width - 3, y: 80 + height - 3 }, hits, 1)).toBe(component.id);
    expect(studioHitTest({ x: 100 + width + 12, y: 80 + height / 2 }, hits, 1)).toBeNull();
    expect(studioHitTest({ x: 100 + width / 2, y: 80 + height + 12 }, hits, 1)).toBeNull();
    const pins = componentWorldPins(component, library);
    expect(pins.map(({ x, y }) => [x, y])).toEqual(fixture.pins[rotation]);
    for (const pin of pins) {
      expect(pin.x).toBeGreaterThanOrEqual(component.x);
      expect(pin.x).toBeLessThanOrEqual(component.x + width);
      expect(pin.y).toBeGreaterThanOrEqual(component.y);
      expect(pin.y).toBeLessThanOrEqual(component.y + height);
      expect(
        pin.x === component.x ||
          pin.x === component.x + width ||
          pin.y === component.y ||
          pin.y === component.y + height,
      ).toBe(true);
    }
  });
});

describe("dynamic component sizing", () => {
  it("uses the edited code's port count and function name for the hit area", () => {
    const component = {
      typeId: "C-CODE",
      rotation: 90,
      code: "def arithmetic_controller(a, b, c, d, e) -> (y):\n    y = a and b\n",
    };
    const geometry = componentGeometry(component, library);
    expect(geometry.width).toBe(138);
    expect(geometry.height).toBe(219);
    expect(componentSize(component, library)).toEqual({ w: 138, h: 219 });
  });

  it("uses every child circuit port instead of the generic subcircuit size", () => {
    const manyPorts: GeometryCircuitLibrary = {
      child: {
        components: Array.from({ length: 7 }, (_, index) => ({
          id: `in-${index}`,
          typeId: "C-INPUT",
          label: `A${index}`,
        })),
      },
    };
    const component = { typeId: "C-SUBCIRCUIT", refCircuitId: "child", rotation: 270 };
    expect(componentGeometry(component, manyPorts)).toMatchObject({
      width: 182,
      height: 120,
      baseWidth: 120,
      baseHeight: 182,
    });
    expect(componentSize(component, manyPorts)).toEqual({ w: 182, h: 120 });
  });
});
