
import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { teachingSpineComplete, CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { steamHomeCta, steamStoreReady } from "./steamStore";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const host = readFileSync(join(here, "../editor/MissionRailHost.tsx"), "utf8");
const root = join(here, "../../../..");

const fullSpine = [
  ...CERTIFICATION_CAPSULE_IDS,
  ...CURRICULUM_STAGES.flatMap((s) => s.requiredIds),
];

describe("post-spine free play + Steam honesty", () => {
  it("sandbox CTAs appear when spine complete", () => {
    expect(teachingSpineComplete(fullSpine)).toBe(true);
    expect(app).toMatch(/data-free-play-sandbox/);
    expect(app).toMatch(/data-free-play-elective/);
    expect(app).toMatch(/data-free-play-arch/);
    expect(app).toMatch(/data-free-play-tree/);
    expect(app).toMatch(/data-free-play-replay/);
    expect(app).toMatch(/Spine cleared — sandbox open/);
    expect(host).toMatch(/coachToastCopy\("Spine cleared — sandbox open[^"]*"/);
    expect(host).toMatch(/role="complementary"/);
  });

  it("Steam store CTA refuses AppID 0 and setup doc exists", () => {
    expect(steamStoreReady(0)).toBe(false);
    const cta = steamHomeCta(0);
    expect(cta.ready).toBe(false);
    expect(cta.href).toBeNull();
    expect(existsSync(join(root, "apps/desktop/steam/SETUP_APPID.md"))).toBe(true);
    expect(existsSync(join(root, "apps/desktop/steam/app_build.vdf"))).toBe(true);
  });
});
