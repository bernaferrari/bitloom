import { describe, expect, it } from "vitest";
import { coachFirstFail, coachFirstFailKey, type MissionCheck } from "./missions";

const base: MissionCheck = {
  ok: false,
  missingInputs: [],
  missingOutputs: [],
  rows: [],
  passed: 0,
  total: 4,
  message: "truth mismatch",
  failRow: 1,
  failOutputs: ["Y"],
  failIn: { A: "0", B: "1" },
};

describe("vector-aware first-fail coach (MIT backward trace)", () => {
  it("unknown mission with fail vector routes to coach.vectorBackward", () => {
    expect(coachFirstFailKey(base, { id: "sf.unknown-lab" } as any)).toBe("coach.vectorBackward");
    const en = coachFirstFail(base, { id: "sf.unknown-lab" } as any, "en");
    expect(en).toMatch(/Living Device/i);
    expect(en).toMatch(/Y/);
    expect(en).toMatch(/A=0/);
    expect(en).toMatch(/B=1/);
    expect(en).not.toMatch(/coach\.vectorBackward|coach\.failVectorTip/);
    const pt = coachFirstFail(base, { id: "sf.unknown-lab" } as any, "pt-BR");
    expect(pt).toMatch(/Dispositivo Vivo/i);
    expect(pt).toMatch(/Y/);
    expect(pt).toMatch(/A=0/);
  });

  it("sf.full-add keeps specialist coaching and names the failing vector", () => {
    expect(coachFirstFailKey(base, { id: "sf.full-add" } as any)).toBe("coach.fullAdd");
    const en = coachFirstFail(base, { id: "sf.full-add" } as any, "en");
    expect(en.toLowerCase()).toMatch(/full|carry|sum|add/);
    expect(en).toMatch(/A=0/);
    expect(en).toMatch(/Living Device/i);
    expect(en).not.toMatch(/coach\.failVectorTip/);
  });

  it("wire build failures stay on buildFirst without vector hijack", () => {
    const wire: MissionCheck = {
      ...base,
      message: "wire the output pin",
      failOutputs: ["Y"],
      failIn: { A: "1" },
    };
    expect(coachFirstFailKey(wire, { id: "sf.mystery" } as any)).toBe("coach.buildFirst");
  });
});
