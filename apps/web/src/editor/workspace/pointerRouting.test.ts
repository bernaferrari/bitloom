import { describe, expect, it } from "vitest";
import { resolveSelectionPointer } from "./pointerRouting";

const base = {
  selectedComponentIds: ["a"],
  selectedWireIds: ["w0"],
  shiftKey: false,
  altKey: false,
  button: 0,
  clickCount: 1,
};

describe("resolveSelectionPointer", () => {
  it("replaces selection and clears wires for a plain component hit", () => {
    expect(resolveSelectionPointer({ ...base, hitComponentId: "b" })).toMatchObject({
      kind: "component",
      selectedComponentIds: ["b"],
      selectedWireIds: [],
      clearGroup: true,
    });
  });

  it("toggles component and wire membership with Shift", () => {
    expect(resolveSelectionPointer({ ...base, hitComponentId: "a", shiftKey: true })).toMatchObject({
      kind: "component",
      selectedComponentIds: [],
      selectedWireIds: ["w0"],
      clearGroup: false,
    });
    expect(resolveSelectionPointer({ ...base, hitWireId: "w1", shiftKey: true })).toMatchObject({
      kind: "wire",
      selectedComponentIds: ["a"],
      selectedWireIds: ["w0", "w1"],
    });
  });

  it("routes Alt-drag to one duplicate gesture", () => {
    expect(resolveSelectionPointer({ ...base, hitComponentId: "a", altKey: true })).toMatchObject({
      kind: "component",
      duplicate: true,
    });
  });

  it("keeps input and code double-click actions explicit", () => {
    expect(resolveSelectionPointer({ ...base, hitComponentId: "i", componentType: "C-INPUT", componentVariant: "button" }).inputAction).toBe("momentary");
    expect(resolveSelectionPointer({ ...base, hitComponentId: "i", componentType: "C-INPUT", clickCount: 2 }).inputAction).toBe("toggle");
    expect(resolveSelectionPointer({ ...base, hitComponentId: "g", componentType: "C-AND", clickCount: 2 }).openCode).toBe(true);
  });

  it("starts an additive or replacing marquee when nothing is hit", () => {
    expect(resolveSelectionPointer({ ...base })).toEqual({ kind: "marquee", additive: false, clearComponents: true });
    expect(resolveSelectionPointer({ ...base, shiftKey: true })).toEqual({ kind: "marquee", additive: true, clearComponents: true });
  });
});
