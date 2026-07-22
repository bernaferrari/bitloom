
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { domainById } from "./foundryCurriculum";
import { domainCopy } from "./foundryCopy";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
const quizPage = readFileSync(join(here, "../pages/QuizPage.tsx"), "utf8");

describe("exam result stranger CTAs", () => {
  it("humanizes weak domains via foundry titles and offers retry/practice/home", () => {
    expect(panel).toMatch(/function humanizeDomain/);
    expect(panel).toMatch(/domainById|domainCopy/);
    expect(panel).toMatch(/data-exam-retry/);
    expect(panel).toMatch(/data-exam-new-form/);
    expect(panel).toMatch(/quiz\.readinessDisclaimer/);
    expect(panel).toMatch(/quiz\.pathUnlockNote/);
    expect(panel).not.toMatch(/Internal readiness only/);
    expect(panel).toMatch(/newFormSession|setSessionSeed/);
    expect(panel).toMatch(/data-exam-practice/);
    expect(panel).toMatch(/data-exam-home/);
    expect(panel).toMatch(/data-exam-weak-domains/);
    expect(panel).toMatch(/retrySession/);
    // in-progress chrome must not leak snake_case domain ids to strangers
    expect(panel).toMatch(/humanizeDomain\(current\(\)!\.domainId/);
    expect(panel).toMatch(/quiz\.itemProgress/);
    expect(panel).toMatch(/data-exam-row/);
    expect(panel).toMatch(/humanizeDomain\(it\.domainId/);
    // result list must not be bare {r.id} only
    expect(panel).not.toMatch(/<span>\{r\.id\}<\/span>/);
    expect(panel).not.toMatch(/>\s*Item \{/);
    expect(panel).not.toMatch(/items\(\)\.length\} · \{current\(\)\?\.domainId\}/);
    expect(quizPage).toMatch(/domainById|domainCopy/);
    // gate-2 path domains must not stay snake_case for strangers
    for (const id of ["microarchitecture", "memory_systems", "interconnect", "computer_org"] as const) {
      const d = domainById(id)!;
      expect(d, id).toBeTruthy();
      expect(domainCopy(id, "en", d).title).not.toMatch(/_/);
      expect(domainCopy(id, "pt-BR", d).title).not.toBe(domainCopy(id, "en", d).title);
      expect(domainCopy(id, "pt-BR", d).title.length).toBeGreaterThan(3);
    }
    expect(domainCopy("boolean_algebra", "en", domainById("boolean_algebra")!).title).toMatch(/Boolean/i);
  });
});
