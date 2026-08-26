import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";

describe("cert lamp seeds + canvas calm chrome", () => {
  it("Gate-1 cert seeds light Living Device lamps (LED/PIXEL)", () => {
    const byId = Object.fromEntries(SIGNAL_FOUNDRY.map((c) => [c.id, c]));
    const missing: string[] = [];
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      const cap = byId[id];
      if (!cap?.seed || cap.seed === "blank") continue;
      if (!seedForMissionId(id, cap.seed) && !seedForMissionId(id)) {
        missing.push(`${id}:${cap.seed}`);
      }
    }
    expect(missing, missing.join(", ")).toEqual([]);

    for (const [id, seed] of [
      ["sf.and", "and"],
      ["sf.mux21", "mux21"],
      ["sf.cmp-eq", "cmp-eq"],
      ["sf.or-static", "or"],
      ["sf.cmos-inv", "cmos-inv"],
      ["sf.gate1-boss", "gate1-boss"],
      ["sf.fsm-toggle", "fsm-toggle"],
      ["sf.shift-reg", "shift-reg"],
      ["sf.reg-hold", "reg-hold"],
      ["sf.timing-delay", "timing-not"],
    ] as const) {
      expect(seedForMissionId(id, seed) ?? seedForMissionId(id), id).toBeTruthy();
    }
    expect(seedForMissionId("sf.half-add")).toBeTruthy();
    expect(seedForMissionId("sf.full-add")).toBeTruthy();

    const r = checkMission(
      missionById("sf.and")!,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
        { id: "g", typeId: "C-AND", x: 80, y: 20, label: "" },
        { id: "y", typeId: "C-LED", x: 160, y: 20, label: "Y" },
      ] as never[],
      [
        { id: "w1", points: [28, 14, 80, 14] },
        { id: "w2", points: [28, 54, 80, 34] },
        { id: "w3", points: [120, 28, 160, 28] },
      ] as never[],
    );
    expect(r.missingOutputs ?? []).toEqual([]);
  });
});
