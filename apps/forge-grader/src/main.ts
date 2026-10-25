#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { formatReport, grade, gradescopeFailure, loadSubmission, parseSpec, toGradescope } from "../../forge/src/grading/index";
import { loadImportCirc } from "./circ";

export async function run(args: string[]): Promise<number> {
  const options = new Map<string, string>();
  for (let i = 0; i < args.length; i++) {
    const key = args[i]!;
    if (key === "--help" || key === "-h") {
      console.log("forge-grade --submission board.forge.json --tests tests.json [--format human|json|gradescope] [--output results.json]\nSubmissions may also be a file containing a Forge share link or a Logisim .circ file. Tests accept Forge JSON or Logisim vectors.");
      return 0;
    }
    if (!["--submission", "--tests", "--format", "--output"].includes(key) || !args[i + 1] || args[i + 1]!.startsWith("--")) throw new Error(`Unknown or incomplete argument: ${key}. Use --help.`);
    options.set(key, args[++i]!);
  }
  const format = options.get("--format") ?? "human";
  if (!["human", "json", "gradescope"].includes(format)) throw new Error("Format must be human, json or gradescope.");
  const emit = (text: string) => {
    const output = options.get("--output");
    if (output) { mkdirSync(dirname(resolve(output)), { recursive: true }); writeFileSync(output, text + "\n"); }
    else console.log(text);
  };
  try {
    const submission = options.get("--submission"), tests = options.get("--tests");
    if (!submission || !tests) throw new Error("Provide --submission and --tests. Use --help for an example.");
    if (statSync(submission).size > 8_000_000) throw new Error("The submission exceeds the 8 MB file limit. Export a smaller circuit.");
    const loaded = await loadSubmission(readFileSync(submission, "utf8"), { importCirc: () => loadImportCirc() });
    const spec = parseSpec(readFileSync(tests, "utf8"), { readFile: name => readFileSync(resolve(dirname(tests), name), "utf8") });
    const start = performance.now(), result = grade(loaded.project, spec);
    if (format === "gradescope") emit(JSON.stringify(toGradescope(result, { executionTime: (performance.now() - start) / 1000, leaderboard: spec.leaderboard }), null, 2));
    else if (format === "json") emit(JSON.stringify({ ...result, importNotes: loaded.notes }, null, 2));
    else emit([...loaded.notes.map(note => `Import: ${note}`), formatReport(result)].join("\n"));
    return result.score === result.maxScore && !result.problems.length ? 0 : 1;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (format === "gradescope") { emit(JSON.stringify(gradescopeFailure(message), null, 2)); return 2; }
    throw error;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  run(process.argv.slice(2)).then(code => { process.exitCode = code; }).catch(error => { console.error(error instanceof Error ? error.message : error); process.exitCode = 2; });
}
