import { describe, it } from "vitest";
import { livingLabsForWeakDomains, specialtyElectivesForWeakDomains } from "./domainLivingLabs";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
describe("dbg", () => {
  it("prints", () => {
    const fsm = livingLabsForWeakDomains(["fsm"], 5).map((l) => l.missionId);
    console.log("FSM", fsm);
    for (const id of fsm) {
      const c = SIGNAL_FOUNDRY.find((x) => x.id === id);
      console.log(id, c?.scaffold, c?.domainId);
    }
    console.log("spec", specialtyElectivesForWeakDomains(["fsm"], 3).map((l) => l.missionId));
    console.log(
      "match",
      fsm.some((id) => /mutex|edge|gray|traffic|seq/.test(id)),
    );
  });
});
