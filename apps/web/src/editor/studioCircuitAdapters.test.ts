import { describe, expect, it } from "vitest";
import { toLibComp, toYComponents, toYWires } from "./studioCircuitAdapters";

describe("studio circuit adapters", () => {
  it("copies optional library fields only when present", () => {
    expect(toLibComp({ id: "a", typeId: "C-AND", x: 1, y: 2 })).toEqual({
      id: "a",
      typeId: "C-AND",
      x: 1,
      y: 2,
    });
    expect(
      toLibComp({
        id: "b",
        typeId: "C-CODE",
        x: 0,
        y: 0,
        label: "block",
        variant: "compact",
        refCircuitId: "sub",
        code: "fn",
      }),
    ).toMatchObject({
      label: "block",
      variant: "compact",
      refCircuitId: "sub",
      code: "fn",
    });
  });

  it("maps snapshot rows onto Yjs component and wire shapes", () => {
    const components = toYComponents([
      { id: "c1", typeId: "C-AND", x: 8, y: 16, label: "G1", variant: "wide" },
    ]);
    expect(components[0]).toMatchObject({
      id: "c1",
      typeId: "C-AND",
      x: 8,
      y: 16,
      rotation: 0,
      label: "G1",
      variant: "wide",
    });
    expect(toYWires([{ id: "w1", points: [0, 0, 8, 0] }])).toEqual([
      { id: "w1", points: [0, 0, 8, 0] },
    ]);
  });
});
