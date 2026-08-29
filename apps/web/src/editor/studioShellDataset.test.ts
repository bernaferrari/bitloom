import { describe, expect, it } from "vitest";
import {
  ercSeverityCounts,
  flag01,
  flagTrueFalse,
  studioQaIds,
  studioQaPositions,
} from "./studioShellDataset";

describe("studio shell dataset helpers", () => {
  it("serializes ids/positions and counts ERC severities", () => {
    expect(studioQaIds([{ id: 1 }, { id: "a" }])).toBe(JSON.stringify(["1", "a"]));
    expect(studioQaPositions([{ id: "j", x: 2, y: 3 }])).toBe(
      JSON.stringify([{ id: "j", x: 2, y: 3 }]),
    );
    expect(
      ercSeverityCounts([{ severity: "error" }, { severity: "warning" }, { severity: "error" }]),
    ).toEqual({
      errors: 2,
      warnings: 1,
    });
    expect(flag01(true)).toBe("1");
    expect(flagTrueFalse(false)).toBe("false");
  });
});
