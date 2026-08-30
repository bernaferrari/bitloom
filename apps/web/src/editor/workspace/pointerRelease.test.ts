import { describe, expect, it } from "vitest";
import { beginMarqueeGesture, beginMoveGesture } from "../gestures/state";
import { resolvePointerRelease } from "./pointerRelease";

const componentSize = () => ({ w: 20, h: 20 });
const base = {
  tool: "select",
  wireGesture: null,
  wireOrigin: null,
  cursorWorld: { x: 100, y: 100 },
  wireThreshold: 12,
  findWireTarget: () => null,
  buttonHeldId: null,
  drag: null,
  components: [],
  wires: [],
  selection: { componentIds: [], wireIds: [] },
  componentSize,
} as const;

describe("resolvePointerRelease", () => {
  it("only finishes a wire after movement reaches a different pin", () => {
    const origin = { x: 0, y: 0, compId: "a", pinId: "out", dir: "out" as const, width: 1 };
    const target = { x: 40, y: 0, compId: "b", pinId: "in", dir: "in" as const, width: 1 };
    expect(
      resolvePointerRelease({
        ...base,
        tool: "wire",
        wireGesture: "tool",
        wireOrigin: origin,
        cursorWorld: { x: 4, y: 0 },
        findWireTarget: () => target,
      }),
    ).toMatchObject({ isWiring: true, wireTarget: null });
    expect(
      resolvePointerRelease({
        ...base,
        tool: "wire",
        wireGesture: "tool",
        wireOrigin: origin,
        cursorWorld: { x: 40, y: 0 },
        findWireTarget: () => target,
      }),
    ).toMatchObject({ isWiring: true, wireTarget: target });
  });

  it("cancels an empty direct drag without changing click-click behavior", () => {
    const origin = { x: 0, y: 0, compId: "a", pinId: "out", dir: "out" as const, width: 1 };
    const direct = resolvePointerRelease({
      ...base,
      wireGesture: "direct",
      wireOrigin: origin,
      cursorWorld: { x: 40, y: 0 },
    });
    expect(direct).toMatchObject({ isWiring: true, wireTarget: null, cancelWire: true });

    const clickClick = resolvePointerRelease({
      ...base,
      tool: "wire",
      wireGesture: "tool",
      wireOrigin: origin,
      cursorWorld: { x: 4, y: 0 },
    });
    expect(clickClick).toMatchObject({ isWiring: true, wireTarget: null, cancelWire: false });
  });

  it("returns the held momentary input and preserves marquee selection", () => {
    const gesture = beginMarqueeGesture({ x: 0, y: 0 }, true);
    const plan = resolvePointerRelease({
      ...base,
      buttonHeldId: "button",
      drag: { ...gesture, current: { x: 40, y: 40 } },
      components: [{ id: "a", x: 10, y: 10 }],
      selection: { componentIds: ["existing"], wireIds: [] },
    });
    expect(plan.releaseButtonId).toBe("button");
    expect(plan.marquee?.selection).toEqual({ componentIds: ["existing", "a"], wireIds: [] });
    expect(plan.endGestureUndo).toBe(false);
  });

  it("marks document gestures for one undo capture", () => {
    const plan = resolvePointerRelease({
      ...base,
      drag: beginMoveGesture(["a"], { x: 0, y: 0 }, { a: { x: 0, y: 0 } }),
    });
    expect(plan.endGestureUndo).toBe(true);
  });
});
