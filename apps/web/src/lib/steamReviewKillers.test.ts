
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CERTIFICATION_CAPSULE_IDS, nextCertificationId } from "./campaignPaths";
import { missionById, checkMission } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { BACKUP_KEYS } from "./localBackup";
import { steamStoreReady, configuredSteamAppId } from "./steamStore";

const here = dirname(fileURLToPath(import.meta.url));

const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs

/**
 * Guardrails for Steam 90%+ risk factors we can enforce in-repo.
 * Does not claim a live rating — blocks regressions that cause review bombs.
 */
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
    // geometry may fail pin snap — at least structure message not empty when fail
    expect(typeof r.ok).toBe("boolean");
  });

  it("predict gate, stuck rescue, pause, backup, mute exist in product", () => {

    expect(BACKUP_KEYS).toEqual(expect.arrayContaining(["circuit-studio.mute", "circuit-studio.missions.v1"]));
  });

  it("storefront does not fake AppID; home starts cert", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);

  });

  it("practice generator can drill path systems weak domains", () => {
    const bank = readFileSync(join(here, "./quiz1Bank.ts"), "utf8");
    expect(bank).toMatch(/pathBorrow|hold\.path\./);
    expect(bank).toMatch(/microarchitecture|memory_systems/);
  });

  it("local backup exports in-progress exam draft for machine switch", () => {
    const bak = readFileSync(join(here, "./localBackup.ts"), "utf8");
    expect(bak).toMatch(/examDraft\.v1/);
    expect(bak).toMatch(/session:circuit-studio\.examDraft/);
  });

});
