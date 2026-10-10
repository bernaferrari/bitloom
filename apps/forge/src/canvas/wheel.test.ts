import { describe, expect, it } from "vitest";
import { wheelAction, type WheelLike } from "./wheel";

const ev = (o: Partial<WheelLike>): WheelLike => ({ deltaX: 0, deltaY: 0, deltaMode: 0, ctrlKey: false, metaKey: false, shiftKey: false, ...o });

describe("wheel gestures (Figma conventions)", () => {
  it("a plain mouse wheel pans vertically — it never zooms", () => {
    // Chrome on macOS: a mouse notch is an integer pixel delta of ~100
    expect(wheelAction(ev({ deltaY: 100 }))).toEqual({ kind: "pan", dx: 0, dy: 100 });
    // Firefox: line mode
    expect(wheelAction(ev({ deltaY: 3, deltaMode: 1 }))).toEqual({ kind: "pan", dx: 0, dy: 48 });
    expect(wheelAction(ev({ deltaY: -120 }))).toEqual({ kind: "pan", dx: 0, dy: -120 });
  });

  it("Shift + wheel pans horizontally", () => {
    // Windows / Linux keep the delta on Y
    expect(wheelAction(ev({ deltaY: 100, shiftKey: true }))).toEqual({ kind: "pan", dx: 100, dy: 0 });
    // macOS already moved it to X
    expect(wheelAction(ev({ deltaX: 100, shiftKey: true }))).toEqual({ kind: "pan", dx: 100, dy: 0 });
  });

  it("a trackpad two-finger scroll pans in both axes", () => {
    expect(wheelAction(ev({ deltaX: 4.5, deltaY: -7.25 }))).toEqual({ kind: "pan", dx: 4.5, dy: -7.25 });
  });

  it("pinch (ctrlKey) and ⌘/Ctrl + wheel zoom; scrolling down zooms out", () => {
    const pinchIn = wheelAction(ev({ deltaY: -6, ctrlKey: true }));
    expect(pinchIn.kind).toBe("zoom");
    expect(pinchIn.kind === "zoom" && pinchIn.factor).toBeGreaterThan(1);
    const out = wheelAction(ev({ deltaY: 100, metaKey: true }));
    expect(out.kind).toBe("zoom");
    if (out.kind === "zoom") {
      expect(out.factor).toBeLessThan(1);
      // one mouse notch is clamped to a comfortable step
      expect(out.factor).toBeGreaterThan(0.7);
    }
    const lines = wheelAction(ev({ deltaY: -3, deltaMode: 1, ctrlKey: true }));
    expect(lines.kind === "zoom" && lines.factor).toBeGreaterThan(1);
  });
});
