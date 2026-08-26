import { describe, expect, it } from "vitest";
import {
  cloneFets,
  forgeCheckClass,
  forgeCheckLine,
  forgeFetCountLabel,
  forgeFetLine,
  forgeHasInputB,
  forgeHeading,
  forgePinLabel,
  forgeYLabel,
} from "./cmosForgeNetworkModel";

describe("cmos forge network leftovers", () => {
  it("keeps heading, FET lines, stim labels, and check copy", () => {
    expect(forgeHeading("INV")).toBe("CMOS Forge · INV");
    expect(forgeFetCountLabel(4)).toBe("4 FETs");
    expect(forgeFetLine({ id: "p1", gate: "A", a: "vdd", b: "y" })).toBe("p1: g=A · vdd—y");
    expect(forgePinLabel("A", "1")).toBe("A=1");
    expect(forgeYLabel("0")).toBe("Y = 0");
    expect(forgeHasInputB(["A", "B"])).toBe(true);
    expect(forgeCheckClass(true)["border border-emerald-500/30 bg-emerald-500/10"]).toBe(true);
    expect(forgeCheckLine(false)).toBe("Network check: issues");
    expect(cloneFets([{ id: "n1", kind: "nmos", gate: "A", a: "y", b: "gnd" }])).toHaveLength(1);
  });
});
