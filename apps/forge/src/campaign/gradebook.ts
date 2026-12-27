import { csvCell } from "../grading/csv";
import { SIMULATOR_VERSION } from "../grading/signals";
import type { CohortRow } from "./cohort";
import { COMPUTER_TEST_VERSION } from "./evidence";
import { stages, type Stage } from "./path";
import { HARDWARE_RUBRIC, type StageStatus } from "./rubric";
import { FORWARD_CRITERIA, FORWARD_RUBRIC } from "./forwarding";

export type ReviewGroup = "passed" | "failed" | "missing" | "invalid";
export type Assignment = Stage | "forwarding";
export type Criterion = Stage | (typeof FORWARD_CRITERIA)[number]["id"];
export type Selection = ReviewGroup | Criterion | "all" | "warnings" | "responses";

function forwardingOutcomes(row: CohortRow): StageStatus[] {
  if (row.error) return [];
  if (row.forwarding === "available") throw Error("Replay forwarding work before grading.");
  if (!row.forwarding) return FORWARD_CRITERIA.map(() => "missing");
  return row.forwarding.map((pass) => (pass ? "passed" : "failed"));
}

function repeats(values: (string | null)[]) {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    if (value === null) continue;
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return repeated;
}

// A filename is a label, never a student ID. Preserve every row, including
// repeated basenames, duplicate uploads and files which could not be scored.
export function gradebook(rows: CohortRow[], through: Assignment) {
  const forwarding = through === "forwarding";
  const assigned: Criterion[] = forwarding
    ? FORWARD_CRITERIA.map(({ id }) => id)
    : stages.slice(0, stages.indexOf(through) + 1);
  const sameName = repeats(rows.map((row) => row.fileName));
  const sameBytes = repeats(rows.map((row) => row.digest));
  const counts = new Map<Selection, number>();
  const count = (key: Selection) => counts.set(key, (counts.get(key) ?? 0) + 1);
  const entries = rows.map((source) => {
    const row =
      forwarding && source.forwardingError ? { ...source, error: source.forwardingError } : source;
    const outcomes = forwarding ? forwardingOutcomes(row) : row.outcomes.slice(0, assigned.length);
    const first = outcomes.findIndex((status) => status !== "passed");
    const group: ReviewGroup = row.error ? "invalid" : (outcomes[first] ?? "passed");
    // A missing assignment has no first failing criterion.
    const issue = forwarding && group === "missing" ? undefined : assigned[first];
    const warnings: ("duplicate" | "name" | "engine" | "rom")[] = [];
    if (row.digest && sameBytes.has(row.digest)) warnings.push("duplicate");
    if (sameName.has(row.fileName)) warnings.push("name");
    if (!row.error && !row.sameEngine) warnings.push("engine");
    if (row.draft && !forwarding) warnings.push("rom");
    count("all");
    count(group);
    if (issue) count(issue);
    if (warnings.length) count("warnings");
    if (row.hasResponse) count("responses");
    return {
      ...row,
      outcomes,
      group,
      issue,
      warnings,
      score: row.error ? undefined : outcomes.filter((status) => status === "passed").length,
    };
  });
  return {
    entries,
    assigned,
    through,
    counts,
    rubric: forwarding ? FORWARD_RUBRIC : HARDWARE_RUBRIC,
  };
}

export type Gradebook = ReturnType<typeof gradebook>;
export type Entry = Gradebook["entries"][number];

export function matches(row: Entry, selection: Selection) {
  if (selection === "all") return true;
  if (selection === "warnings") return row.warnings.length > 0;
  if (selection === "responses") return row.hasResponse;
  return row.group === selection || row.issue === selection;
}

export function gradebookCSV({ assigned, entries, through, rubric }: Gradebook) {
  const rows = [
    [
      "row",
      "file",
      "score",
      "maxScore",
      "through",
      ...assigned,
      "firstIssue",
      "error",
      "warnings",
      "unscoredAdder32",
      "hasResponse",
      "submittedEngine",
      "simulatorVersion",
      "testVersion",
      "rubric",
      "sha256",
    ],
    ...entries.map((row) => [
      row.index + 1,
      row.fileName,
      row.score,
      assigned.length,
      through,
      ...assigned.map((_, i) => row.outcomes[i] ?? "invalid"),
      row.group === "missing" && through === "forwarding" ? "missing" : row.issue,
      row.error ?? undefined,
      row.warnings.join(" "),
      row.error ? undefined : row.adder,
      row.hasResponse.toString(),
      row.submittedEngine ?? undefined,
      SIMULATOR_VERSION,
      COMPUTER_TEST_VERSION,
      rubric,
      row.digest ?? undefined,
    ]),
  ];
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

export function feedbackName(fileName: string, index?: number) {
  const stem = fileName
    .replace(/(?:\.bitloom)?\.json$/i, "")
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .slice(0, 52);
  return (
    "feedback-" +
    (index === undefined ? "" : index + 1 + "-") +
    (stem || "computer") +
    ".bitloom.json"
  );
}
