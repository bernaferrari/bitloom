import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { HARDWARE_RUBRIC, stageStatus } from "../../forge/src/campaign/rubric";
import type { Check } from "../../forge/src/campaign/checks";
import {
  COMPUTER_TEST_VERSION,
  MAX_EVIDENCE_BYTES,
  reviewEvidence,
} from "../../forge/src/campaign/evidence";
import { isStage, stageName, stages, type Stage } from "../../forge/src/campaign/path";
import {
  assessForwarding,
  FORWARD_IDS,
  FORWARD_RUBRIC,
} from "../../forge/src/campaign/forwardAssessment";
import { buildWide } from "../../forge/src/campaign/wide";
import { runComparison, storedResult } from "../../forge/src/campaign/experiment";
import { SIMULATOR_VERSION } from "../../forge/src/grading/signals";

// The scope is an instructor choice. The exported main circuit can never shrink the denominator.
const scopes = {
  not: "combinational",
  and: "combinational",
  half: "combinational",
  full: "combinational",
  word: "combinational",
  alu: "combinational",
  cpu: "clocked",
  pipeline: "clocked",
  computer: "clocked",
} as const satisfies Record<Stage, "combinational" | "clocked">;

function assess(id: Stage, check: Check | undefined, draft: boolean) {
  const base = { id, name: stageName(id), scope: scopes[id] };
  const status = stageStatus(id, check, draft);
  if (!check) return { ...base, status, detail: "This stage was not submitted." };
  const clocked = scopes[id] === "clocked";
  const failed = check.rows[check.first];
  const unit = clocked ? "edges" : "input cases";
  let detail = `${check.right}/${check.rows.length} ${unit} passed.`;
  if (failed) {
    const input = Object.entries(failed.set)
      .map(([k, v]) => k + "=" + v)
      .join(" ");
    const where = clocked ? "Edge " : "Case ";
    detail += ` ${where}${check.first + 1}${input ? " (" + input + ")" : ""}.`;
    const m = failed.mismatch;
    if (m) detail += ` ${m.label} expected ${m.expected}, received ${m.actual}.`;
  }
  if (check.open) detail += ` Unwired inputs remaining — ${check.open}.`;
  if (check.diagnostic === "ROM") detail += " The independent diagnostic ROM failed.";
  else if (check.diagnostic) detail += " Simulation issue — " + check.diagnostic + ".";
  else if (id === "computer" && check.pass) detail += " The independent diagnostic ROM passed.";
  const pending = id === "computer" && draft;
  if (pending) detail += " Load the source into ROM and export again.";
  return {
    ...base,
    status,
    detail,
    passedRows: check.right,
    totalRows: check.rows.length,
    firstFailure: failed && { row: check.first + 1, inputs: failed.set, mismatch: failed.mismatch },
  };
}

type Review = ReturnType<typeof reviewEvidence>;

// Keep the optional architecture exercise separate from hardware points. Reports
// include observed counters only. Source, hints and authored prose stay in the export.
function advisoryChecks(review: Review) {
  const lab = review.project.computerPath.processor;
  if (!review.advisory?.adder32.pass || !lab) return review.advisory;
  const result = runComparison(buildWide(review.project, lab.chain), lab.source);
  return {
    ...review.advisory,
    processor: {
      passed: result.passed,
      goal: result.goal,
      reports: result.reports.map((report) => ({
        lines: report.lines,
        passed: report.passed,
        cycles: report.cycles,
        dataHits: report.dataHits,
        dataMisses: report.dataMisses,
        storedResult: storedResult(report),
        firstMismatch: report.mismatch?.cycle,
      })),
    },
  };
}

