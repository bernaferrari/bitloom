import { describe, expect, it } from "vitest";
import {
  livingLabsForWeakDomains,
  livingLabForMission,
  domainLabPreferenceIds,
} from "./domainLivingLabs";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("exam weak domains hand off to Living Device labs", () => {
  it("maps domains to labs, resolves seeds, and deep-links through Home", () => {
    const labs = livingLabsForWeakDomains([
      "microarchitecture",
      "boolean_algebra",
      "cmos",
      "sequential_timing",
      "memory_systems",
      "interconnect",
    ]);
    expect(labs.length).toBeGreaterThanOrEqual(5);
    const byDom: Record<string, (typeof labs)[number]> = {};
    for (const l of labs) {
      if (!byDom[l.domainId]) byDom[l.domainId] = l;
    }
    expect(byDom.microarchitecture).toBeDefined();
    expect(byDom.microarchitecture!.missionId).toMatch(/^sf\./);
    expect(byDom.microarchitecture!.scaffold).toBe("living");
    expect(SIGNAL_FOUNDRY.some((c) => c.id === byDom.microarchitecture!.missionId)).toBe(true);
    expect(byDom.boolean_algebra).toBeDefined();
    expect(byDom.boolean_algebra!.missionId).toMatch(/or-cover|blink|and|mux|half|full/);
    expect(byDom.cmos).toBeDefined();
    expect(byDom.cmos!.missionId).toMatch(/cmos/);
    expect(byDom.interconnect).toBeDefined();
    expect(byDom.interconnect!.missionId).toMatch(/ready-valid|handshake|valid-stall|arbiter/);

    const alu = livingLabForMission("sf.alu-or");
    expect(alu?.scaffold).toBe("living");
    expect(alu?.seed || seedForMissionId("sf.alu-or")).toBeTruthy();
    const seed = seedForMissionId("sf.alu-or", alu?.seed) ?? alu?.seed ?? "blank";
    expect(seed).not.toBe("blank");

    expect(domainLabPreferenceIds()).toContain("microarchitecture");
    expect(t("exam.rebuildLabsGoal", "en")).toMatch(/Living Device/i);
    expect(t("home.rebuildLabProject", "en")).toMatch(/Living Device/i);
    expect(t("home.rebuildLabProject", "pt-BR")).toMatch(/Dispositivo Vivo/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../");
    const panel = readFileSync(join(root, "editor/AssessmentPanel.tsx"), "utf8");
    const home = readFileSync(join(root, "pages/HomePage.tsx"), "utf8");
    expect(panel).toMatch(/data-exam-living-labs/);
    expect(panel).toMatch(/rebuildMission=/);
    expect(home).toMatch(/livingLabForMission/);
    expect(home).toMatch(/home\.rebuildLabProject/);
    expect(home).toMatch(/seedForMissionId\(rebuild/);
  });
});
