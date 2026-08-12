
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  delayedReady,
  delayedReadyOrDebug,
  loadDelayed,
  markCertFinishedForDelay,
  markDelayedComplete,
} from "./delayedRetrieval";
import { timedGate1Exam, scoreExamForm } from "./quiz1Bank";

const here = dirname(fileURLToPath(import.meta.url));

describe("delayed retrieval completion", () => {

  it("cooldown gate and complete flag", () => {
    localStorage.removeItem("circuit-studio.delayed.v1");
    expect(delayedReady()).toBe(false);
    markCertFinishedForDelay();
    expect(loadDelayed().unlockedAt).toBeTruthy();
    // not ready until cooldown unless debug
    expect(delayedReady(Date.now())).toBe(false);
    const later = (loadDelayed().unlockedAt ?? 0) + 1000 * 60 * 60 * 13;
    expect(delayedReady(later)).toBe(true);
    markDelayedComplete();
    expect(loadDelayed().completedAt).toBeTruthy();
    expect(delayedReady(later)).toBe(false); // completed
  });

  it("timed battery still grades", () => {
    const items = timedGate1Exam(3);
    const answers: Record<string, string> = {};
    for (const q of items) answers[q.id] = q.keyPhrases.join(" ");
    const r = scoreExamForm(items, answers);
    expect(r.overall).toBeGreaterThan(0.5);
  });
});
