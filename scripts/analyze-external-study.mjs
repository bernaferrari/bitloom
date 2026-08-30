#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const inputArg = process.argv[2];
const input = inputArg ?? join(root, "test-vectors/external-study.empty.json");
const data = JSON.parse(readFileSync(input, "utf8"));
execFileSync(process.execPath, [join(root, "scripts/validate-external-study.mjs"), input], {
  stdio: "ignore",
});

const z = 1.96;
const round = (value) => Math.round(value * 10000) / 10000;
function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}
function ciMean(values) {
  if (!values.length) return { estimate: null, low: null, high: null, n: 0 };
  const average = mean(values);
  if (values.length === 1)
    return { estimate: round(average), low: round(average), high: round(average), n: 1 };
  const variance =
    values.reduce((sum, value) => sum + (value - average) ** 2, 0) / (values.length - 1);
  const margin = z * Math.sqrt(variance / values.length);
  return {
    estimate: round(average),
    low: round(average - margin),
    high: round(average + margin),
    n: values.length,
  };
}
function ciProportion(successes, total) {
  if (!total) return { estimate: null, low: null, high: null, n: 0 };
  const p = successes / total;
  const denominator = 1 + (z * z) / total;
  const center = (p + (z * z) / (2 * total)) / denominator;
  const spread =
    (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / denominator;
  return {
    estimate: round(p),
    low: round(Math.max(0, center - spread)),
    high: round(Math.min(1, center + spread)),
    n: total,
  };
}
function groupedMean(rows, key, value) {
  const groups = {};
  for (const row of rows) (groups[row[key]] ??= []).push(row[value]);
  return Object.fromEntries(
    Object.entries(groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, values]) => [name, ciMean(values)]),
  );
}
function pairedTransferDeltas(rows) {
  const groups = new Map();
  for (const row of rows) {
    const key = `${row.participantId}:${row.kind}`;
    const phase = groups.get(key) ?? groups.set(key, {}).get(key);
    phase[row.phase] = row.score;
  }
  const deltas = { postMinusPre: [], delayedMinusPre: [] };
  for (const phase of groups.values()) {
    if (typeof phase.pre !== "number") continue;
    if (typeof phase.post === "number") deltas.postMinusPre.push(phase.post - phase.pre);
    if (typeof phase.delayed === "number") deltas.delayedMinusPre.push(phase.delayed - phase.pre);
  }
  return Object.fromEntries(Object.entries(deltas).map(([name, values]) => [name, ciMean(values)]));
}

const tasks = data.tasks;
const completed = tasks.filter((task) => !task.abandoned);
const susBySession = new Map();
for (const row of data.sus)
  (susBySession.get(row.sessionId) ?? susBySession.set(row.sessionId, []).get(row.sessionId)).push(
    row,
  );
const susScores = [...susBySession.values()].flatMap((rows) => {
  const ordered = [...rows].sort((a, b) => a.item - b.item);
  return ordered.length === 10 && ordered.every((row, index) => row.item === index + 1)
    ? [
        ordered.reduce(
          (sum, row, index) => sum + (index % 2 === 0 ? row.response - 1 : 5 - row.response),
          0,
        ) * 2.5,
      ]
    : [];
});
const participantIds = new Set(data.participants.map((row) => row.participantId));
const withdrawn = data.participants.filter((row) => row.withdrawn).length;
const continuation = tasks.filter((task) => task.continued === true);
const redesigned = tasks.filter((task) => task.redesigned === true);
const output = {
  schema: "signal-foundry.external-study.analysis",
  analysisVersion: 1,
  source: inputArg ?? "test-vectors/external-study.empty.json",
  note: data.participants.length
    ? "Descriptive analysis only; preregistered inferential model and claims require review."
    : "No participant data supplied; this is an empty analysis template.",
  n: { participants: participantIds.size, sessions: data.sessions.length, tasks: tasks.length },
  taskSuccess: ciProportion(completed.filter((task) => task.success).length, tasks.length),
  catastrophicErrors: ciProportion(
    tasks.filter((task) => task.catastrophicError).length,
    tasks.length,
  ),
  taskTimingMs: ciMean(completed.map((task) => task.durationMs)),
  sus: ciMean(susScores),
  voluntaryContinuation: {
    rate: ciProportion(continuation.length, tasks.length),
    minutes: ciMean(continuation.map((task) => task.continuationMinutes ?? 0)),
  },
  optionalRedesign: ciProportion(redesigned.length, tasks.length),
  transferByPhase: groupedMean(data.transfer, "phase", "score"),
  transferByKind: groupedMean(data.transfer, "kind", "score"),
  retention: groupedMean(
    data.transfer.filter((row) => row.phase === "delayed"),
    "kind",
    "score",
  ),
  transferDeltas: pairedTransferDeltas(data.transfer),
  attrition: {
    rate: ciProportion(withdrawn, participantIds.size),
    withdrawn,
    reasons: Object.fromEntries(
      data.participants
        .filter((row) => row.withdrawn)
        .map((row) => [
          row.withdrawalReason ?? "unspecified",
          data.participants.filter(
            (candidate) =>
              candidate.withdrawn &&
              (candidate.withdrawalReason ?? "unspecified") ===
                (row.withdrawalReason ?? "unspecified"),
          ).length,
        ]),
    ),
  },
  adverseEvents: {
    total: data.adverseEvents.length,
    serious: data.adverseEvents.filter((row) => row.severity === "serious").length,
    unresolved: data.adverseEvents.filter((row) => !row.resolved).length,
  },
  educatorReview: {
    reviews: data.educatorReviews.length,
    ratings: ciMean(data.educatorReviews.flatMap((row) => row.ratings)),
  },
};
console.log(JSON.stringify(output, null, 2));
