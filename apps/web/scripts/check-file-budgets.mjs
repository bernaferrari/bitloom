import { readFile } from "node:fs/promises";

const webRoot = new URL("../", import.meta.url);
const budgets = [
  ["src/editor/CircuitStudioApp.tsx", 3900],
  ["src/editor/CircuitStudioView.tsx", 700],
  ["src/editor/StudioBoardOverlaysSection.tsx", 600],
  ["src/editor/StudioMissionPanelSection.tsx", 300],
  ["src/editor/StudioDesignRailSection.tsx", 300],
  ["src/lib/foundryCurriculum.ts", 1000],
  ["src/lib/quiz1Bank.ts", 1000],
  ["src/lib/quiz2Bank.ts", 1000],
  ["src/lib/contentValidation.ts", 1000],
];

const regressions = [];
for (const [relative, budget] of budgets) {
  const source = await readFile(new URL(relative, webRoot), "utf8");
  const lines = source.split("\n").length;
  if (lines > budget) regressions.push(`${relative}: ${lines} exceeds ${budget}`);
}

if (regressions.length > 0) {
  regressions.forEach((regression) => console.error(regression));
  process.exitCode = 1;
} else {
  console.log(`file budgets: ${budgets.length} modules within ratchet`);
}
