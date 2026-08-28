import { readFileSync } from "node:fs";
const app = readFileSync("src/editor/CircuitStudioApp.tsx", "utf8");
const m = app.match(/const s = \{([\s\S]*?)\n  \};/);
const bagKeys = new Set();
for (const line of (m ? m[1] : "").split("\n")) {
  const k = line.trim().match(/^([A-Za-z_$][\w$]*)\s*[:,]/);
  if (k) bagKeys.add(k[1]);
}
const modules = ["studioKeyboardWiring","studioPointerUpHost","studioPointerMoveHost","studioFoldCoachActions","studioErcDiagnosticsHost","studioInspectActions","studioCircuitOpsActions","studioFoundryWidthActions","studioBoardOverlayOwner","studioSimClockActions","studioCompletionActions","studioExportWrappers","studioCampaignHelpers","studioBlueprintModuleActions","studioCanvasNavActions","studioWorkspacePersistActions","studioWireFinishHost","studioMissionFlowActions","studioSimDiagnostics","studioAchievementActions","studioOnMountBootstrap"];
const missing = {};
for (const mod of modules) {
  let src;
  try { src = readFileSync("src/editor/" + mod + ".ts", "utf8"); } catch { continue; }
  const uses = new Set();
  for (const u of src.matchAll(/\b(?:s|p|bag|ports)\.([A-Za-z_$][\w$]*)\s*\(/g)) uses.add(u[1]);
  const miss = [...uses].filter((k) => !bagKeys.has(k));
  if (miss.length) missing[mod] = miss;
}
console.log(JSON.stringify(missing, null, 1));
