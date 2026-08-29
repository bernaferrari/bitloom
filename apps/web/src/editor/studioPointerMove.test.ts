import { describe, expect, it } from "vitest";
import {
  planIdleHoverPaint,
  studioIdleHoverPreview,
  studioMoveCommands,
  studioPointerDragKind,
} from "./studioPointerMove";

describe("studio pointer move", () => {
  it("classifies leftover pointer-drag kinds", () => {
    expect(studioPointerDragKind({ kind: "pan" })).toBe("pan");
    expect(studioPointerDragKind({ kind: "wire-segment" })).toBe("wire-segment");
    expect(studioPointerDragKind({ kind: "hover" })).toBeNull();
    expect(studioPointerDragKind(null)).toBeNull();
  });

  it("skips locked parts when building move commands", () => {
    expect(
      studioMoveCommands({
        ids: ["a", "b"],
        starts: { a: { x: 0, y: 0 }, b: { x: 10, y: 0 } },
        dx: 8,
        dy: 0,
        grid: 8,
        locked: (id) => id === "b",
      }),
    ).toEqual([{ type: "component.move", id: "a", position: { x: 8, y: 0 } }]);
  });

  it("keeps a rubber-band preview when no pin snaps", () => {
    expect(
      studioIdleHoverPreview({
        tool: "wire",
        origin: { x: 0, y: 0 },
        snap: null,
        world: { x: 24, y: 0 },
      }),
    ).toEqual({ kind: "preview", to: { x: 24, y: 0 } });
  });

  it("snaps a wire hover onto a valid pin", () => {
    expect(
      studioIdleHoverPreview({
        tool: "wire",
        origin: { x: 0, y: 0 },
        snap: { x: 16, y: 0, valid: true, label: "AND.B" },
        world: { x: 12, y: 0 },
      }),
    ).toEqual({ kind: "snap", at: { x: 16, y: 0 }, valid: true, label: "AND.B" });
  });

  it("paints magnet + wire route on snap, preview route, place-clear, or full clear", () => {
    expect(
      planIdleHoverPaint({
        hover: { kind: "snap", at: { x: 16, y: 0 }, valid: true, label: "AND.B" },
        snap: { x: 16, y: 0 },
        tool: "wire",
        hasOrigin: true,
      }),
    ).toEqual({
      magnet: { x: 16, y: 0 },
      clearPreview: false,
      clearConnection: false,
      routeTo: { x: 16, y: 0 },
      snapLabel: "AND.B",
      validateWire: true,
    });
    expect(
      planIdleHoverPaint({
        hover: { kind: "preview", to: { x: 24, y: 0 } },
        snap: null,
        tool: "wire",
        hasOrigin: true,
      }),
    ).toEqual({
      magnet: null,
      clearPreview: false,
      clearConnection: true,
      routeTo: { x: 24, y: 0 },
      snapLabel: null,
      validateWire: false,
    });
    expect(
      planIdleHoverPaint({
        hover: { kind: "clear" },
        snap: null,
        tool: "place",
        hasOrigin: false,
      }),
    ).toEqual({
      magnet: null,
      clearPreview: false,
      clearConnection: true,
      routeTo: null,
      snapLabel: null,
      validateWire: false,
    });
    expect(
      planIdleHoverPaint({
        hover: { kind: "clear" },
        snap: null,
        tool: "select",
        hasOrigin: false,
      }),
    ).toEqual({
      magnet: null,
      clearPreview: true,
      clearConnection: true,
      routeTo: null,
      snapLabel: null,
      validateWire: false,
    });
  });
});
