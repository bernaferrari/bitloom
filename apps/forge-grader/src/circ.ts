import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SubmissionError, type ImportCirc } from "../../forge/src/grading/index";

/*
 * Logisim .circ support comes from Forge's own importer (apps/forge/src/interop/logisim/import.ts,
 * `importCirc(xml) → { project, report }`). It is loaded only when a .circ arrives. From source it is
 * imported directly; the bundled CLI (build.mjs) ships it as dist/logisim-import.mjs when it exists.
 */

declare const __FORGE_GRADER_BUNDLE__: boolean | undefined;

const bundled = typeof __FORGE_GRADER_BUNDLE__ !== "undefined" && __FORGE_GRADER_BUNDLE__;

export function circImporterPath(): string {
  return fileURLToPath(new URL(bundled ? "./logisim-import.mjs" : "../../forge/src/interop/logisim/import.ts", import.meta.url));
}

export async function loadImportCirc(path = circImporterPath()): Promise<ImportCirc> {
  if (!existsSync(path)) {
    throw new SubmissionError(
      "Logisim .circ files can't be graded by this version of the grader yet: Forge's Logisim importer is not included. " +
        "Open the .circ in Forge and submit its share link or .forge.json file instead.",
    );
  }
  const mod = (await import(pathToFileURL(path).href)) as { importCirc?: unknown };
  if (typeof mod.importCirc !== "function") throw new SubmissionError(`Forge's Logisim importer (${path}) does not export importCirc.`);
  return mod.importCirc as ImportCirc;
}
