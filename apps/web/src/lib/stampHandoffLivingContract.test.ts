import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("stamp handoff arms Wire and warms Living Device sim", () => {
  it("factory handoff sets wire tool, clears stamp arm, and runs sim", () => {
    expect(app).toMatch(/Factory handoff/);
    expect(app).toMatch(/setTool\("wire"\)/);
    expect(app).toMatch(/setArmedFoundryMod\(null\)/);
    expect(app).toMatch(/if \(!simRunning\(\)\) setSimRunning\(true\)/);
    expect(app).toMatch(/queueMicrotask\(\(\) => \{[\s\S]*?runSim\(\)/);
    expect(t("status.stampDone", "en")).toMatch(/Living Device|Wire/i);
    expect(t("toast.stageGateGoal", "en")).toMatch(/Living Device|Stage/i);
    expect(t("toast.stageGateBlurb", "en")).toMatch(/Make Chip|Living Device|Support FAQ/i);
    expect(t("toast.stageGateBlurb", "pt-BR")).toMatch(/Make Chip|Dispositivo Vivo|Suporte/i);
    expect(t("toast.stageGateGoal", "pt-BR")).toMatch(/trava de estágio|Dispositivo Vivo/i);
    expect(t("rail.throughput", "en")).toMatch(/Living Device|Throughput/i);
    expect(t("home.newCert", "en")).toMatch(/Living Device|certification/i);
    expect(t("mission.submitStatic", "en")).toMatch(/Living Device|static/i);
    expect(t("chrome.share", "en")).toMatch(/Living Device|Share/i);
  });
});
