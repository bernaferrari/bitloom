import { expect, it } from "vitest";
import type { CohortRow } from "./cohort";
import { feedbackName, gradebook, gradebookCSV, matches } from "./gradebook";
import { stages } from "./path";
import { stageStatus } from "./rubric";

const example: CohortRow = {
  index: 0,
  fileName: "sample.bitloom.json",
  digest: "abc",
  error: null,
  outcomes: stages.map(() => "passed"),
  submittedEngine: "test",
  sameEngine: true,
  draft: false,
  adder: "absent",
  hasResponse: false,
};

it("keeps separate rows for repeated data and names, including invalid unscored files", () => {
  const book = gradebook(
    [
      example,
      { ...example, index: 1, hasResponse: true },
      { ...example, index: 2, error: "invalid", outcomes: [], digest: null },
    ],
    "half",
  );
  expect(book.entries.map((r) => r.score)).toEqual([3, 3, undefined]);
  expect(book.entries.map((r) => r.warnings)).toEqual([
    ["duplicate", "name"],
    ["duplicate", "name"],
    ["name"],
  ]);
  expect(book.entries.filter((r) => matches(r, "responses")).map((r) => r.index)).toEqual([1]);
  expect(book.counts.get("invalid")).toBe(1);
  expect(gradebookCSV(book)).toContain(
    '3,"sample.bitloom.json","",3,"half","invalid","invalid","invalid"',
  );
});

it("filters by first problem while awarding every passing circuit within the scope", () => {
  const row: CohortRow = {
    ...example,
    outcomes: [
      "passed",
      "passed",
      "failed",
      "passed",
      "missing",
      "missing",
      "missing",
      "missing",
      "missing",
    ],
  };
  const all = gradebook([row], "computer");
  expect(all.entries[0]).toMatchObject({ issue: "half", score: 3, group: "failed" });
  expect(all.counts.get("half")).toBe(1);
  expect(all.counts.has("word")).toBe(false);
  expect(gradebook([row], "and").entries[0]).toMatchObject({ score: 2, group: "passed" });
  const check = { pass: true, rows: [], right: 0, first: -1, open: 0 };
  expect(stageStatus("and", check, true)).toBe("passed");
  expect(stageStatus("computer", check, true)).toBe("failed");
  expect(stageStatus("computer", undefined, false)).toBe("missing");
});

it("quotes spreadsheet input and keeps the row number in returned filenames", () => {
  const name = '=2,"test".bitloom.json';
  const csv = gradebookCSV(
    gradebook([{ ...example, fileName: name, submittedEngine: "\u200b @formula" }], "not"),
  );
  expect(csv).toContain(`"'=2,""test"".bitloom.json"`);
  expect(csv).toContain(`"'\u200b @formula"`);
  expect(feedbackName(name, 2)).toBe("feedback-3--2-test-.bitloom.json");
});

it("scores forwarding criteria independently of the introductory stages and ROM", () => {
  const rows: CohortRow[] = [
    { ...example, draft: true, forwarding: [true, true, true, true, true, false, true, false] },
    { ...example, index: 1, forwarding: [true, true, true, false, false, true, true, true] },
    { ...example, index: 2 },
    { ...example, index: 3, error: "invalid", outcomes: [] },
  ];
  const book = gradebook(rows, "forwarding");
  expect(book.assigned).toEqual([
    "register",
    "memory",
    "writeback",
    "priority",
    "zero",
    "pipeline",
    "stale",
    "dropped",
  ]);
  expect(book.entries.map((row) => row.score)).toEqual([6, 6, 0, undefined]);
  expect(book.entries[0]?.warnings).not.toContain("rom");
  expect(book.entries.filter((row) => matches(row, "pipeline")).map((row) => row.index)).toEqual([
    0,
  ]);
  expect(book.counts.get("missing")).toEqual(1);
  expect(book.counts.has("register")).toBe(false);
  expect(book.counts.get("priority")).toEqual(1);
  expect(book.counts.has("zero")).toBe(false);
  expect(gradebookCSV(book)).toContain('4,"sample.bitloom.json","",8,"forwarding","invalid"');
  expect(gradebook(rows, "pipeline").entries[0]?.score).toBe(8);
  expect(gradebook(rows, "computer").entries[0]?.warnings).toContain("rom");
});
