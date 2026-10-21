import { describe, expect, it } from "vitest";
import { TouchChipActivation, type TouchContext } from "./touchChipActivation";

const context: TouchContext = { project: {}, location: "main/instance" };
const point = (timeStamp: number, clientX = 100, pointerId = 1) => ({ timeStamp, clientX, clientY: 100, pointerId });
function tap(recognizer: TouchChipActivation, at: number, id: string | null | false = "chip", ctx = context) {
  recognizer.begin(point(at), id, ctx);
  return recognizer.end(point(at + 40), ctx);
}

describe("touch chip activation", () => {
  it("selects on the first tap and opens once on the second without mouse events", () => {
    const taps = new TouchChipActivation();
    expect(tap(taps, 0)).toBeNull();
    expect(taps.hasPending).toBe(true);
    expect(tap(taps, 180)).toBe("chip");
    expect(taps.hasPending).toBe(false);
    expect(tap(taps, 360)).toBeNull();
  });
  it("reads native event properties inherited from the PointerEvent prototype", () => {
    const taps = new TouchChipActivation();
    taps.begin(Object.create(point(0)), "chip", context);
    taps.end(Object.create(point(40)), context);
    taps.begin(Object.create(point(180)), "chip", context);
    expect(taps.end(Object.create(point(220)), context)).toBe("chip");
  });
  it("uses the release-to-next-down interval and rejects a slow repeat", () => {
    const taps = new TouchChipActivation();
    tap(taps, 0);
    expect(tap(taps, 540)).toBe("chip");
    tap(taps, 1000);
    expect(tap(taps, 1541)).toBeNull();
  });
  it("keeps the original chip identity if its body shifts away between nearby taps", () => {
    const taps = new TouchChipActivation(); tap(taps, 0);
    expect(taps.begin(point(180, 120), null, context)).toBe("chip");
    expect(taps.end(point(220, 120), context)).toBe("chip");
  });
  it.each([false, "another-chip"] as const)("does not reuse the first target when the second hits %s", (hit) => {
    const taps = new TouchChipActivation(); tap(taps, 0);
    expect(tap(taps, 180, hit)).toBeNull();
  });
  it("does not confuse distant taps, long presses, or another pointer with a repeat", () => {
    const taps = new TouchChipActivation(); tap(taps, 0);
    taps.begin(point(180, 140), "chip", context);
    expect(taps.end(point(220, 140), context)).toBeNull();
    taps.begin(point(400), "chip", context);
    expect(taps.end(point(950), context)).toBeNull();
    taps.begin(point(1100), "chip", context);
    expect(taps.end(point(1140, 100, 2), context)).toBeNull();
  });
  it("cancels on any movement excursion even when the finger returns before release", () => {
    const taps = new TouchChipActivation(); tap(taps, 0);
    taps.begin(point(180), "chip", context);
    taps.move(point(190, 106)); taps.move(point(200));
    expect(taps.end(point(220), context)).toBeNull();
    expect(tap(taps, 360)).toBeNull();
  });
  it.each([{ project: {}, location: context.location }, { ...context, location: "other/instance" }])("cancels across project or circuit-instance context changes", (changed) => {
    const taps = new TouchChipActivation(); tap(taps, 0);
    expect(tap(taps, 180, "chip", changed)).toBeNull();
    taps.begin(point(360), "chip", changed);
    expect(taps.end(point(400), context)).toBeNull();
  });
  it("invalidates a candidate for camera, placement, cancellation, or a second finger", () => {
    const taps = new TouchChipActivation(); tap(taps, 0);
    taps.cancel();
    expect(tap(taps, 180)).toBeNull();
  });
  it("suppresses a nearby compatibility dblclick after entry, including after context invalidation", () => {
    const taps = new TouchChipActivation(); tap(taps, 0); tap(taps, 180); taps.cancel();
    expect(taps.suppressMouse(point(225))).toBe(true);
    expect(taps.suppressMouse(point(225, 200))).toBe(false);
    expect(taps.suppressMouse(point(721))).toBe(false);
  });
});
