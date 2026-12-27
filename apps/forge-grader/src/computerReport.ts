import { csvCell } from "../../forge/src/grading/csv";
import { gradescopeFailure, type GradescopeResults } from "../../forge/src/grading/report";
import type { ComputerBatch } from "./computer";

function version(batch: ComputerBatch) {
  return [batch.rubric, batch.testVersion, batch.simulatorVersion, "through " + batch.through].join(
    " · ",
  );
}
const engineWarning = "The export reports a different simulator version. Review the current rerun.";

function advisorySummary(result: ComputerBatch["results"][number]) {
  if (!result.advisory) return "";
  const adder = result.advisory.adder32;
  const summary = [`Unscored · ADD32 ${adder.passed}/${adder.total} cases`];
  if ("processor" in result.advisory) {
    const { reports, goal, passed } = result.advisory.processor;
    summary.push(
      passed ? "RV matches reference" : "RV check failed",
      goal ? "loop goal met" : "loop goal unmet",
    );
    for (const row of reports) {
      summary.push(
        `${row.lines} lines · ${row.cycles} cycles · ${row.dataMisses} load misses · stored ${row.storedResult ?? "—"}`,
      );
    }
  }
  return summary.join("\n  ");
}

function human(batch: ComputerBatch) {
  const lines = [version(batch), batch.unscored];
  for (const result of batch.results) {
    const score = result.error ? "INVALID" : result.score + "/" + batch.maxScore;
    lines.push("", JSON.stringify(result.file) + "  " + score);
    if (result.error) lines.push("  " + result.error);
    if (result.sameEngine === false) lines.push("  " + engineWarning);
    for (const test of result.tests) {
      lines.push(
        `  ${test.status.toUpperCase().padEnd(7)}  ${test.name} · ${test.scope} · ${test.detail}`,
      );
    }
    if (result.advisory) lines.push("  " + advisorySummary(result));
  }
  return lines.join("\n");
}

function csv(batch: ComputerBatch) {
  const showAdvisory = batch.through !== "forwarding";
  const rows = [
    [
      "file",
      "score",
      "maxScore",
      "through",
      ...batch.assigned,
      "firstProblem",
      ...(showAdvisory ? ["unscoredAdder32", "unscoredRV", "unscoredLoopGoal"] : []),
      "engineMatch",
      "submittedEngine",
      "simulatorVersion",
      "testVersion",
      "rubric",
      "sha256",
    ],
    ...batch.results.map((result) => {
      const failure = result.tests.find((test) => test.status !== "passed");
      const rv =
        result.advisory && "processor" in result.advisory ? result.advisory.processor : undefined;
      return [
        result.file,
        result.error ? undefined : result.score,
        batch.maxScore,
        batch.through,
        ...batch.assigned.map((_, i) => result.tests[i]?.status ?? "invalid"),
        result.error ?? (failure && failure.name + " — " + failure.detail),
        ...(showAdvisory
          ? [result.advisory?.adder32.pass.toString(), rv?.passed.toString(), rv?.goal.toString()]
          : []),
        result.sameEngine?.toString(),
        result.submittedEngine,
        batch.simulatorVersion,
        batch.testVersion,
        batch.rubric,
        result.sha256,
      ];
    }),
  ];
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

function gradescope(batch: ComputerBatch): GradescopeResults {
  const result = batch.results[0]!;
  if (result.error) return gradescopeFailure(result.error);
  return {
    score: result.score,
    output: [
      version(batch),
      batch.unscored,
      result.sameEngine ? "" : engineWarning,
      advisorySummary(result),
    ]
      .filter(Boolean)
      .join("\n"),
    output_format: "text",
    test_output_format: "text",
    stdout_visibility: "hidden",
    tests: result.tests.map((test, i) => ({
      name: test.name,
      number: String(i + 1),
      tags: [test.scope],
      score: test.status === "passed" ? 1 : 0,
      max_score: 1,
      status: test.status === "passed" ? "passed" : "failed",
      output: test.detail,
      visibility: "visible",
    })),
  };
}

export function formatComputerBatch(batch: ComputerBatch, format: string) {
  if (format === "csv") return csv(batch);
  if (format === "human") return human(batch);
  return JSON.stringify(format === "gradescope" ? gradescope(batch) : batch, null, 2);
}
