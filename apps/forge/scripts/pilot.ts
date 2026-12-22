// pnpm --dir apps/forge exec tsx scripts/pilot.ts prepare <directory>
// pnpm --dir apps/forge exec tsx scripts/pilot.ts score <directory with submissions>
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { tasks, validateSession, report as pairedReport, type Result } from "./pilot/results";
import { answers, fixture } from "./pilot/fixtures";
import { Engine } from "../src/sim/engine";
import { exportCirc } from "../src/interop/logisim/export";
import { readProject } from "../src/state/share";
import type { Project } from "../src/model/types";

const root = resolve(
  import.meta.dirname,
  import.meta.filename.endsWith("score.mjs") ? "." : "../../..",
);
const jar = process.env.LOGISIM_JAR;
assert(jar, "Set LOGISIM_JAR to the reference jar.");
const reference = JSON.parse(
  readFileSync(join(root, "test-vectors/logisim/reference-ports.json"), "utf8"),
);
assert.equal(createHash("sha256").update(readFileSync(jar)).digest("hex"), reference.sha256);
const mode = process.argv[2];
assert(
  (mode === "prepare" || mode === "score") && process.argv[3],
  "Use prepare or score followed by a directory",
);
const dir = resolve(process.argv[3]);

const dual = process.argv.includes("--duo");
const study = dual ? "shared-memory" : "pipeline";
const edges = dual ? 160 : 96;
function native(p: Project) {
  const sim = new Engine();
  sim.compile(p, p.main);
  const pins = sim.traces.filter((t) => t.kind === "probe" || t.kind === "led");
  assert.equal(new Set(pins.map((t) => t.label)).size, pins.length);
  return Array.from({ length: edges + 1 }, (_, i) => {
    if (i) sim.tick();
    assert(!sim.oscillating);
    return Object.fromEntries(
      pins.map((pin) => {
        const value = sim.value(pin.net, pin.width);
        return [pin.label, value.u || value.z ? "X" : value.v >>> 0];
      }),
    );
  });
}
function readBoard(path: string) {
  if (path.endsWith(".json")) {
    const p = readProject(JSON.parse(readFileSync(path, "utf8")));
    if (!p.ok) throw Error(p.reason);
    return native(p.project);
  }
  const lines = execFileSync(
    process.env.JAVA ?? "java",
    [
      "-Djava.awt.headless=true",
      "-cp",
      jar!,
      join(root, "scripts/logisim-reference/EdgeProbe.java"),
      path,
      String(edges),
      "0",
      "0",
    ],
    { encoding: "utf8", timeout: 90000 },
  )
    .trim()
    .split(/\r?\n/);
  const names = lines.shift()!.split("\t");
  assert.equal(lines.length, edges + 1);
  return lines.map((line) =>
    Object.fromEntries(
      line.split("\t").map((s, i) => [names[i], /^[0-9a-f]+$/i.test(s) ? parseInt(s, 16) : "X"]),
    ),
  );
}
function mismatch(expected: ReturnType<typeof native>, actual: ReturnType<typeof native>) {
  for (const [edge, row] of expected.entries())
    for (const [label, v] of Object.entries(row))
      if (v === "X" || actual[edge]?.[label] !== v) return label + " differs at edge " + edge;
  return "";
}
if (mode === "prepare") {
  mkdirSync(dir, { recursive: true });
  const evidence = [];
  for (const variant of ["A", "B"])
    for (const task of tasks) {
      const name = task + "-" + variant;
      const b = variant === "B";
      const project = fixture(dual, task, b);
      const expected = native(project);
      const { xml, report } = exportCirc(project);
      assert.deepEqual(report.errors, []);
      for (const [suffix, body] of [
        [".circ", xml],
        [".forge.json", JSON.stringify(project)],
      ] as const) {
        const file = join(dir, name + suffix);
        writeFileSync(file, body);
        assert.equal(mismatch(expected, readBoard(file)), "", name + suffix);
      }
      if (task !== "understand") {
        const solution = fixture(dual, task, b, true);
        const solved = native(solution);
        const scratch = mkdtempSync(join(tmpdir(), "processor-reference-"));
        try {
          const { xml, report } = exportCirc(solution);
          assert.deepEqual(report.errors, []);
          const path = join(scratch, "solution.circ");
          writeFileSync(path, xml);
          assert.equal(mismatch(solved, readBoard(path)), "", name + " solution");
        } finally {
          rmSync(scratch, { recursive: true, force: true });
        }
        assert(mismatch(solved, expected));
        if (task === "build") {
          let q = 0;
          for (const [i, row] of solved.entries()) {
            const prev = solved[i - 1];
            if (
              prev &&
              row.Tick === 1 &&
              prev.Tick === 0 &&
              (!dual || prev[b ? "AckB" : "AckA"] === 1)
            )
              q = Number(prev[dual ? "Data" : b ? "Result" : "Execute"]);
            assert.equal(row[dual ? "LastWord" : "Delayed"], q);
          }
        }
      }
      if (task === "understand") assert.match(answers(dual, b), /^\d+ \d+ \d+$/);
      evidence.push({
        name,
        edges,
        pins: Object.keys(expected[0]!),
        resetIncluded: true,
        verifiedRepair: task !== "understand",
      });
      console.log(name, "matched");
    }
  writeFileSync(
    join(dir, "verification.json"),
    JSON.stringify(
      { study, logisim: reference.version, sha256: reference.sha256, evidence },
      null,
      2,
    ),
  );
  for (const file of ["index.html", "README.md"])
    writeFileSync(
      join(dir, file),
      readFileSync(join(import.meta.dirname, "pilot", file), "utf8").replace(
        'data-study="pipeline"',
        'data-study="' + study + '"',
      ),
    );
}

