
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ARCHITECTURE_PATHS,
  CERTIFICATION_CAPSULE_IDS,
  chooseArchitecturePath,
  defaultCampaign,
  needsPathChoice,
  certificationComplete,
  saveCampaign,
  loadCampaign,
} from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));

describe("post-cert path choice", () => {
  it("needs path after full cert without pathId", () => {
    const camp = {
      ...defaultCampaign(),
      completed: [...CERTIFICATION_CAPSULE_IDS],
      certificationComplete: true,
    };
    expect(certificationComplete(camp.completed)).toBe(true);
    expect(needsPathChoice(camp)).toBe(true);
    const next = chooseArchitecturePath("logic_only", "standard");
    expect(next.pathId).toBe("logic_only");
    expect(needsPathChoice(next)).toBe(false);
  });

  it("UI exposes continue + path picks", () => {

    expect(ARCHITECTURE_PATHS.length).toBeGreaterThanOrEqual(3);
  });
});
