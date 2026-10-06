import { describe, expect, it } from "vitest";
import { resolvePointerDownMode, resolveSelectionPointer } from "./pointerRouting";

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
    expect(resolveSelectionPointer({ ...base, hitComponentId: "a", shiftKey: true })).toMatchObject(
      {
        kind: "component",
        selectedComponentIds: [],
        selectedWireIds: ["w0"],
        clearGroup: false,
      },
    );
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

  it("keeps immediate inputs on pointerdown and code double-click actions explicit", () => {
    expect(
      resolveSelectionPointer({
        ...base,
        hitComponentId: "i",
        componentType: "C-INPUT",
        componentVariant: "button",
        clickCount: 0,
      }).inputAction,
    ).toBe("momentary");
    expect(
      resolveSelectionPointer({
        ...base,
        hitComponentId: "i",
        componentType: "C-INPUT",
        componentVariant: "switch",
        clickCount: 0,
      }).inputAction,
    ).toBe("toggle");
    expect(
      resolveSelectionPointer({
        ...base,
        hitComponentId: "i",
        componentType: "C-INPUT",
        clickCount: 2,
      }).inputAction,
    ).toBeNull();
    expect(
      resolveSelectionPointer({
        ...base,
        hitComponentId: "g",
        componentType: "C-AND",
        clickCount: 2,
      }).openCode,
    ).toBe(true);
  });

  it.each(["C-INPUT", "C-BUS1-INPUT", "C-BUS4-INPUT", "C-BUS8-INPUT"])(
    "leaves %s double-click activation to the native dblclick event",
    (componentType) => {
      for (const clickCount of [0, 1, 2]) {
        expect(
          resolveSelectionPointer({ ...base, hitComponentId: "input", componentType, clickCount })
            .inputAction,
        ).toBeNull();
      }
    },
  );

  it("starts an additive or replacing marquee when nothing is hit", () => {
    expect(resolveSelectionPointer({ ...base })).toEqual({
      kind: "marquee",
      additive: false,
      clearComponents: true,
    });
    expect(resolveSelectionPointer({ ...base, shiftKey: true })).toEqual({
      kind: "marquee",
      additive: true,
      clearComponents: false,
    });
  });
});

describe("resolvePointerDownMode", () => {
  const base = {
    button: 0,
    spaceDown: false,
    tool: "select",
    blueprintArmed: false,
    commentMode: false,
  };

  it("keeps context, blueprint, and pan precedence deterministic", () => {
    expect(resolvePointerDownMode({ ...base, button: 2, blueprintArmed: true })).toBe("context");
    expect(resolvePointerDownMode({ ...base, blueprintArmed: true })).toBe("stamp");
    expect(resolvePointerDownMode({ ...base, button: 1, blueprintArmed: true })).toBe("pan");
    expect(resolvePointerDownMode({ ...base, spaceDown: true, tool: "wire" })).toBe("pan");
  });

  it("routes tools without allowing comment mode to shadow wiring", () => {
    expect(resolvePointerDownMode({ ...base, tool: "place" })).toBe("place");
    expect(resolvePointerDownMode({ ...base, tool: "wire", commentMode: true })).toBe("wire");
    expect(resolvePointerDownMode({ ...base, commentMode: true })).toBe("comment");
    expect(resolvePointerDownMode(base)).toBe("select");
  });
});
