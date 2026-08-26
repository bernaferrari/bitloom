import { describe, expect, it } from "vitest";
import { gate2TransferCatalog, supportFaqItems } from "./supportFaq";
import { pathQuizBankIds, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.tilelink_chi_fabric",
  "path.axi_ahb_apb",
  "path.noc_mesh_xy",
  "path.qos_weighted_rr",
  "path.huge_page_cow",
  "path.spectre_constant_time",
  "path.hypervisor_h_ext",
  "path.iommu_ats_pri",
  "path.patrol_scrub_ppr",
  "path.lpddr_gddr",
  "path.macro_micro_fusion",
  "path.move_elimination",
  "path.useful_skew_mcp",
  "path.clock_uncertainty_budget",
  "path.sar_pipeline_adc",
  "path.esd_latchup",
] as const;

describe("Gate-2 catalog UI surface + SoC/security path depth", () => {
  it("MIT FAQ hosts expandable catalog on Home+Settings; new path items grade", () => {
    expect(t("support.gate2CatalogOpen", "en")).toMatch(/^Law:/);
    expect(t("support.gate2CatalogOpen", "en")).toMatch(/Gate-2 transfer catalog/i);
    expect(t("support.gate2CatalogBlurb", "en")).toMatch(/Transfer complete stays optional/i);
    expect(t("support.gate2CatalogOpen", "pt-BR")).toMatch(/^Lei:/);
    expect(t("support.gate2CatalogBlurb", "pt-BR")).toMatch(/Transferência completa/i);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit.length).toBeLessThan(2800);
    expect(mit).toMatch(/Gate-2 transfer catalog lives/i);
    const cat = gate2TransferCatalog("en");
    expect(cat.length).toBeGreaterThan(5000);
    expect(cat).toMatch(/TileLink\/CHI|Spectre|IOMMU ATS|useful skew|SAR\/pipeline|ESD\/latchup/i);
    expect(gate2TransferCatalog("pt-BR")).toMatch(
      /TileLink\/CHI|Spectre|IOMMU ATS|useful skew|SAR\/pipeline|ESD\/latchup/i,
    );

    for (const id of ["softlock", "hierarchy", "deck", "factory"] as const) {
      const a = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(a.length, id).toBeLessThan(2200);
      expect(a, id).not.toMatch(/load-to-use\/bypass\/structural hazards/);
    }

    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts: Record<string, number> = {};
    for (const id of pathQuizBankIds()) {
      const item = pathQuizItemByBankId(id);
      if (!item) continue;
      counts[item.domainId] = (counts[item.domainId] || 0) + 1;
    }
    expect(counts.interconnect ?? 0).toBeGreaterThanOrEqual(58);
    expect(counts.computer_org ?? 0).toBeGreaterThanOrEqual(79);
    expect(counts.memory_systems ?? 0).toBeGreaterThanOrEqual(65);
    expect(counts.microarchitecture ?? 0).toBeGreaterThanOrEqual(78);
    expect(counts.sequential_timing ?? 0).toBeGreaterThanOrEqual(54);
    expect(counts.digital_abstraction ?? 0).toBeGreaterThanOrEqual(49);
    expect(counts.cmos ?? 0).toBeGreaterThanOrEqual(54);

    const sample = pathQuizItemByBankId("path.spectre_constant_time");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "Spectre speculative side channels leak via cache timing; constant-time crypto refuses data-dependent indexes",
      ).ok,
    ).toBe(true);
  });
});
