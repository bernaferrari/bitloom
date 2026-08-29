import { describe, expect, it } from "vitest";
import { defaultPerfMode } from "./perfDefault";

describe("Deck perf default", () => {
  it("respects explicit on/off and defaults on for Deck when unset", () => {
    expect(
      defaultPerfMode(
        () => "1",
        () => false,
      ),
    ).toBe(true);
    expect(
      defaultPerfMode(
        () => "0",
        () => true,
      ),
    ).toBe(false);
    expect(
      defaultPerfMode(
        () => null,
        () => true,
      ),
    ).toBe(true);
    expect(
      defaultPerfMode(
        () => null,
        () => false,
      ),
    ).toBe(false);
  });
});
