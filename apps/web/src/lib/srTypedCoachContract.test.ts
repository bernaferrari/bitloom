import { describe, expect, it } from "vitest";
import { buildJkSnap, buildSrSnap } from "./srCoach";

describe("SR/JK typed coach UI", () => {
  it("API still teaches illegal and toggle", () => {
    expect(buildSrSnap({ s: 1, r: 1, q: 0 }).mode).toBe("illegal");
    expect(buildJkSnap({ j: 1, k: 1, q: 0 }).action).toBe("toggle");
  });
});
