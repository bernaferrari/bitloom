import { describe, expect, it } from "vitest";
import { formatPs } from "./CanvasMetricsHud";

describe("picosecond simulation timestamps", () => {
  it.each([
    [0, "0ps"],
    [100, "100ps"],
    [999, "999ps"],
    [1000, "1ns"],
    [1500, "1.5ns"],
    [1e6, "1µs"],
    [1e9, "1ms"],
  ])("formats %s ps as %s", (value, expected) => {
    expect(formatPs(value)).toBe(expected);
  });
});
