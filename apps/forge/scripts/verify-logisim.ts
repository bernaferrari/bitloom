import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { verifyRoundTrip } from "../src/interop/logisim/verify";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const args = process.argv.slice(2);
const paths = args.length
  ? args.map((path) => resolve(path))
  : execFileSync("git", ["ls-files", "-z", "*.circ"], { cwd: root, encoding: "utf8" })
      .split("\0")
      .filter(Boolean)
      .map((path) => resolve(root, path));
if (!paths.length) throw new Error("No .circ inputs found");
const files = paths.map((file) => {
  const path = relative(root, file);
  try {
    return { path, ...verifyRoundTrip(readFileSync(file, "utf8")) };
  } catch (error) {
    return { path, status: "error" as const, reasons: [String(error)] };
  }
});
const totals = {
  files: files.length,
  matched: 0,
  unsupported: 0,
  inconclusive: 0,
  divergent: 0,
  error: 0,
};
for (const file of files) totals[file.status]++;
console.log(JSON.stringify({ totals, files }, null, 2));
if (totals.divergent || totals.error || (args.length && totals.matched !== totals.files))
  process.exitCode = 1;
