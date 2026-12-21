import { describe, expect, it } from "vitest";
import { gateEquation, signalDisplay, signalFocus } from "./signalPresentation";

describe("signal explanation values", () => {
  it("keeps zero distinct from one and unknown", () => {
    expect(signalDisplay(0, 0, 1)).toEqual({ text: "0", binary: "0", tone: "low" });
    expect(signalDisplay(1, 0, 1)).toEqual({ text: "1", binary: "1", tone: "high" });
    expect(signalDisplay(1, 1, 1)).toEqual({ text: "X", binary: "X", tone: "unknown" });
  });
  it("preserves partial unknown bits and masks observations to the port width", () => {
    expect(signalDisplay(0b1010, 0b0100, 4)).toEqual({ text: "1X10", binary: "1X10", tone: "unknown" });
    expect(signalDisplay(0x120, 0x100, 8)).toEqual({ text: "0x20", binary: "00100000", tone: "bus" });
    expect(signalDisplay(0, 0x80000000, 32).binary).toBe(`X${"0".repeat(31)}`);
    expect(signalDisplay(-1, 0, 32).text).toBe("0xFFFFFFFF");
  });
  it("reports the observed output without inventing a second gate evaluation", () => {
    expect(gateEquation("nand", ["0", "0"], "1")).toBe("NOT (0 AND 0) → 1");
    expect(gateEquation("xor", ["1", "1", "1"], "1")).toBe("1 XOR 1 XOR 1 → 1");
    expect(gateEquation("not", ["X"], "X")).toBe("NOT X → X");
    expect(gateEquation("dff", ["1"], "0")).toBeNull();
  });
  it("keeps every contextual overview quiet and supports explicit focused or All explanation", () => {
    expect(signalFocus([])).toEqual(new Set());
    expect(signalFocus(["stage"])).toEqual(new Set(["stage"]));
    const selected = Object.freeze(["a", "b", "a"]);
    expect([...signalFocus(selected)!]).toEqual(["a", "b"]);
    expect(selected).toEqual(["a", "b", "a"]);
    expect(signalFocus(["selected"], "all")).toBeNull();
    expect(signalFocus([], "all")).toBeNull();
  });
});

it("marks inverted inputs in observed gate equations", () => {
  expect(gateEquation("and", ["1","0"], "1", 2)).toBe("1 AND NOT 0 → 1");
});
