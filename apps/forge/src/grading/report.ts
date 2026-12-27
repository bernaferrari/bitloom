import { formatArea } from "../sim/area";
import { formatPs } from "../sim/timing";
import type { GradeResult, TestResult } from "./types";

const pts = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0+$/, "").replace(/\.$/, ""));

function versionInfo(result: GradeResult) {
  return result.testVersion && result.simulatorVersion
    ? [`Simulator ${result.simulatorVersion} · tests ${result.testVersion}`]
    : [];
}

export function formatMetrics(result: GradeResult): string {
  const { gates, ps, um2 } = result.metrics;
  return `${gates} gate${gates === 1 ? "" : "s"} · ${ps > 0 ? formatPs(ps) : "0 ps"} clock period · ${formatArea(um2)}`;
}

/** Everything a student needs about one test, as plain text (Gradescope's per-test output). */
export function testOutput(test: TestResult): string {
  if (test.passed) return test.message;
  return test.details.length ? test.details.join("\n") : test.message;
}

/** The whole result for a terminal or a classroom panel. Pin problems show under each test they break. */
export function formatReport(result: GradeResult): string {
  const lines: string[] = [];
  lines.push(`${result.title ? `${result.title}: ` : ""}${pts(result.score)}/${pts(result.maxScore)} points`);
  for (const test of result.tests) {
    const tag = test.bonus ? (test.passed ? "BONUS" : "-    ") : test.passed ? "PASS " : "FAIL ";
    lines.push(`  ${tag} ${test.name} (${pts(test.points)}/${pts(test.maxPoints)})`);
    if (!test.passed) for (const d of test.details.length ? test.details : [test.message]) lines.push(`        ${d}`);
  }
  lines.push(`  ${formatMetrics(result)}`, ...versionInfo(result));
  return lines.join("\n");
}

export interface GradescopeTest {
  name: string;
  score: number;
  max_score: number;
  status: "passed" | "failed";
  output: string;
  visibility: "visible" | "hidden" | "after_due_date" | "after_published";
  number?: string;
  tags?: string[];
}

export interface GradescopeResults {
  score: number;
  execution_time?: number;
  output: string;
  output_format?: "text" | "md" | "html" | "simple_format" | "ansi";
  test_output_format?: "text" | "md" | "html" | "simple_format" | "ansi";
  visibility?: "visible" | "hidden" | "after_due_date" | "after_published";
  stdout_visibility?: "visible" | "hidden";
  tests: GradescopeTest[];
  leaderboard?: { name: string; value: number; order: "asc" | "desc" }[];
}

/** Gradescope's results.json (https://gradescope-autograders.readthedocs.io/en/latest/specs/). */
export function toGradescope(result: GradeResult, opts: { executionTime?: number; leaderboard?: boolean } = {}): GradescopeResults {
  const output = [
    ...result.problems,
    formatMetrics(result),
    ...versionInfo(result),
  ].join("\n");
  const json: GradescopeResults = {
    score: result.score,
    output,
    output_format: "text",
    test_output_format: "text",
    stdout_visibility: "hidden",
    tests: result.tests.map((t, i) => ({
      name: t.name,
      number: String(i + 1),
      score: t.points,
      max_score: t.maxPoints,
      status: t.passed ? "passed" : "failed",
      output: testOutput(t),
      visibility: t.visibility ?? "visible",
      ...(t.bonus ? { tags: ["bonus"] } : {}),
    })),
  };
  if (opts.executionTime !== undefined) json.execution_time = Math.round(opts.executionTime);
  if (opts.leaderboard) {
    json.leaderboard = [
      { name: "Gates", value: result.metrics.gates, order: "asc" },
      { name: "Clock period (ps)", value: result.metrics.ps, order: "asc" },
      { name: "Area (µm²)", value: result.metrics.um2, order: "asc" },
    ];
  }
  return json;
}

/** A submission that couldn't be graded at all still gets a valid results.json, with the reason. */
export function gradescopeFailure(message: string): GradescopeResults {
  return { score: 0, output: message, output_format: "text", stdout_visibility: "hidden", tests: [] };
}
