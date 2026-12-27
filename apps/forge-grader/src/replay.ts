import { isDeepStrictEqual } from "node:util";
import { contentVersion, REPLAY_FORMAT, testVersion } from "../../forge-server/src/evidence";
import { grade, type GradeProject } from "../../forge/src/classroom/gradeCore";
import { readSpec } from "../../forge/src/classroom/vectors";
import { SIMULATOR_VERSION } from "../../forge/src/grading/signals";
import { readProject } from "../../forge/src/state/share";

const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

function board(value: unknown): GradeProject {
  if (!object(value)) throw new Error("Missing replay board.");
  const parsed = readProject({ main: value.root, circuits: value.circuits });
  if (!parsed.ok) throw new Error(`Invalid replay board (${parsed.reason}).`);
  return parsed.project;
}

/** Repeat an instructor's recorded grade offline. A low score can be reproduced
 * successfully. Report drift separately from errors reading the evidence. */
export function replayGrade(raw: unknown) {
  if (!object(raw) || raw.format !== REPLAY_FORMAT)
    throw new Error("Expected a Forge classroom replay v1 file.");
  if (raw.simulatorVersion !== SIMULATOR_VERSION)
    throw new Error(
      `Simulator version mismatch. Use the grader for ${String(raw.simulatorVersion)}. This build runs ${SIMULATOR_VERSION}.`,
    );
  const { spec, starter, locked, result, project } = raw;
  if (!Array.isArray(locked) || locked.length > 400 || locked.some((id) => typeof id !== "string"))
    throw new Error("Invalid locked parts in replay.");
  if (
    !object(result) ||
    !Array.isArray(result.tests) ||
    !Number.isInteger(result.score) ||
    !Number.isInteger(result.maxScore)
  )
    throw new Error("Missing recorded grade.");
  const rubric = readSpec(spec);
  if (!rubric || !object(spec) || spec.v !== 1)
    throw new Error("Invalid classroom test specification.");
  if (raw.testVersion !== testVersion({ spec, starter, locked }))
    throw new Error("Test version mismatch. The rubric or starter changed.");
  if (!object(project) || raw.projectVersion !== contentVersion(project))
    throw new Error("Submitted board differs from the export.");
  const observed = grade(board(project), rubric, { starter: board(starter), locked });
  const tests = result.tests;
  // The server represents an unevaluable row as failed, even when the engine
  // refused the whole circuit before the first row.
  const changedRows = rubric.tests.flatMap((_, i) => {
    const row = tests[i];
    return object(row) && row.pass === (observed.tests[i]?.pass ?? false) ? [] : [i + 1];
  });
  const matches =
    result.score === observed.score &&
    result.maxScore === observed.maxScore &&
    tests.length === rubric.tests.length &&
    !changedRows.length &&
    result.error === observed.error &&
    result.oscillating === observed.oscillating &&
    isDeepStrictEqual(result.lockedBroken, observed.lockedBroken) &&
    isDeepStrictEqual(result.metrics, observed.metrics);
  return {
    matches,
    changedRows,
    recorded: result,
    testVersion: raw.testVersion,
    projectVersion: raw.projectVersion,
    observed,
  };
}

export function formatReplay(replay: ReturnType<typeof replayGrade>) {
  const { matches, recorded, observed, changedRows } = replay;
  const index = observed.tests.findIndex((test) => !test.pass);
  const first = observed.tests[index]?.mismatch;
  return [
    matches ? "Recorded grade reproduced." : "Replay differs from the recorded grade.",
    `Recorded ${recorded.score}/${recorded.maxScore} · replayed ${observed.score}/${observed.maxScore}`,
    `Simulator ${observed.simulatorVersion} · tests ${replay.testVersion}`,
    ...(changedRows.length ? [`Rows with different verdicts: ${changedRows.join(", ")}`] : []),
    ...(observed.error ? [`Cannot grade the circuit (${observed.error}).`] : []),
    ...(observed.lockedBroken ? [`Changed locked parts: ${observed.lockedBroken.join(", ")}`] : []),
    ...(first
      ? [
          `First failure on row ${index + 1}. ${first.label} expected ${first.expected}, got ${first.actual}.`,
        ]
      : []),
  ].join("\n");
}
