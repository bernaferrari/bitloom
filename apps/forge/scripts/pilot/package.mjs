// Run from apps/forge after building the single-file app. Output must be new.
import { packageField } from "./field/package.mjs";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { strict as assert } from "node:assert";
const base = resolve(import.meta.dirname, "../..");
assert(process.argv[2], "Provide a new study directory");
const dest = resolve(process.argv[2]);
const app = resolve(process.argv[3] ?? join(base, "dist-portable/Bitloom.html"));
assert(
  readFileSync(app, "utf8").includes("Invalidate peer copies"),
  "Rebuild the portable editor first",
);
mkdirSync(dest);
const run = (...args) => execFileSync("pnpm", ["exec", ...args], { cwd: base, stdio: "inherit" });
for (const name of ["Pipeline", "Shared"]) {
  run(
    "tsx",
    "scripts/pilot.ts",
    "prepare",
    join(dest, name),
    ...(name === "Shared" ? ["--duo"] : []),
  );
}
await packageField(join(dest, "field"));
copyFileSync(app, join(dest, "Bitloom.html"));
for (const guide of [
  "computer-path.md",
  "assessment.md",
  "teaching-and-collaboration.md",
  "processor-lab.md",
  "hdl-lab.md",
  "computer-grading.md",
]) {
  const text = readFileSync(join(base, "../../docs/forge", guide), "utf8")
    .replaceAll("](http://127.0.0.1:5180/#", "](Bitloom.html#")
    .replaceAll("](../../apps/forge/scripts/pilot/field/", "](field/");
  writeFileSync(join(dest, guide), text);
}
for (const name of ["README.md", "index.html"])
  copyFileSync(
    join(import.meta.dirname, name === "index.html" ? "start.html" : name),
    join(dest, name),
  );
const review = join(dest, "Review");
mkdirSync(join(review, "scripts/logisim-reference"), { recursive: true });
mkdirSync(join(review, "test-vectors/logisim"), { recursive: true });
const source = "scripts/logisim-reference/EdgeProbe.java";
copyFileSync(join(base, "../..", source), join(review, source));
const ref = "test-vectors/logisim/reference-ports.json";
const { version, sha256 } = JSON.parse(readFileSync(join(base, "../..", ref), "utf8"));
writeFileSync(join(review, ref), JSON.stringify({ version, sha256 }));
copyFileSync(join(base, "node_modules/react/LICENSE"), join(review, "React-LICENSE.txt"));
run(
  "esbuild",
  "scripts/pilot.ts",
  "--bundle",
  "--platform=node",
  "--format=esm",
  '--define:process.env.NODE_ENV="production"',
  "--outfile=" + join(review, "score.mjs"),
  '--banner:js=import {createRequire} from "node:module";const require=createRequire(import.meta.url);',
);
