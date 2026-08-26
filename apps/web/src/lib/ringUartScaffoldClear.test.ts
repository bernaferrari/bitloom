import { describe, expect, it } from "vitest";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";

describe("ring3 and uart-shift I/O scaffolds", () => {
  it("seeds are I/O only", () => {
    for (const id of ["sf.ring3", "sf.uart-shift"] as const) {
      const m = missionById(id)!;
      expect(m, id).toBeTruthy();
      expect(recommendedPlaceType(m, []), id).toBe("C-REGISTER");
    }
  });

  it("needs three registers", () => {
    for (const id of ["sf.ring3", "sf.uart-shift"]) {
      const m = missionById(id)!;
      expect(buildScaffoldHint(m).length).toBeGreaterThan(10);
      expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
      expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }, { typeId: "C-REGISTER" }])).toBe(
        "C-REGISTER",
      );
      expect(
        recommendedPlaceType(m, [
          { typeId: "C-REGISTER" },
          { typeId: "C-REGISTER" },
          { typeId: "C-REGISTER" },
        ]),
      ).toBeNull();
      const io = [
        { id: "c", typeId: "C-INPUT", x: 0, y: 0, label: id === "sf.uart-shift" ? "SI" : "CLK" },
        ...(id === "sf.uart-shift"
          ? [{ id: "clk", typeId: "C-INPUT", x: 0, y: 40, label: "CLK" }]
          : []),
        { id: "q0", typeId: "C-LED", x: 200, y: 0, label: "Q0" },
        { id: "q1", typeId: "C-LED", x: 200, y: 40, label: "Q1" },
        { id: "q2", typeId: "C-LED", x: 200, y: 80, label: "Q2" },
      ] as never[];
      const r = checkMission(m, io, [] as never[]);
      expect(r.ok, id).toBe(false);
      expect(r.message || "", id).toMatch(/3×REGISTER|Ring3|UART/i);
    }
  });
});
