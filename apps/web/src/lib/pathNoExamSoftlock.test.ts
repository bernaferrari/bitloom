
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  needsPathChoice,
  defaultCampaign,
  chooseArchitecturePath,
  loadCampaign,
  saveCampaign,
  CERTIFICATION_CAPSULE_IDS,
  certificationComplete,
  readyForArchitecturePath,
} from "./campaignPaths";
import { resetExamRecord, examPassed } from "./examGate";

describe("path unlock without exam softlock", () => {
  beforeEach(() => {
    localStorage.clear();
    resetExamRecord();
  });

  it("after 17/17 cert, path choice works without exam pass", () => {
    expect(examPassed()).toBe(false);
    const completed = [...CERTIFICATION_CAPSULE_IDS];
    expect(certificationComplete(completed)).toBe(true);
    saveCampaign({
      ...defaultCampaign(),
      completed,
      certificationComplete: true,
    });
    expect(needsPathChoice(loadCampaign())).toBe(true);
    chooseArchitecturePath("riscv", "standard");
    expect(needsPathChoice(loadCampaign())).toBe(false);
    expect(loadCampaign().pathId).toBe("riscv");
    expect(examPassed()).toBe(false);
  });

  it("readyForArchitecturePath does not require exam", () => {
    const completed = [...CERTIFICATION_CAPSULE_IDS];
    const camp = {
      ...defaultCampaign(),
      completed,
      certificationComplete: true,
      gate1StaticReady: true,
    };
    expect(examPassed()).toBe(false);
    expect(readyForArchitecturePath(camp)).toBe(true);
  });

});
