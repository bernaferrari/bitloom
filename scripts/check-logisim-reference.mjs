#!/usr/bin/env node
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const expectedSha256 = "fe6386a3217a591bcc311a4eda49e1f43a389b499dd3d0f6f40f344fc85f2577";
const args = process.argv.slice(2);
const jarIndex = args.indexOf("--jar");
const javaIndex = args.indexOf("--java");
const jar = jarIndex >= 0 ? args[jarIndex + 1] : undefined;
const java = javaIndex >= 0 ? args[javaIndex + 1] : "java";

if (!jar) {
  console.log("reference_status=unavailable");
  console.log("reason=pass --jar pointing to logisim-evolution-4.1.0-all.jar");
  process.exit(0);
}

const actualSha256 = createHash("sha256").update(readFileSync(jar)).digest("hex");
if (actualSha256 !== expectedSha256) {
  console.error(`reference_status=unavailable\nreason=sha256 mismatch\nactual=${actualSha256}`);
  process.exit(1);
}

const version = spawnSync(java, ["-Djava.awt.headless=true", "-jar", jar, "--version"], {
  encoding: "utf8",
});
process.stdout.write(version.stdout ?? "");
process.stderr.write(version.stderr ?? "");
if (version.status !== 0) {
  console.log(`reference_status=unavailable\nreason=version command exited ${version.status}`);
  process.exit(0);
}

const temp = mkdtempSync(join(tmpdir(), "logisim-reference-probe-"));
const vector = join(temp, "vectors.txt");
writeFileSync(vector, "A Y\n0 1\n1 0\n", "utf8");
const run = spawnSync(
  java,
  [
    "-Djava.awt.headless=true",
    "-jar",
    jar,
    "--test-vector",
    "main",
    vector,
    "test-vectors/logisim/fixtures/comb-not.circ",
  ],
  { encoding: "utf8" },
);
const output = `${run.stdout ?? ""}${run.stderr ?? ""}`;
if (run.status === 0) {
  console.log("reference_status=pass");
} else if (/HeadlessException|DISPLAY/i.test(output)) {
  console.log("reference_status=blocked");
  console.log("reason=authoritative CLI starts Swing and requires a display on this host");
  console.log(output.match(/(?:HeadlessException|DISPLAY).*/i)?.[0] ?? "headless display error");
} else {
  console.log(`reference_status=failed\nreason=CLI exited ${run.status}`);
  console.log(output.trim());
}
rmSync(temp, { recursive: true, force: true });
