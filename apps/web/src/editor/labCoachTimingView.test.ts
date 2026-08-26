import { describe, expect, it } from "vitest";
import {
  labCoachClaBitLabel,
  labCoachClaDepth,
  labCoachComposeOkAttr,
  labCoachComposeState,
  labCoachDelayMark,
  labCoachNmhVolts,
  labCoachNmlVolts,
  labCoachPinLabel,
  labCoachVinVolts,
  labCoachVoltProbeLabel,
  labCoachVoltProbeNote,
  labCoachVoltTitle,
  labCoachComposeChip,
} from "./labCoachTimingView";

describe("lab coach timing leftovers", () => {
  it("keeps delay/volt/CLA labels and compose/probe notes", () => {
    expect(labCoachPinLabel("Y", 1)).toBe("Y=1");
    expect(labCoachDelayMark({ t: 2, label: "tpd", y: 1 })).toBe("t=2 tpd Y=1");
    expect(labCoachVoltTitle(undefined)).toBe("Levels");
    expect(labCoachVinVolts(1.2)).toBe("Vin=1.20V");
    expect(labCoachNmlVolts(0.4)).toBe("NML 0.4V");
    expect(labCoachNmhVolts(0.5)).toBe("NMH 0.5V");
    expect(labCoachComposeOkAttr(true)).toBe("1");
    expect(labCoachComposeState(false)).toBe("warn");
    expect(labCoachVoltProbeNote("v={v} {note}", 1.8, "high")).toBe("v=1.8 high");
    expect(labCoachClaDepth(3)).toBe("CLA depth ~3");
    expect(labCoachClaBitLabel({ i: 0, sum: 1, cOut: 0 })).toBe("[0] s1 c0");
    expect(labCoachVoltProbeLabel(1.8, "high")).toBe("1.8V high");
    expect(labCoachComposeChip("compose", "ok")).toBe("compose ok");
  });
});
