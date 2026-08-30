import { describe, expect, it } from "vitest";
import { specialtyElectivesForWeakDomains, livingLabsForWeakDomains } from "./domainLivingLabs";
import { t } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("path-fail specialty elective handoff + softlock/progress Transfer complete", () => {
  it("weak domains yield specialty electives; panel wires rebuild; FAQs name Transfer complete", () => {
    const weak = ["microarchitecture", "memory_systems", "cmos", "interconnect"];
    const specs = specialtyElectivesForWeakDomains(weak, 2);
    expect(specs.length).toBeGreaterThanOrEqual(4);
    expect(
      specs.some(
        (s) => s.missionId.includes("branch-predict") || s.missionId.includes("pipe-hazard"),
      ),
    ).toBe(true);
    expect(
      specs.some((s) => s.missionId.includes("cmos") || s.missionId.includes("tri-state")),
    ).toBe(true);
    const living = livingLabsForWeakDomains(weak, 2);
    expect(living.length).toBeGreaterThanOrEqual(4);

    expect(t("exam.specialtyElectivesGoal", "en")).toBe("Try specialty electives");
    expect(t("exam.specialtyElectivesGoal", "pt-BR")).toBe("Tentar eletivas de especialidade");
    expect(t("exam.specialtyElectiveCta", "en")).toBe("Open {lab}");
    expect(t("exam.specialtyElectiveCta", "pt-BR")).toBe("Abrir {lab}");
    expect(t("exam.pathSpecialtyBlurb", "en")).toMatch(/^Law:.*Living Device/);
    expect(t("exam.pathSpecialtyBlurb", "pt-BR")).toMatch(/^Lei:/);

    for (const id of ["softlock", "progress"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Transfer complete|Gate-2/i);
      expect(pt, id).toMatch(/Transferência completa|Gate-2/i);
      expect(en, id).toMatch(/Living Device/);
    }
  });
});