if (mode === "score") {
  const files = readdirSync(dir).filter((n) => /^participant-.*\.json$/i.test(n));
  assert(files.length, "No participant files");
  const ids = new Set<number>();
  const records: Result[] = [];
  let legacyProtocol: boolean | undefined;
  const scratch = mkdtempSync(join(tmpdir(), "cpu-score-"));
  try {
    for (const f of files) {
      const { id, rows, legacy, experience, previous } = validateSession(
        JSON.parse(readFileSync(join(dir, f), "utf8")),
        study,
        f,
      );
      legacyProtocol ??= legacy;
      assert(legacyProtocol === legacy, "Keep original pilot responses separate from version 2.");
      assert(!ids.has(id), f);
      ids.add(id);
      for (const row of rows) {
        const { task, tool, variant } = row;
        const outcome = row.done ? "finished" : row.seconds === 600 ? "timeout" : "stopped";
        const b = variant === "B";
        let reason = outcome === "timeout" ? "Time limit" : "Stopped";
        if (row.done) {
          if (task === "understand") reason = row.answer === answers(dual, b) ? "" : "Check answer";
          else {
            assert(typeof row.board === "string" && row.board.length <= 5000000);
            const path = join(scratch, tool === "Logisim" ? "board.circ" : "board.json");
            writeFileSync(path, row.board);
            try {
              reason = mismatch(native(fixture(dual, task, b, true)), readBoard(path));
            } catch {
              reason = "Review file manually";
            }
          }
        }
        records.push({
          id,
          task,
          variant,
          tool,
          experience,
          previous,
          outcome,
          assistance: legacy ? null : row.assistance,
          seconds: row.seconds,
          ease: row.ease,
          fun: row.fun,
          reason,
          passed: reason ? (reason === "Review file manually" ? null : false) : true,
        });
      }
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
  writeFileSync(join(dir, "scored.json"), JSON.stringify(records, null, 2));
  const summary = { ...pairedReport(study, records), protocol: legacyProtocol ? 1 : 2 };
  writeFileSync(join(dir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
  console.log(
    study,
    summary.participants,
    "participants. Automatic checks only. Review submitted circuits and explanations.",
  );
  console.table(
    summary.tasks.map(({ logigood, logisim, ...row }) => ({
      ...row,
      passedLogigood: logigood.passed,
      passedLogisim: logisim.passed,
    })),
  );
}
