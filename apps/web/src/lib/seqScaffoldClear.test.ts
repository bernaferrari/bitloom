import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType, scaffoldMissingTaughtGate } from "./firstHour";

describe("sequential cert I/O scaffolds", () => {
  it("seeds are I/O only for reg-hold, shift-reg, fsm-toggle", () => {
    for (const id of ["sf.reg-hold", "sf.shift-reg", "sf.fsm-toggle"] as const) {
      const m = missionById(id)!;
      expect(m, id).toBeTruthy();
      expect(recommendedPlaceType(m, []), id).toMatch(/C-REGISTER|C-XOR/);
    }
    expect(recommendedPlaceType(missionById("sf.fsm-toggle")!, [])).toBe("C-XOR");
  });

  it("structure coaches missing devices", () => {
    const hold = missionById("sf.reg-hold")!;
    expect(buildScaffoldHint(hold)).toMatch(/REGISTER/i);
    expect(recommendedPlaceType(hold, [])).toBe("C-REGISTER");
    const io = [
      { id: "d", typeId: "C-INPUT", x: 0, y: 0, label: "D" },
      { id: "c", typeId: "C-INPUT", x: 0, y: 40, label: "CLK" },
      { id: "q", typeId: "C-LED", x: 200, y: 20, label: "Q" },
    ] as never[];
    const r = checkMission(hold, io, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/REGISTER/i);

    const sh = missionById("sf.shift-reg")!;
    expect(recommendedPlaceType(sh, [{ typeId: "C-REGISTER" }])).toBe("C-REGISTER");
    expect(scaffoldMissingTaughtGate(sh, [{ typeId: "C-REGISTER" }])).toBe(true);
    const r2 = checkMission(sh, io, [] as never[]);
    expect(r2.ok).toBe(false);
    expect(r2.message || "").toMatch(/two REGISTER/i);

    const tog = missionById("sf.fsm-toggle")!;
    expect(recommendedPlaceType(tog, [])).toBe("C-XOR");
    const r3 = checkMission(tog, io, [] as never[]);
    expect(r3.ok).toBe(false);
    expect(r3.message || "").toMatch(/XOR|REGISTER/i);
  });
});
