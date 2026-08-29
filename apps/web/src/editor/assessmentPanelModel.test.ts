import { describe, expect, it } from "vitest";
import { READINESS } from "../lib/foundryCurriculum";
import {
  EXAM_DRAFT_KEY,
  EXAM_DRAFT_MAX_MS,
  EXAM_WEAK_DOMAINS_KEY,
  clearExamDraft,
  clampExamIdx,
  examDraftSignature,
  examSecondsForMode,
  fillMissingExamResults,
  formatExamMmss,
  humanizeDomain,
  initialExamSeconds,
  isGradedClosedMode,
  nextExamSessionSeed,
  parseExamDraft,
  persistExamWeakDomains,
  practiceSessionOutcome,
  practiceWeakHref,
  readExamDraft,
  rebuildMissionHref,
  resolvePracticeWeakDomains,
  selectAssessmentItems,
  shortResultId,
  shouldPersistExamDraft,
  shouldRestoreExamDraft,
  voltageClass,
  voltageOut,
  voltageSpec,
  writeExamDraft,
  appendSubmitRow,
  buildAutosaveDraft,
  closedToolPassKinds,
  initialSessionSeed,
  isDelayedLocked,
  isExamDone,
  mergeCurrentAnswer,
  tickExamSeconds,
  type ExamDraft,
} from "./assessmentPanelModel";

describe("assessment panel model — exam timing and mode ports", () => {
  it("keeps closed-tool durations and practice as the short sit", () => {
    expect(examSecondsForMode("path")).toBe(60 * 60);
    expect(examSecondsForMode("exam")).toBe(45 * 60);
    expect(examSecondsForMode("heldout")).toBe(45 * 60);
    expect(examSecondsForMode("delayed")).toBe(45 * 60);
    expect(examSecondsForMode("practice")).toBe(15 * 60);
  });

  it("restores a live draft clock and ignores a zero leftover", () => {
    expect(initialExamSeconds("exam", { seconds: 12 } as ExamDraft)).toBe(12);
    expect(initialExamSeconds("path", { seconds: 0 } as ExamDraft)).toBe(3600);
    expect(initialExamSeconds("practice", null)).toBe(900);
  });

  it("formats the timer the panel already shows", () => {
    expect(formatExamMmss(0)).toBe("0:00");
    expect(formatExamMmss(61)).toBe("1:01");
    expect(formatExamMmss(45 * 60)).toBe("45:00");
  });

  it("treats exam/heldout/path/delayed as graded closed-tool modes", () => {
    expect(isGradedClosedMode("exam")).toBe(true);
    expect(isGradedClosedMode("heldout")).toBe(true);
    expect(isGradedClosedMode("path")).toBe(true);
    expect(isGradedClosedMode("delayed")).toBe(true);
    expect(isGradedClosedMode("practice")).toBe(false);
    expect(shouldRestoreExamDraft("path")).toBe(true);
    expect(shouldRestoreExamDraft("practice")).toBe(false);
  });
});

