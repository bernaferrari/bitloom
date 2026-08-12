
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CERTIFICATION_CAPSULE_IDS,
  needsPathChoice,
  defaultCampaign,
  certificationComplete,
} from "./campaignPaths";
import { examPassed, loadExamRecord, recordExamPass, saveExamRecord, defaultExamRecord } from "./examGate";
import { missionBySeed } from "./missions";
import { timedGate1Exam, scoreExamForm } from "./quiz1Bank";

const here = dirname(fileURLToPath(import.meta.url));

describe("exam readiness vs freeplay (no softlocks)", () => {
  beforeEach(() => {
    saveExamRecord(defaultExamRecord());
  });

  it("blank seed is freeplay — no mission auto-attach", () => {
    expect(missionBySeed("blank")).toBeUndefined();

  });

  it("exam pass is badge only — path choice still needs full cert", () => {
    expect(examPassed()).toBe(false);
    recordExamPass(0.9);
    expect(examPassed()).toBe(true);
    expect(loadExamRecord().passed).toBe(true);
    // full cert without path still needs path choice; exam does not skip cert
    const camp = {
      ...defaultCampaign(),
      completed: [...CERTIFICATION_CAPSULE_IDS],
      certificationComplete: true,
    };
    expect(certificationComplete(camp.completed)).toBe(true);
    expect(needsPathChoice(camp)).toBe(true);
    // incomplete cert: exam does not unlock path
    const mid = {
      ...defaultCampaign(),
      completed: ["sf.blink"],
      certificationComplete: false,
    };
    expect(needsPathChoice(mid)).toBe(false);

  });

  it("timed exam form is scorable with key-phrase answers", () => {
    const form = timedGate1Exam(4);
    expect(form.length).toBeGreaterThanOrEqual(4);
    const answers: Record<string, string> = {};
    for (const q of form) {
      answers[q.id] = q.keyPhrases.join(" ");
    }
    const scored = scoreExamForm(form, answers);
    expect(scored.overall).toBeGreaterThan(0.5);
    expect(typeof scored.pass).toBe("boolean");
  });
});