function assignment(through: string) {
  if (through === "forwarding") {
    return {
      rubric: FORWARD_RUBRIC,
      assigned: FORWARD_IDS,
      unscored:
        "Only forwarding checks earn points. Review the prediction and explanation separately in Teach.",
      grade(review: Review) {
        const { score, results } = assessForwarding(review);
        const submitted = !!review.project.computerPath.processor?.forwarding;
        const tests = results.map(({ id, name, passed, detail }) => ({
          id,
          name,
          scope: "forwarding",
          status: !submitted ? "missing" : passed ? "passed" : "failed",
          detail,
        }));
        return { score, tests };
      },
    };
  }
  if (!isStage(through))
    throw Error("Choose --through from " + [...stages, "forwarding"].join(", ") + ".");
  const assigned = stages.slice(0, stages.indexOf(through) + 1);
  return {
    rubric: HARDWARE_RUBRIC,
    assigned,
    unscored:
      "Predictions, explanations, hints and activity history are self-reported. Additional lab checks are advisory.",
    grade(review: Review) {
      const tests = assigned.map((id) => assess(id, review.checks.get(id), review.draft));
      return {
        score: tests.filter((test) => test.status === "passed").length,
        tests,
        draft: review.draft,
        advisory: advisoryChecks(review),
      };
    },
  };
}

type Grade = ReturnType<typeof assignment>["grade"];
type Submission = {
  file: string;
  score: number;
  tests: ReturnType<Grade>["tests"];
  sha256?: string;
  error?: string;
  submittedEngine?: string;
  sameEngine?: boolean;
  draft?: boolean;
  advisory?: ReturnType<typeof advisoryChecks>;
};

const reasons = new Map([
  ["format", "Expected a supported Bitloom computer export and test version."],
  ["version", "Unsupported journal version, last stage or program."],
  ["size", "File exceeds the computer export size limit."],
  ["program", "ROM data does not encode eight five-bit instructions."],
  ["forwarding", "Invalid forwarding table or lab data. Export your work again from Learn."],
  ...["kit", "component", "properties", "wiring", "harness", "driver", "pin"].map(
    (reason): [string, string] => [reason, "Invalid component kit or wiring (" + reason + ")."],
  ),
]);

function verify(filePath: string, grade: Grade): Submission {
  const file = basename(filePath);
  const invalid = (error: string): Submission => ({ file, error, score: 0, tests: [] });
  let data: Buffer;
  try {
    const stat = lstatSync(filePath);
    if (!stat.isFile()) return invalid("Expected a regular file.");
    if (stat.size > MAX_EVIDENCE_BYTES) return invalid(reasons.get("size")!);
    data = readFileSync(filePath);
  } catch {
    return invalid("Unable to read submission.");
  }
  const sha256 = createHash("sha256").update(data).digest("hex");
  try {
    // Only reconstructed hardware is scored. Never consume file.checks, finished or student answers.
    const review = reviewEvidence(new TextDecoder("utf-8", { fatal: true }).decode(data));
    return {
      file,
      sha256,
      submittedEngine: review.submittedEngine,
      sameEngine: review.sameEngine,
      ...grade(review),
    };
  } catch (error) {
    const reason = error instanceof Error ? reasons.get(error.message) : undefined;
    return {
      ...invalid(reason ?? "Invalid computer export. Export the original work again."),
      sha256,
    };
  }
}

export function gradeComputers(input: string, through = "computer", single = false) {
  const { assigned, rubric, unscored, grade } = assignment(through);
  const directory = lstatSync(input).isDirectory();
  if (single && directory) throw Error("Gradescope expects one student file, not a folder.");
  const files = directory
    ? readdirSync(input, { withFileTypes: true })
        .filter((entry) => !entry.isDirectory() && /\.bitloom\.json$/i.test(entry.name))
        .map((entry) => join(input, entry.name))
        .sort()
    : [input];
  if (!files.length) throw Error("No .bitloom.json files were found directly in that folder.");
  const results = files.map((file) => verify(file, grade));
  return {
    rubric,
    through,
    assigned,
    maxScore: assigned.length,
    simulatorVersion: SIMULATOR_VERSION,
    testVersion: COMPUTER_TEST_VERSION,
    unscored,
    results,
  };
}

export type ComputerBatch = ReturnType<typeof gradeComputers>;
