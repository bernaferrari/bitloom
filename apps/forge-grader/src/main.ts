#!/usr/bin/env node
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  statSync,
  lstatSync,
  existsSync,
  realpathSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  formatReport,
  grade,
  gradescopeFailure,
  loadSubmission,
  parseSpec,
  toGradescope,
} from "../../forge/src/grading/index";
import { contentVersion } from "../../forge-server/src/evidence";
import { formatReplay, replayGrade } from "./replay";
import { loadImportCirc } from "./circ";
import { gradeComputers } from "./computer";
import { formatComputerBatch } from "./computerReport";

function protectSubmission(input: string, output: string) {
  const target = lstatSync(output, { throwIfNoEntry: false });
  const source = lstatSync(input, { throwIfNoEntry: false });
  if (
    /\.bitloom\.json$/i.test(output) ||
    resolve(output) === resolve(input) ||
    (target &&
      (!target.isFile() ||
        target.nlink > 1 ||
        (source?.dev === target.dev && source.ino === target.ino)))
  ) {
    throw Error("Write the report to a separate ordinary file outside the student exports.");
  }
}

export async function run(args: string[]): Promise<number> {
  const options = new Map<string, string>();
  for (let i = 0; i < args.length; i++) {
    const key = args[i]!;
    if (key === "--help" || key === "-h") {
      console.log(
        "forge-grade --computer <file.bitloom.json|folder> [--through computer] [--format human|json|csv|gradescope] [--output report.json]\nCheckpoints include not, and, half, full, word, alu, cpu, pipeline and computer. Use --through forwarding for the separate eight-point RISC-V forwarding lab. Gradescope takes one file.",
      );
      console.log(
        "forge-grade --submission board.forge.json --tests tests.json [--format human|json|gradescope] [--output results.json]\nforge-grade --replay assignment.replay.json [--format human|json] [--output report.json]\nSubmissions may also be a file containing a Forge share link or a Logisim .circ file. Tests accept Forge JSON or Logisim vectors.",
      );
      return 0;
    }
    if (
      ![
        "--submission",
        "--tests",
        "--format",
        "--output",
        "--replay",
        "--computer",
        "--through",
      ].includes(key) ||
      !args[i + 1] ||
      args[i + 1]!.startsWith("--")
    )
      throw new Error(`Unknown or incomplete argument: ${key}. Use --help.`);
    if (options.has(key)) throw Error(`Duplicate argument ${key}.`);
    options.set(key, args[++i]!);
  }
  const format = options.get("--format") ?? "human";
  const computer = options.get("--computer"),
    output = options.get("--output");
  if (!["human", "json", "gradescope", "csv"].includes(format))
    throw new Error("Format must be human, json, gradescope or csv.");
  if (computer && output) protectSubmission(computer, output);
  const emit = (text: string) => {
    if (output) {
      mkdirSync(dirname(resolve(output)), { recursive: true });
      writeFileSync(output, text + "\n");
    } else console.log(text);
  };
  try {
    const submission = options.get("--submission"),
      tests = options.get("--tests");
    const replayFile = options.get("--replay");
    if (computer) {
      if (submission || tests || replayFile)
        throw Error("Use --computer alone with its built-in hardware checks.");
      const batch = gradeComputers(computer, options.get("--through"), format === "gradescope");
      emit(formatComputerBatch(batch, format));
      if (batch.results.some((item) => item.error)) return 2;
      return batch.results.every((item) => item.score === batch.maxScore) ? 0 : 1;
    }
    if (format === "csv" || options.has("--through"))
      throw Error("CSV and --through require --computer.");
    if (replayFile) {
      if (submission || tests || format === "gradescope")
        throw new Error("Use --replay alone with human or JSON output.");
      if (statSync(replayFile).size > 8_000_000)
        throw new Error("The replay exceeds the 8 MB file limit.");
      const replay = replayGrade(JSON.parse(readFileSync(replayFile, "utf8")));
      emit(format === "json" ? JSON.stringify(replay, null, 2) : formatReplay(replay));
      return replay.matches ? 0 : 1;
    }
    if (!submission || !tests)
      throw new Error("Provide --submission and --tests. Use --help for an example.");
    if (statSync(submission).size > 8_000_000)
      throw new Error("The submission exceeds the 8 MB file limit. Export a smaller circuit.");
    const loaded = await loadSubmission(readFileSync(submission, "utf8"), {
      importCirc: () => loadImportCirc(),
    });
    const spec = parseSpec(readFileSync(tests, "utf8"), {
      readFile: (name) => readFileSync(resolve(dirname(tests), name), "utf8"),
    });
    const start = performance.now(),
      result = { ...grade(loaded.project, spec), testVersion: contentVersion(spec) };
    if (format === "gradescope")
      emit(
        JSON.stringify(
          toGradescope(result, {
            executionTime: (performance.now() - start) / 1000,
            leaderboard: spec.leaderboard,
          }),
          null,
          2,
        ),
      );
    else if (format === "json")
      emit(JSON.stringify({ ...result, importNotes: loaded.notes }, null, 2));
    else emit([...loaded.notes.map((note) => `Import: ${note}`), formatReport(result)].join("\n"));
    return result.score === result.maxScore && !result.problems.length ? 0 : 1;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (format === "gradescope") {
      emit(JSON.stringify(gradescopeFailure(message), null, 2));
      return 2;
    }
    throw error;
  }
}
// Node resolves the module URL through symlinks, including macOS /var and package-manager bins.
if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href
) {
  run(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 2;
    });
}
