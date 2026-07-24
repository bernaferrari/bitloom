import { describe, expect, it } from "vitest";
import { livingLabsForWeakDomains, domainLabPreferenceIds } from "./domainLivingLabs";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("exam weak domains hand off to Living Device labs", () => {
  it("maps microarchitecture/boolean/cmos weak domains to real foundry labs", () => {
    const labs = livingLabsForWeakDomains([
      "microarchitecture",
      "boolean_algebra",
      "cmos",
      "sequential_timing",
      "memory_systems",
      "interconnect",
    ]);
    expect(labs.length).toBeGreaterThanOrEqual(5);
    const byDom = Object.fromEntries(labs.map((l) => [l.domainId, l]));
    expect(byDom.microarchitecture.missionId).toMatch(/^sf\./);
    expect(SIGNAL_FOUNDRY.some((c) => c.id === byDom.microarchitecture.missionId)).toBe(true);
    expect(byDom.boolean_algebra.missionId).toMatch(/blink|and|mux|half|full/);
    expect(byDom.cmos.missionId).toMatch(/cmos/);
    expect(byDom.interconnect.missionId).toBe("sf.handshake");
    const bool = SIGNAL_FOUNDRY.find((c) => c.id === byDom.boolean_algebra.missionId)!;
    expect(bool.scaffold).toMatch(/living|blueprint/);

    expect(domainLabPreferenceIds()).toContain("microarchitecture");
    expect(t("exam.rebuildLabsGoal", "en")).toMatch(/Living Device/i);
    expect(t("exam.rebuildLabCta", "en")).toMatch(/Living Device/i);
    expect(t("exam.rebuildLabsBlurb", "en")).toMatch(/Living Device/i);
    expect(t("exam.rebuildLabsGoal", "pt-BR")).toMatch(/Dispositivo Vivo/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../");
    const panel = readFileSync(join(root, "editor/AssessmentPanel.tsx"), "utf8");
    const home = readFileSync(join(root, "pages/HomePage.tsx"), "utf8");
    expect(panel).toMatch(/data-exam-living-labs/);
    expect(panel).toMatch(/livingLabsForWeakDomains/);
    expect(panel).toMatch(/data-exam-living-lab/);
    expect(panel).toMatch(/rebuildMission=/);
    expect(home).toMatch(/rebuildMission/);
    expect(home).toMatch(/openLab/);
    expect(home).toMatch(/seedForMissionId/);
  });
});
