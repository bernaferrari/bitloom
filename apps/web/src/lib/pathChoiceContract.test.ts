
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
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const homeSrc = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("post-cert path choice", () => {
  it("needs path after full cert without pathId", () => {
    const camp = {
      ...defaultCampaign(),
      completed: [...CERTIFICATION_CAPSULE_IDS],
      certificationComplete: true,
      pathId: undefined as string | undefined,
    };
    expect(certificationComplete(camp.completed)).toBe(true);
    expect(needsPathChoice(camp)).toBe(true);
    const next = chooseArchitecturePath("logic_only", "standard");
    expect(next.pathId).toBe("logic_only");
    expect(needsPathChoice(next)).toBe(false);
  });

  it("UI exposes continue + path picks", () => {
    expect(appSrc).toMatch(/data-path-handoff/);
    expect(appSrc).toMatch(/data-path-continue/);
    expect(appSrc).toMatch(/data-path-choice-toast/);
    expect(appSrc).toMatch(/pathChoiceNeeded/);

    expect(appSrc).toMatch(/Continue · Boolean craft|cta\.continueBoolean/);
    expect(appSrc).toMatch(/data-path-pick/);
    expect(homeSrc).toMatch(/data-path-pick/);
    expect(ARCHITECTURE_PATHS.length).toBeGreaterThanOrEqual(3);
  });
});
