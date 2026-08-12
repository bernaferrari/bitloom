
import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { teachingSpineComplete, CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { steamHomeCta, steamStoreReady } from "./steamStore";

const here = dirname(fileURLToPath(import.meta.url));

const root = join(here, "../../../..");

const fullSpine = [
  ...CERTIFICATION_CAPSULE_IDS,
  ...CURRICULUM_STAGES.flatMap((s) => s.requiredIds),
];

describe("post-spine free play + Steam honesty", () => {
  it("sandbox CTAs appear when spine complete", () => {
    expect(teachingSpineComplete(fullSpine)).toBe(true);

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
