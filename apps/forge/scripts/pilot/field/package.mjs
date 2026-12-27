import { build } from "esbuild";
import { mkdirSync, copyFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export async function packageField(dest) {
  const source = import.meta.dirname;
  mkdirSync(dest);
  for (const name of ["index.html", "README.md"])
    copyFileSync(join(source, name), join(dest, name));
  for (const [entry, output, browser] of [
    ["recorder.ts", "recorder.js", true],
    ["review.ts", "review.mjs", false],
  ]) {
    await build({
      entryPoints: [join(source, entry)],
      outfile: join(dest, output),
      bundle: true,
      format: browser ? "iife" : "esm",
      platform: browser ? "browser" : "node",
    });
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (!process.argv[2]) throw Error("Provide a new directory for the offline study");
  await packageField(resolve(process.argv[2]));
}
