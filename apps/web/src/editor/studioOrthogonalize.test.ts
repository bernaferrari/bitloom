import { describe, expect, it } from "vitest";
import {
  circuitToStarlarkSource,
  minispecKindFromTypeId,
  orthogonalizePoints,
  resolveMinispecPlacement,
} from "./studioOrthogonalize";

describe("studio orthogonalize / starlark / minispec", () => {
  const sizeOf = () => ({ width: 40, height: 28 });

  it("returns a straight segment when already aligned", () => {
    expect(orthogonalizePoints({ x: 0, y: 0 }, { x: 40, y: 0 }, [], sizeOf, 10)).toEqual([
      { x: 0, y: 0 },
      { x: 40, y: 0 },
    ]);
  });

  it("picks an HV/VH/dogleg path that avoids a mid obstacle", () => {
    const path = orthogonalizePoints(
      { x: 0, y: 0 },
      { x: 100, y: 80 },
      [{ typeId: "C-AND", x: 40, y: 20 }],
      sizeOf,
      10,
    );
    expect(path[0]).toEqual({ x: 0, y: 0 });
    expect(path.at(-1)).toEqual({ x: 100, y: 80 });
    expect(path.length).toBeGreaterThanOrEqual(3);
  });

  it("exports starlark place/wire lines and maps minispec kinds", () => {
    expect(
      circuitToStarlarkSource(
        [{ typeId: "C-AND", x: 8, y: 16, label: "A" }],
        [{ points: [0, 0, 10, 0] }],
      ),
    ).toBe(
      'comment("exported from Signal Foundry")\nplace("C-AND", 8, 16, name = "A")\nwire([0,0,10,0])\n',
    );
    expect(minispecKindFromTypeId("C-NOT")).toBe("not");
    expect(minispecKindFromTypeId("C-XOR")).toBe("xor");
    expect(minispecKindFromTypeId("C-AND")).toBe("and");
  });

  it("rebuilds multi-bit minispec placement from the first slice op", () => {
    const place = resolveMinispecPlacement({
      width: 4,
      slices: [{ gates: [{ typeId: "C-XOR" }] }],
      net: "net",
      firstGateTypeId: "C-XOR",
      elaborateExpr: (expr) => expr.kind,
      placementFromNetwork: (net, origin) => ({ mode: "scalar" as const, net, origin }),
      placementFromVectorNetwork: (net, width, origin) => ({
        mode: "vector" as const,
        net,
        width,
        origin,
      }),
    });
    expect(place).toEqual({ mode: "vector", net: "xor", width: 4, origin: { x: 200, y: 160 } });
  });
});
