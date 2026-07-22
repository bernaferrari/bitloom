import { describe, expect, it } from "vitest";
import { seedForMissionId } from "./missionSeed";

describe("missionSeed catalog cmos/code seeds", () => {
  it("honors catalog cmos-inv and does not collapse to plain inverter when catalog says cmos-inv", () => {
    expect(seedForMissionId("sf.cmos-inv", "cmos-inv")).toBe("cmos-inv");
    expect(seedForMissionId("sf.cmos-inv")).toBe("cmos-inv");
    expect(seedForMissionId("sf.code-and", "code-and")).toBe("code-and");
    expect(seedForMissionId("sf.gate1-boss", "gate1-boss")).toBe("gate1-boss");
    expect(seedForMissionId("sf.blink", "inverter")).toBe("inverter");
    expect(seedForMissionId("sf.and")).toBe("and");
  });
});
