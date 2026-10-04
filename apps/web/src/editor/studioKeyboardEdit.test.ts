import { describe, expect, it } from "vitest";
import {
  cameraStatusPlan,
  cycleLayerId,
  marqueeStatusPlan,
  nudgeMoveCommands,
  pointerDownMessagePlan,
  wireJunctionMidpoint,
  zOrderStatusKey,
} from "./studioKeyboardEdit";

describe("studio keyboard leftover", () => {
  it("computes a wire junction midpoint and skips short polylines", () => {
    expect(wireJunctionMidpoint([0, 0, 8, 8])).toEqual({ x: 4, y: 4 });
    expect(wireJunctionMidpoint([0, 0, 100, 0, 100, 100])).toEqual({ x: 100, y: 0 });
    expect(wireJunctionMidpoint([0, 0, 100, 0, 100, 300])).toEqual({ x: 100, y: 100 });
    expect(wireJunctionMidpoint([0, 0])).toBeNull();
  });

  it("maps z-order actions and cycles layers", () => {
    expect(zOrderStatusKey("front")).toBe("status.broughtFront");
    expect(zOrderStatusKey("back")).toBe("status.sentBack");
    expect(zOrderStatusKey("forward")).toBe("status.broughtForward");
    expect(zOrderStatusKey("backward")).toBe("status.sentBackward");
    expect(cycleLayerId([{ id: "L0" }, { id: "L1" }, { id: "L2" }], "L0", 1)).toBe("L1");
    expect(cycleLayerId([{ id: "L0" }, { id: "L1" }], "L1", 1)).toBe("L1");
    expect(cycleLayerId([{ id: "L0" }, { id: "L1" }], "missing", -1)).toBe("L0");
  });

  it("nudges unlocked selected parts onto the grid", () => {
    expect(
      nudgeMoveCommands(
        [
          { id: "a", x: 0, y: 0 },
          { id: "b", x: 8, y: 0, locked: true },
        ],
        ["a", "b"],
        8,
        0,
        8,
      ),
    ).toEqual([{ type: "component.move", id: "a", position: { x: 8, y: 0 } }]);
  });

  it("routes pointer-down status keys and parameterized copies", () => {
    expect(pointerDownMessagePlan("hoverPinConnect")).toEqual({
      kind: "static",
      i18nKey: "status.hoverPinConnect",
    });
    expect(pointerDownMessagePlan("fromPickTarget", "AND.A")).toEqual({
      kind: "fromPickTarget",
      src: "AND.A",
    });
    expect(pointerDownMessagePlan("groupMove")).toEqual({ kind: "groupMove", name: "group" });
    expect(pointerDownMessagePlan("wiresN", "3")).toEqual({ kind: "wiresN", n: "3" });
    expect(pointerDownMessagePlan("unknown")).toEqual({
      kind: "static",
      i18nKey: "status.selected",
    });
  });

  it("plans marquee and camera status copy", () => {
    expect(
      marqueeStatusPlan({
        additive: true,
        componentCount: 2,
        wireCount: 1,
        hitComponentCount: 2,
        hitWireCount: 1,
      }),
    ).toEqual({ kind: "partsWiresPlus", parts: 2, wires: 1 });
    expect(
      marqueeStatusPlan({
        additive: false,
        componentCount: 0,
        wireCount: 0,
        hitComponentCount: 0,
        hitWireCount: 0,
      }),
    ).toEqual({ kind: "cleared" });
    expect(cameraStatusPlan("empty-frame")).toEqual({
      key: "status.nothingTo",
      action: "status.actionFrame",
    });
    expect(cameraStatusPlan("framed-all")).toEqual({ key: "status.framedAll" });
  });
});
