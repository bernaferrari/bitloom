import { describe, expect, it } from "vitest";
import { parseLastFailTrace, tourStepFromStorage } from "./studioChromeInstall";

describe("studio chrome install", () => {
  it("parses persisted last-fail traces and rejects corrupt payloads", () => {
    const trace = { row: 3, inn: { a: "1" }, outs: ["0", "1"], missionId: "sf.gate1-boss" };
    expect(parseLastFailTrace(JSON.stringify(trace))).toEqual(trace);
    expect(parseLastFailTrace("{}")).toEqual({});
    expect(parseLastFailTrace("")).toBeNull();
    expect(parseLastFailTrace("not-json{")).toBeNull();
  });

  it("reads the persisted tour step, defaulting to 0 when absent", () => {
    expect(tourStepFromStorage(null)).toBe(0);
    expect(tourStepFromStorage("")).toBe(0);
    expect(tourStepFromStorage("0")).toBe(0);
    expect(tourStepFromStorage("4")).toBe(4);
    expect(Number.isNaN(tourStepFromStorage("junk"))).toBe(true);
  });
});
