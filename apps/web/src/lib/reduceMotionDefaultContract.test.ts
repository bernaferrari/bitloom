import { describe, expect, it } from "vitest";
import { readReduceMotion, REDUCE_MOTION_KEY } from "./reduceMotion";

describe("reduce motion first-run default", () => {
  it("reads prefers-reduced-motion when localStorage key is unset", () => {
    expect(REDUCE_MOTION_KEY).toBe("circuit-studio.reduceMotion");
    expect(readReduceMotion(() => "0")).toBe(false);
    expect(readReduceMotion(() => "1")).toBe(true);
    expect(readReduceMotion(() => null)).toBe(false);
  });
});
