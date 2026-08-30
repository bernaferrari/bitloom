import { readFile } from "node:fs/promises";

const editorRoot = new URL("../src/editor/", import.meta.url);

// These modules form the editor's central composition and regional boundaries. They must
// remain exact: adding an escape hatch here recreates the mega-context under a new name.
const exactModules = [
  "CircuitStudioApp.tsx",
  "CircuitStudioView.tsx",
  "circuitStudioViewCtx.ts",
  "studioViewModel.ts",
  "StudioBoardOverlaysSection.tsx",
  "StudioMissionPanelSection.tsx",
  "StudioDesignRailSection.tsx",
  "studioAppSession.ts",
  "studioOnMountBootstrap.ts",
  "studioCircuitOpsActions.ts",
  "studioExportMedia.ts",
  "studioExportWrappers.ts",
  "studioInspectActions.ts",
  "studioSimClockActions.ts",
  "studioCompletionActions.ts",
];

const forbidden = [
  ["as-never cast", /\bas\s+never\b/g],
  ["unknown record bag", /Record\s*<\s*string\s*,\s*unknown\s*>/g],
  ["never rest adapter", /\.\.\.\s*\w+\s*:\s*never\[\]/g],
  ["object session bag", /\bSessionBag\s*=\s*(?:Readonly\s*<\s*)?object\b/g],
  ["any session function", /\bSessionFn\s*=.*\bany\b/g],
  ["double-cast escape", /\bas\s+unknown\s+as\b/g],
];

const regressions = [];
for (const relative of exactModules) {
  let source;
  try {
    source = await readFile(new URL(relative, editorRoot), "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") {
      regressions.push(`${relative}: required central contract is missing`);
      continue;
    }
    throw error;
  }

  for (const [label, pattern] of forbidden) {
    const count = source.match(pattern)?.length ?? 0;
    if (count > 0) regressions.push(`${relative}: ${count} ${label}${count === 1 ? "" : "s"}`);
  }
}

const compatibilityBarrel = await readFile(new URL("viewPanelSections.tsx", editorRoot), "utf8");
const barrelLines = compatibilityBarrel.split("\n").length;
if (barrelLines > 20) {
  regressions.push(`viewPanelSections.tsx: ${barrelLines} lines exceeds 20-line barrel budget`);
}

if (regressions.length > 0) {
  regressions.forEach((regression) => console.error(regression));
  process.exitCode = 1;
} else {
  console.log(
    `editor maintainability: ${exactModules.length} exact central modules; panel barrel=${barrelLines} lines`,
  );
}
