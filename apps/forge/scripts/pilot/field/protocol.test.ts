import { it, expect } from "vitest";
import { blind, matchRatings, report } from "./report";
import { filename, schedule, validate, type Session, type Track } from "./protocol";

function sample(track: Track, id = 1, days = 0): Session {
  const visit = days ? "week" : "today";
  return {
    track,
    id,
    days,
    visit,
    protocol: "field-1",
    practice: days ? 0 : track === "lesson" ? 600 : 180,
    rows: schedule(track, id, visit).map((step) => ({
      ...step,
      outcome: "finished",
      verdict: "pass",
      interventions: 0,
      wrongTurns: 0,
      seconds: step.tool === "Bitloom" ? 60 : 120,
      explanation: track === "teacher" ? "" : "Synthetic answer",
    })),
  };
}

it.each(["editor", "teacher", "lesson"] as const)(
  "balances form and order in every block for %s",
  (track) => {
    const seen = new Set<string>();
    for (const id of [5, 6, 7, 8]) {
      const s = sample(track, id);
      expect(validate(s, filename(s))).toBe(s);
      const first = s.rows[0]!,
        last = s.rows.at(-1)!;
      seen.add(first.tool + " " + first.variant);
      if (track === "lesson") {
        const later = sample(track, id, 7).rows[0]!;
        expect(later.tool).toBe(first.tool);
        expect(later.variant).not.toBe(first.variant);
      } else {
        expect(first.tool).not.toBe(last.tool);
        expect(first.variant).not.toBe(last.variant);
      }
    }
    expect(seen.size).toBe(4);
  },
);

it("rejects schedule changes, invalid timings and incomplete records", () => {
  for (const patch of [
    { tool: "other" },
    { task: "diagnose" },
    { variant: "B" },
    { seconds: 600 },
    { seconds: -1 },
    { outcome: "stopped" },
    { verdict: "" },
    { interventions: null },
  ]) {
    const s = sample("editor");
    Object.assign(s.rows[0]!, patch);
    expect(() => validate(s, filename(s))).toThrow();
  }
  const s = sample("editor");
  s.rows.pop();
  expect(() => validate(s, filename(s))).toThrow();
  expect(() => validate(sample("lesson"), "field-lesson-1-week.json")).toThrow();
});

it("keeps lesson retention, missing returns, unresolved ratings and withdrawal denominators separate", () => {
  const sessions = [
    sample("lesson", 1),
    sample("lesson", 1, 7),
    sample("lesson", 3),
    sample("lesson", 5),
    sample("lesson", 5, 6),
    sample("lesson", 7, 7),
  ];
  const { key, cards } = blind(sessions);
  expect(Object.keys(cards[0]!).sort()).toEqual(["code", "score", "text"]);
  const a = cards.map((c) => ({ ...c, score: 2 }));
  const b = a.map((c) => (key[c.code]!.endsWith("1-week.json/0") ? { ...c, score: 1 } : c));
  expect(() => matchRatings(sessions, key, a, b.slice(1))).toThrow();
  const ratings = matchRatings(sessions, key, a, b);
  const result = report(sessions, ratings, { lesson: 1 });
  expect(result.withdrawn).toEqual({ lesson: 1, editor: null, teacher: null });
  expect(result.unmatchedFollowUps).toBe(1);
  expect(result.puzzleLearning[0]).toMatchObject({
    immediate: { attempted: 3 },
    daySeven: { attempted: 1, blindExplanations: { disagreement: 1 } },
    retainedPass: 1,
    missingFollowUp: 1,
    outsideDaySeven: 1,
  });
});

it("uses only matched passes for timing, retaining uncertain, assisted and failed attempts", () => {
  const editor = sample("editor");
  const uncertain = sample("editor", 2);
  uncertain.rows[0]!.verdict = "uncertain";
  const teacher = sample("teacher");
  teacher.rows[0]!.interventions = 1;
  Object.assign(teacher.rows[1]!, { outcome: "timeout", seconds: 600, verdict: "fail" });
  Object.assign(teacher.rows[2]!, { outcome: "stopped", verdict: "fail" });
  const result = report([editor, uncertain, teacher], {});
  expect(result.editorProductivity.tasks[0]).toMatchObject({
    bothPassed: 1,
    needsReview: 1,
    matchedPassMedianMinutes: { savedWithBitloom: 1 },
  });
  expect(result.teacherWorkflow.tasks).toHaveLength(4);
  expect(result.teacherWorkflow.tasks[0]!.bitloom.unassistedPass).toBe(0);
  expect(result.teacherWorkflow.tasks[1]).toMatchObject({
    bitloom: { timeouts: 1 },
    matchedPassMedianMinutes: { bitloom: null, comparison: null },
  });
  expect(result.teacherWorkflow.tasks[2]!.bitloom.stopped).toBe(1);
});
