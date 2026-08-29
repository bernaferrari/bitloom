import { describe, expect, it } from "vitest";
import { studioOscillationStuck } from "./studioSimSync";

describe("studio sim-sync leftover", () => {
  it("records oscillation and opens stuck help at the threshold", () => {
    const events: string[] = [];
    studioOscillationStuck(
      "sf.and",
      (id, code) => events.push(`${id}:${code}`),
      () => {
        events.push("note");
        return { count: 2 };
      },
      () => events.push("stuck"),
    );
    expect(events).toEqual(["sf.and:simulation.oscillation", "note", "stuck"]);
  });

  it("does nothing without an active mission", () => {
    const events: string[] = [];
    studioOscillationStuck(
      undefined,
      () => events.push("err"),
      () => ({ count: 2 }),
      () => events.push("stuck"),
    );
    expect(events).toEqual([]);
  });
});