describe("assessment panel model — draft persistence", () => {
  it("rejects wrong mode, bad seed/idx, and expired drafts", () => {
    const now = 1_700_000_000_000;
    expect(parseExamDraft(null, "exam", now)).toBeNull();
    expect(parseExamDraft("{", "exam", now)).toBeNull();
    expect(
      parseExamDraft(JSON.stringify({ mode: "path", seed: 1, idx: 0, savedAt: now }), "exam", now),
    ).toBeNull();
    expect(
      parseExamDraft(
        JSON.stringify({ mode: "exam", seed: "x", idx: 0, savedAt: now }),
        "exam",
        now,
      ),
    ).toBeNull();
    expect(
      parseExamDraft(
        JSON.stringify({ mode: "exam", seed: 1, idx: 0, savedAt: now - EXAM_DRAFT_MAX_MS - 1 }),
        "exam",
        now,
      ),
    ).toBeNull();
  });

  it("round-trips a live draft through sessionStorage", () => {
    sessionStorage.clear();
    const draft: ExamDraft = {
      mode: "path",
      seed: 42,
      idx: 3,
      seconds: 1200,
      answers: { a: "1" },
      results: [{ id: "a", ok: true, score: 1 }],
      answer: "partial",
      savedAt: Date.now(),
    };
    writeExamDraft(draft);
    expect(sessionStorage.getItem(EXAM_DRAFT_KEY)).toContain('"mode":"path"');
    expect(readExamDraft("exam")).toBeNull();
    expect(readExamDraft("path")).toEqual(draft);
    clearExamDraft();
    expect(readExamDraft("path")).toBeNull();
  });

  it("throttles autosave unless content moved or 15s elapsed", () => {
    expect(shouldPersistExamDraft({ contentChanged: false, lastWriteAt: 0, now: 10 })).toBe(true);
    expect(shouldPersistExamDraft({ contentChanged: false, lastWriteAt: 1, now: 14_999 })).toBe(
      false,
    );
    expect(shouldPersistExamDraft({ contentChanged: false, lastWriteAt: 1, now: 15_001 })).toBe(
      true,
    );
    expect(shouldPersistExamDraft({ contentChanged: true, lastWriteAt: 1, now: 2 })).toBe(true);
  });

  it("signs drafts without the decaying clock", () => {
    expect(
      examDraftSignature({
        mode: "exam",
        seed: 9,
        idx: 1,
        answers: { q: "a" },
        answer: "b",
        results: [{ id: "q" }],
      }),
    ).toBe('exam|9|1|{"q":"a"}|b|1');
  });
});

describe("assessment panel model — result and CTA ports", () => {
  it("humanizes curriculum titles and never surfaces raw keys for unknown ids", () => {
    expect(humanizeDomain("boolean_algebra", "en")).toMatch(/boolean/i);
    expect(humanizeDomain("boolean_algebra", "pt-BR")).toMatch(/álgebra|booleana/i);
    expect(humanizeDomain("not_a_real_domain", "en")).toBe("not a real domain");
  });

  it("shortens result ids the way the result list already does", () => {
    expect(shortResultId("hold.path.foo")).toBe("foo");
    expect(shortResultId("hold.q1.bar")).toBe("bar");
    expect(shortResultId("prac.baz")).toBe("baz");
    expect(shortResultId("other.id")).toBe("other.id");
  });

  it("builds weak-domain practice and rebuild hrefs", () => {
    expect(practiceWeakHref([])).toBe("/quiz?mode=practice");
    expect(practiceWeakHref(["cmos", "fsm"])).toBe("/quiz?mode=practice&domains=cmos%2Cfsm");
    expect(rebuildMissionHref("sf.or-cover")).toBe("/?rebuildMission=sf.or-cover");
    expect(resolvePracticeWeakDomains(["cmos"], ["fsm"])).toEqual(["cmos"]);
    expect(resolvePracticeWeakDomains([], ["fsm"])).toEqual(["fsm"]);
  });

  it("persists weak domains for the practice handoff", () => {
    sessionStorage.clear();
    persistExamWeakDomains(["cmos"]);
    expect(JSON.parse(sessionStorage.getItem(EXAM_WEAK_DOMAINS_KEY) ?? "[]")).toEqual(["cmos"]);
  });

  it("clamps a restored index when the bank shrinks", () => {
    expect(clampExamIdx(9, 5)).toBe(4);
    expect(clampExamIdx(2, 5)).toBe(2);
    expect(clampExamIdx(0, 0)).toBe(0);
  });

  it("advances the per-sit seed the same way New form does", () => {
    expect(nextExamSessionSeed(1)).toBe(((1 + 9973) % 100000) + 1);
  });

  it("grades leftover blanks on time-up and computes practice readiness", () => {
    const items = [
      { id: "a", prompt: "A", domainId: "cmos", accept: ["1"] },
      { id: "b", prompt: "B", domainId: "cmos", accept: ["1"] },
    ];
    const filled = fillMissingExamResults(
      items,
      { a: "1" },
      [{ id: "a", ok: true, score: 1 }],
      (item, ans) => ({
        ok: ans === "1",
        score: ans === "1" ? 1 : 0,
      }),
    );
    expect(filled).toEqual([
      { id: "a", ok: true, score: 1 },
      { id: "b", ok: false, score: 0 },
    ]);

    const ready = practiceSessionOutcome([
      { id: "a", ok: true, score: 1 },
      { id: "b", ok: false, score: 0 },
    ]);
    expect(ready.avg).toBe(0.5);
    expect(ready.markReady).toBe(true);
    expect(ready.pass).toBe(0.5 >= READINESS.examOverall);
  });

  it("selects the same bank sizes the panel already uses", () => {
    expect(selectAssessmentItems("delayed", 7).length).toBe(5);
    expect(selectAssessmentItems("exam", 7).length).toBe(8);
    expect(selectAssessmentItems("heldout", 7).length).toBeGreaterThan(0);
    expect(selectAssessmentItems("path", 7).length).toBe(20);
    expect(selectAssessmentItems("practice", 7).length).toBe(5);
  });
});

