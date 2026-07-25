import { describe, it } from "vitest";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
describe("dbg", () => {
  it("prints", () => {
    console.log("bool4", livingLabsForWeakDomains(["boolean_algebra"], 4).map((l) => l.missionId));
    console.log("bool5", livingLabsForWeakDomains(["boolean_algebra"], 5).map((l) => l.missionId));
    console.log("bool3", livingLabsForWeakDomains(["boolean_algebra"], 3).map((l) => l.missionId));
    console.log("fsm5", livingLabsForWeakDomains(["fsm"], 5).map((l) => l.missionId));
  });
});
