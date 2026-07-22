
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { listResetKeys, PROGRESS_RESET_KEYS } from "./softlockRecovery";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;

const homeSrc = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const barSrc = readFileSync(join(here, "../../docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");

/**
 * Honest product-loop surface for MIT teaching + Steam stranger readiness.
 * Does not claim live Steam rating or AppID.
 */
describe("product loop (cert → path → stages)", () => {
  it("cert 17 + 6 stages + path continue exist", () => {
    expect(CERTIFICATION_CAPSULE_IDS).toHaveLength(17);
    expect(CURRICULUM_STAGES.length).toBeGreaterThanOrEqual(6);
    expect(appSrcAll).toMatch(/Build first light/);
    expect(appSrcAll).toMatch(/Run Core lab Sum/);
    expect(appSrcAll).toMatch(/data-path-continue/);
    expect(appSrcAll).toMatch(/Continue · Boolean craft|cta\.continueBoolean/);
    expect(appSrcAll).toMatch(/Lock Y=0 · assemble ALU|Assemble ALU/);
    expect(appSrcAll).toMatch(/Fill CPI defense/);
    expect(appSrcAll).toMatch(/MISSION CLEARED|status\.missionCleared/);
    expect(homeSrc).toMatch(/data-start-cert/);
  });

  it("softlock escapes on home and studio; Steam AppID stays honest", () => {
    expect(homeSrc).toMatch(/data-reset-progress|resetLocalProgress/);
    expect(appSrcAll).toMatch(/data-reset-progress/);
    expect(PROGRESS_RESET_KEYS.join(" ")).toMatch(/missions/);
    expect(listResetKeys().length).toBeGreaterThan(5);
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(barSrc).toMatch(/Not claimable|appid: 0|AppID/);
  });
});
