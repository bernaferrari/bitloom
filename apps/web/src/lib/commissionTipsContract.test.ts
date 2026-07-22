import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";

/** High-traffic commissions that strangers hit after cert openers. */
const COMMISSIONS = [
  "sf.cmos-inv",
  "sf.cmos-nand",
  "sf.fsm-door",
  "sf.fsm-toggle",
  "sf.shift-reg",
  "sf.uart-shift",
  "sf.rv32i-sum",
  "sf.rv32i-build",
  "sf.alu-w4",
  "sf.alu-or",
  "sf.add-w4",
  "sf.add2",
  "sf.reg-w4",
  "sf.gray2",
  "sf.pla-sop",
  "sf.mutex-light",
  "sf.traffic",
  "sf.jk-ff",
  "sf.sr-nor",
  "sf.dec24",
  "sf.pri-enc",
  "sf.cmp-gt",
  "sf.setup-live",
  "sf.ring3",
] as const;

describe("commission stuck tips", () => {
  it("covers stage spine commissions", () => {
    for (const id of COMMISSIONS) {
      const t = notTipForMission(id);
      expect(t, id).not.toBeNull();
      expect(t!.goal.length, id).toBeGreaterThan(3);
      expect(t!.place.length, id).toBeGreaterThan(3);
      expect(t!.truth.length, id).toBeGreaterThan(3);
    }
  });

  it("keeps key pedagogy phrases", () => {
    expect(notTipForMission("sf.mutex-light")!.truth.toLowerCase()).toMatch(/multi|one-hot|safe/);
    expect(notTipForMission("sf.rv32i-sum")!.blurb.toLowerCase()).toMatch(/run|build|core/);
    expect(notTipForMission("sf.cmos-inv")!.truth.toLowerCase()).toMatch(/mid|illegal|fight|soft/);
    expect(notTipForMission("sf.pri-enc")!.goal.toLowerCase()).toMatch(/a beat|priority/);
  });
});