describe("assessment panel model — voltage gatehouse", () => {
  it("keeps CMOS/TTL thresholds and the analog class/vout curve", () => {
    const cmos = voltageSpec("cmos");
    const ttl = voltageSpec("ttl");
    expect(cmos).toEqual({ volMax: 0.5, vohMin: 4.5, vilMax: 1.5, vihMin: 3.5 });
    expect(ttl).toEqual({ volMax: 0.4, vohMin: 2.4, vilMax: 0.8, vihMin: 2.0 });
    expect(voltageClass(0.2, ttl)).toBe("valid0");
    expect(voltageClass(2.2, ttl)).toBe("valid1");
    expect(voltageClass(1.2, ttl)).toBe("invalid");
    const midOut = voltageOut(1.4, ttl);
    expect(midOut).toBeGreaterThan(0);
    expect(midOut).toBeLessThan(5.1);
  });
});

describe("assessment panel model — leftover session ports", () => {
  it("boots seed, delayed lock, done, tick, merge, and pass kinds", () => {
    expect(initialSessionSeed({ seed: 9 })).toBe(9);
    expect(initialSessionSeed(null, 100_001)).toBe(2);
    expect(isDelayedLocked("delayed", false)).toBe(true);
    expect(isDelayedLocked("delayed", true)).toBe(false);
    expect(isDelayedLocked("exam", false)).toBe(false);
    expect(isExamDone(5, 5, 10)).toBe(true);
    expect(isExamDone(2, 5, 0)).toBe(true);
    expect(isExamDone(2, 5, 10)).toBe(false);
    expect(tickExamSeconds(1)).toBe(0);
    expect(tickExamSeconds(12)).toBe(11);
    expect(mergeCurrentAnswer({ a: "1" }, { id: "b" }, "  x ")).toEqual({ a: "1", b: "  x " });
    expect(mergeCurrentAnswer({ a: "1" }, { id: "b" }, "   ")).toEqual({ a: "1" });
    expect(closedToolPassKinds("exam")).toEqual({
      recordExam: true,
      markDelayed: false,
      markPath: false,
      unlockGate2: false,
    });
    expect(closedToolPassKinds("path").unlockGate2).toBe(true);
    expect(appendSubmitRow([], "q1", { ok: true, score: 1 })).toEqual([
      { id: "q1", ok: true, score: 1 },
    ]);
    expect(
      buildAutosaveDraft({
        mode: "exam",
        seed: 1,
        idx: 0,
        seconds: 9,
        answers: {},
        results: [],
        answer: "",
        now: 50,
      }).savedAt,
    ).toBe(50);
  });
});
