import { describe, expect, it } from "vitest";
import {
  coreLabErrorMessage,
  coreLabMismatchDetail,
  coreLabModeClass,
  coreLabPassAttr,
  coreLabPassLooksOk,
  coreLabProgClass,
  coreLabRegLabel,
  coreLabSupportDetail,
  coreLabTraceLine,
  defaultCoreLabMode,
} from "./coreLabPanelModel";

describe("core lab panel leftovers", () => {
  it("keeps default mode, pass attrs, labels, and support topic", () => {
    expect(defaultCoreLabMode(undefined)).toBe("single");
    expect(coreLabErrorMessage(new Error("boom"))).toBe("boom");
    expect(coreLabMismatchDetail([{ reg: 2, want: 1, got: 0 }])).toBe("x2 want 1 got 0");
    expect(coreLabPassLooksOk("PASS · cpi")).toBe(true);
    expect(coreLabPassAttr("FAIL")).toBe("0");
    expect(coreLabProgClass(true)["border-violet-400/50 bg-violet-500/15"]).toBe(true);
    expect(
      coreLabModeClass(true, "border-emerald-400/40 bg-emerald-500/10")[
        "border-emerald-400/40 bg-emerald-500/10"
      ],
    ).toBe(true);
    expect(coreLabRegLabel(3, 7)).toBe("x3=7");
    expect(coreLabTraceLine(4, "addi", " stall")).toBe("[4] addi stall");
    expect(coreLabSupportDetail()).toEqual({ topic: "testStructure" });
  });
});
