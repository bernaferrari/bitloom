#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const option = (name) => args[args.indexOf(name) + 1];
if (!args.includes("--jar"))
  throw new Error("Pass --jar and optionally --java for the pinned external release");
const jar = option("--jar");
const evidence = JSON.parse(
  readFileSync(new URL("../test-vectors/logisim/reference-ports.json", import.meta.url), "utf8"),
);
if (createHash("sha256").update(readFileSync(jar)).digest("hex") !== evidence.sha256)
  throw new Error("Reference JAR hash mismatch");
const run = spawnSync(
  args.includes("--java") ? option("--java") : "java",
  [
    "-Djava.awt.headless=true",
    "-cp",
    jar,
    `${root}scripts/logisim-reference/PortProbe.java`,
    ...evidence.rows.map((row) => row.spec),
  ],
  { encoding: "utf8", timeout: 30_000 },
);
if (run.error || run.status !== 0) throw new Error(`${run.error ?? "Probe failed"}\n${run.stderr}`);
const expected = evidence.rows
  .flatMap((row) => [
    `component\t${row.spec}`,
    ...row.ports.map((port) => `port\t${port.x}\t${port.y}\t${port.direction === "out" ? 2 : 1}`),
  ])
  .join("\n");
if (run.stdout.trim() !== expected)
  throw new Error("Measured port coordinates differ from committed evidence");
console.log(`reference_ports=pass rows=${evidence.rows.length} version=${evidence.version}`);
