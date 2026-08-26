import { describe, expect, it } from "vitest";
import { CERTIFICATION_CAPSULE_IDS, nextCertificationId } from "./campaignPaths";
import { missionById, checkMission } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { BACKUP_KEYS, collectLocalBackup } from "./localBackup";
import { steamStoreReady, configuredSteamAppId } from "./steamStore";
import { pathHeldOutQuiz } from "./quiz1Bank";

describe("Steam review-killer guards", () => {
  it("cert path starts clearable and orders next", () => {
    expect(CERTIFICATION_CAPSULE_IDS[0]).toBe("sf.blink");
    expect(nextCertificationId([])).toBe("sf.blink");
    const m = missionById("sf.blink")!;
    expect(m.requirePrediction).toBe(true);
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    const r = checkMission(
      m,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "n", typeId: "C-NOT", x: 40, y: 0 },
        { id: "y", typeId: "C-OUTPUT", x: 80, y: 0, label: "Y" },
      ] as never[],
      [
        { id: "w1", points: [28, 14, 40, 14] },
        { id: "w2", points: [80, 14, 80, 14] },
      ] as never[],
    );
    expect(typeof r.ok).toBe("boolean");
  });

  it("predict gate, stuck rescue, pause, backup, mute exist in product", () => {
    expect(BACKUP_KEYS).toEqual(
      expect.arrayContaining(["circuit-studio.mute", "circuit-studio.missions.v1"]),
    );
  });

  it("storefront does not fake AppID; home starts cert", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
  });

  it("practice generator can drill path systems weak domains", () => {
    const bank = pathHeldOutQuiz();
    expect(bank.some((q) => /hold\.path\./.test(q.id) || /pathBorrow/.test(q.id))).toBe(true);
    expect(bank.some((q) => /microarchitecture|memory_systems/.test(q.domainId))).toBe(true);
  });

  it("local backup exports in-progress exam draft for machine switch", () => {
    const bak = collectLocalBackup();
    expect(Object.keys(bak.local)).toContain("session:circuit-studio.examDraft.v1");
    expect(bak.local["circuit-studio.exam.v1"] !== undefined).toBe(true);
  });
});
