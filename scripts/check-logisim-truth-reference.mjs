#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
function option(name, fallback) {
  const index = args.indexOf(name);
  if (index < 0) return fallback;
  const value = args[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`Missing value for ${name}`);
  return value;
}
const jar = option("--jar");
if (!jar) throw new Error("Pass --jar and optionally --java and --cases");
const evidence = JSON.parse(
  readFileSync(
    resolve(root, option("--cases", "test-vectors/logisim/reference-truth.json")),
    "utf8",
  ),
);
if (createHash("sha256").update(readFileSync(jar)).digest("hex") !== evidence.sha256)
  throw new Error("Reference JAR hash mismatch");
if (!evidence.rows?.length) throw new Error("No reference vectors");
const serialize = (values, separator) =>
  Object.entries(values)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, value]) => {
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) || !/^[01]$/.test(value))
        throw new Error("Reference vectors require named scalar binary signals");
      return `${name}=${value}`;
    })
    .join(separator);
const run = spawnSync(
  option("--java", "java"),
  [
    "-Djava.awt.headless=true",
    "-cp",
    jar,
    `${root}scripts/logisim-reference/TruthProbe.java`,
    resolve(root, evidence.fixture),
    ...evidence.rows.map((row) => `${row.circuit}:${serialize(row.inputs, ",")}`),
  ],
  { encoding: "utf8", timeout: 30_000, maxBuffer: 4 * 1024 * 1024 },
);
if (run.error || run.status !== 0 || /\b(?:WARN|ERROR)\b/.test(run.stderr))
  throw new Error(`${run.error ?? "Reference loading/simulation failed"}\n${run.stderr}`);
const expected = evidence.rows
  .map((row, index) => `${index}\t${serialize(row.outputs, "\t")}`)
  .join("\n");
if (run.stdout.trim() !== expected) {
  const actual = run.stdout.trim().split("\n");
  const index = expected.split("\n").findIndex((line, i) => line !== actual[i]);
  throw new Error(
    `Reference truth differs at row ${index}: expected ${expected.split("\n")[index]}, observed ${actual[index]}`,
  );
}
console.log(`reference_truth=pass rows=${evidence.rows.length} version=${evidence.version}`);
