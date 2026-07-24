import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { isPipeCoachMission } from "./pipeCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";
import { t } from "./i18n";

describe("pipe lab open coaches hazard/CPI on Living Device", () => {
  it("pipe-hazard prefers pipe tab and openMission sets pipeOpen", () => {
    expect(isPipeCoachMission("sf.pipe-hazard")).toBe(true);
    expect(isPipeCoachMission("sf.cpi-reflect")).toBe(true);
    expect(preferredLabCoachTab("sf.pipe-hazard")).toBe("pipe");
    expect(preferredLabCoachTab("sf.cpi-reflect")).toBe("cpi");
    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/isPipeCoachMission/);
    expect(app).toMatch(/status\.pipeOpen/);
    expect(app).toMatch(/data-pipe-coach/);
    expect(t("status.pipeOpen", "en")).toMatch(/Living Device/i);
    expect(t("status.pipeOpen", "en")).toMatch(/hazard|CPI|bubble/i);
    expect(t("status.pipeOpen", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("coach.forwarding", "en")).toMatch(/Living Device/i);
    expect(t("coach.nextHazard", "en")).toMatch(/Living Device/i);
    expect(t("exam.boostHint", "en")).toMatch(/Living Device/i);
  });
});
