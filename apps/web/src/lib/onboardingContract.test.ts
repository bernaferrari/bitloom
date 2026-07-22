
import { describe, expect, it, beforeEach } from "vitest";
import {
  ONBOARD_STEPS,
  dismissOnboard,
  loadOnboard,
  markOnboardStep,
  onboardComplete,
  saveOnboard,
} from "./onboardingChecklist";
import { BACKUP_KEYS } from "./localBackup";

describe("first-hour onboarding checklist", () => {
  beforeEach(() => {
    localStorage.removeItem("circuit-studio.onboarding.v1");
  });

  it("tracks MIT loop steps without wall of text", () => {
    expect(ONBOARD_STEPS.map((s) => s.id)).toEqual([
      "open_quest",
      "predict",
      "place_or_seed",
      "test_structure",
      "next_mission",
    ]);
    let s = loadOnboard();
    expect(s.dismissed).toBe(false);
    s = markOnboardStep("open_quest");
    s = markOnboardStep("predict");
    expect(s.done).toEqual(expect.arrayContaining(["open_quest", "predict"]));
    expect(onboardComplete(s)).toBe(false);
    for (const step of ONBOARD_STEPS) s = markOnboardStep(step.id);
    expect(onboardComplete(s)).toBe(true);
    s = dismissOnboard();
    expect(s.dismissed).toBe(true);
  });

  it("onboarding state is backup-backed for machine switch", () => {
    expect(BACKUP_KEYS).toEqual(expect.arrayContaining(["circuit-studio.onboarding.v1"]));
  });
});
