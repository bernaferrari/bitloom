import { describe, expect, it } from "vitest";
import { coachScrollSelector } from "./coachScrollSelectors";

describe("coach scroll selectors", () => {
  it("prefers the specialized coach surface and retains generic fallbacks", () => {
    expect(coachScrollSelector("pipe")).toBe(
      '[data-pipe-coach], [data-lab-coach-tab="pipe"], [data-lab-coach-dock]',
    );
    expect(coachScrollSelector("unknown")).toBe(
      '[data-lab-coach-tab="unknown"], [data-lab-coach-dock]',
    );
  });
});
