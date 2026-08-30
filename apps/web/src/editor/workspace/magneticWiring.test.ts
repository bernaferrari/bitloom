import { describe, expect, it } from "vitest";
import {
  activeWireGesture,
  directPinHitRadiusPx,
  shouldCancelWireOnRelease,
} from "./magneticWiring";

describe("magnetic wiring gesture", () => {
  it("provides at least a 20px desktop and 44px touch hit diameter", () => {
    expect(directPinHitRadiusPx("mouse") * 2).toBeGreaterThanOrEqual(20);
    expect(directPinHitRadiusPx("touch") * 2).toBeGreaterThanOrEqual(44);
    expect(directPinHitRadiusPx("pen") * 2).toBeGreaterThanOrEqual(44);
  });

  it("keeps direct drag cancellation separate from click-click wire mode", () => {
    expect(activeWireGesture("select", true)).toBe("direct");
    expect(activeWireGesture("wire", false)).toBe("tool");
    expect(activeWireGesture("select", false)).toBeNull();
    expect(shouldCancelWireOnRelease("direct")).toBe(true);
    expect(shouldCancelWireOnRelease("tool")).toBe(false);
  });
});
