import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { livingLabsForWeakDomains, specialtyElectivesForWeakDomains } from "./domainLivingLabs";
import { t } from "./i18n";

const IDS = [
  "sf.priority-encoder",
  "sf.mag-compare",
  "sf.johnson-ring",
  "sf.schmitt-pull",
  "sf.async-fifo",
  "sf.timing-diagram",
  "sf.endian-align",
  "sf.booth-float",
] as const;

describe("building-block blueprint living labs", () => {
  it("labs are blueprint desks with Living Device laws; weak domains hand off; spineDone is Law", () => {
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("blueprint");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(cap!.blurb, id).toMatch(/Living Device/);
      expect(cap!.blueprint?.prompt, id).toMatch(/Living Device/);
      expect((cap!.blueprint?.keyPhrases.length ?? 0), id).toBeGreaterThanOrEqual(3);
    }
    const bool = specialtyElectivesForWeakDomains(["boolean_algebra"], 12).map((l) => l.missionId);
    expect(bool.some((id) => id === "sf.priority-encoder" || id === "sf.mag-compare")).toBe(true);
    const fsm = specialtyElectivesForWeakDomains(["fsm"], 12).map((l) => l.missionId);
    expect(fsm).toContain("sf.johnson-ring");
    const abs = specialtyElectivesForWeakDomains(["digital_abstraction"], 12).map((l) => l.missionId);
    expect(abs).toContain("sf.schmitt-pull");
    const ic = specialtyElectivesForWeakDomains(["interconnect"], 12).map((l) => l.missionId);
    expect(ic).toContain("sf.async-fifo");
    const seq = specialtyElectivesForWeakDomains(["sequential_timing"], 12).map((l) => l.missionId);
    expect(seq).toContain("sf.timing-diagram");
    const org = specialtyElectivesForWeakDomains(["computer_org"], 12).map((l) => l.missionId);
    expect(org).toContain("sf.endian-align");
    const micro = specialtyElectivesForWeakDomains(["microarchitecture"], 12).map((l) => l.missionId);
    expect(micro).toContain("sf.booth-float");
    // stranger rebuild still surfaces living FSM peers beside electives
    const fsmLive = livingLabsForWeakDomains(["fsm"], 5).map((l) => l.missionId);
    expect(fsmLive.some((id) => /mutex|edge|gray|traffic|seq/.test(id))).toBe(true);

    expect(t("railHost.spineDone", "en")).toMatch(/^Law:/);
    expect(t("railHost.spineDone", "en")).toMatch(/Living Device|electives|architecture/i);
    expect(t("railHost.spineDone", "pt-BR")).toMatch(/^Lei:/);
    expect(t("railHost.spineDone", "pt-BR")).toMatch(/Dispositivo Vivo|eletivas|arquitetura/i);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/priority encoder|magnitude compare|Johnson|Schmitt|async FIFO|timing diagram|endian|Booth/i);
  });
});
