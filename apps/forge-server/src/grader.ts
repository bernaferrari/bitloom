/*
 * Finds the grader core the browser uses, so the server grades every submission itself.
 *
 * FORGE_GRADER:
 *   unset   load the bundled classroom grader in production, or the shared classroom core
 *           from source under tsx. Classroom TestSpec and CLI GradeSpec are distinct contracts.
 *   <path>  a module exporting `grade(project, spec, opts)`, e.g. a bundled grader for `node dist/`
 *   off     no grader: submissions are stored as "unverified" with the browser's own result
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Grader } from "./classroom.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const CANDIDATES = [
  resolve(here, "./classroom-grade.mjs"),
  resolve(here, "../../forge/src/classroom/gradeCore.ts"),
];

export async function loadGrader(
  setting: string | undefined = process.env.FORGE_GRADER,
): Promise<{ grader: Grader | null; source: string }> {
  if (setting === "off") return { grader: null, source: "off" };
  const paths = setting ? [resolve(setting)] : CANDIDATES.filter((p) => existsSync(p));
  const loaded: { grade: Grader; path: string }[] = [];
  for (const path of paths) {
    try {
      const mod = (await import(pathToFileURL(path).href)) as { grade?: unknown; default?: { grade?: unknown } };
      const grade = mod.grade ?? mod.default?.grade;
      if (typeof grade === "function") loaded.push({ grade: grade as Grader, path });
    } catch (e) {
      console.warn(`[forge-server] grader at ${path} did not load:`, e instanceof Error ? e.message : e);
    }
  }
  if (!loaded.length) return { grader: null, source: "none" };
  return { grader: loaded[0]!.grade, source: loaded[0]!.path };
}
