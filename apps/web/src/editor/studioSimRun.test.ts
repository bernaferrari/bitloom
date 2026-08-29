import { describe, expect, it } from "vitest";
import {
  isPackedBusInput,
  nextPackedInputBits,
  nextScalarDrive,
  scaffoldSimDecision,
  ercAnalyzeInline,
  speakerRiseFromValues,
  studioSimRequiresExplanation,
} from "./studioSimRun";

describe("studio sim run leftover", () => {
  it("pauses blueprint and closed-tool scaffolds, otherwise runs", () => {
    expect(
      scaffoldSimDecision({ blueprintMode: true, scaffold: "living", allowSim: true }),
    ).toEqual({
      kind: "pause",
      announce: false,
    });
    expect(
      scaffoldSimDecision({ blueprintMode: false, scaffold: "blueprint", allowSim: true }),
    ).toEqual({
      kind: "pause",
      announce: false,
    });
    expect(
      scaffoldSimDecision({ blueprintMode: false, scaffold: "limited", allowSim: false }),
    ).toEqual({
      kind: "pause",
      announce: true,
    });
    expect(
      scaffoldSimDecision({ blueprintMode: false, scaffold: "living", allowSim: true }),
    ).toEqual({
      kind: "run",
    });
  });

  it("increments packed bus bits from the LSB and toggles scalar drives", () => {
    expect(isPackedBusInput("C-BUS8-INPUT")).toBe(true);
    expect(isPackedBusInput("C-INPUT")).toBe(false);
    expect(nextPackedInputBits(["0", "0", "0"])).toEqual(["0", "0", "1"]);
    expect(nextPackedInputBits(["0", "1", "1"])).toEqual(["1", "0", "0"]);
    expect(nextPackedInputBits(["1", "1", "1"])).toEqual(["0", "0", "0"]);
    expect(nextScalarDrive("0")).toBe("1");
    expect(nextScalarDrive("1")).toBe("0");
  });

  it("requires explanation for sequential cells", () => {
    expect(studioSimRequiresExplanation("C-DFF")).toBe(true);
    expect(studioSimRequiresExplanation("C-RAM8")).toBe(true);
    expect(studioSimRequiresExplanation("C-AND")).toBe(false);
  });

  it("uses the inline ERC path below 500 parts+wires", () => {
    expect(ercAnalyzeInline(10, 10)).toBe(true);
    expect(ercAnalyzeInline(400, 100)).toBe(false);
  });

  it("detects a rising speaker edge from sim values", () => {
    const prev = new Map<string, string>([["spk", "0"]]);
    expect(speakerRiseFromValues({ "spk:a": "1" }, [{ id: "spk", label: "SPK" }], prev)).toBe(true);
    expect(prev.get("spk")).toBe("1");
    expect(speakerRiseFromValues({ "spk:a": "1" }, [{ id: "spk" }], prev)).toBe(false);
  });
});
