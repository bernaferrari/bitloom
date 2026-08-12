import { describe, expect, it } from "vitest";
import { analyzeErc } from "./erc";

describe("structural ERC", () => {
  const components = [
    { id: "in", pins: [{ id: "y", direction: "out" as const, width: 1 }] },
    { id: "out", pins: [{ id: "a", direction: "in" as const, width: 1 }] },
  ];

  it("reports floating inputs and unconnected outputs", () => {
    expect(analyzeErc(components, [])).toEqual([
      { code: "floating-input", severity: "error", objectId: "out", pinId: "a" },
      { code: "unconnected-output", severity: "warning", objectId: "in", pinId: "y" },
    ]);
  });

  it("reports width mismatches, multiple drivers, and ambiguous legacy wires", () => {
    const issues = analyzeErc(
      [
        { id: "a", pins: [{ id: "y", direction: "out" as const, width: 1 }] },
        { id: "b", pins: [{ id: "y", direction: "out" as const, width: 1 }] },
        { id: "out", pins: [{ id: "a", direction: "in" as const, width: 8 }] },
      ],
      [
        { id: "w1", bitWidth: 1, start: { componentId: "a", pinId: "y", role: "source" }, end: { componentId: "out", pinId: "a", role: "target" } },
        { id: "w2", start: { componentId: "b", pinId: "y", role: "source" }, end: { componentId: "out", pinId: "a", role: "target" } },
        { id: "legacy" },
      ],
      ["legacy"],
    );
    expect(issues.map((issue) => issue.code)).toEqual(["ambiguous-legacy-wire", "multiple-drivers", "width-mismatch"]);
  });
});
