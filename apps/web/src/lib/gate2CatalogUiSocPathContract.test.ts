import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gate2TransferCatalog, supportFaqItems } from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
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
    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(home).toMatch(/gate2TransferCatalog/);
    expect(home).toMatch(/data-home-support-gate2-catalog/);
    expect(home).toMatch(/item\.id === "mit"/);
    expect(app).toMatch(/gate2TransferCatalog/);
    expect(app).toMatch(/data-settings-support-gate2-catalog/);
    expect(app).toMatch(/item\.id === "mit"/);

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
    expect(gate2TransferCatalog("pt-BR")).toMatch(/TileLink\/CHI|Spectre|IOMMU ATS|useful skew|SAR\/pipeline|ESD\/latchup/i);

    // stranger FAQs stay short
    for (const id of ["softlock", "hierarchy", "deck", "factory"] as const) {
      const a = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(a.length, id).toBeLessThan(2200);
      expect(a, id).not.toMatch(/load-to-use\/bypass\/structural hazards/);
    }

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(Math.max(0, src.indexOf(id) - 40), src.indexOf(id) + 420), id).toMatch(
        /Living Device/,
      );
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts: Record<string, number> = {};
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(counts.interconnect).toBeGreaterThanOrEqual(58);
    expect(counts.computer_org).toBeGreaterThanOrEqual(79);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(65);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(78);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(54);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(49);
    expect(counts.cmos).toBeGreaterThanOrEqual(54);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 14, 28, 42, 56, 84, 112, 140, 168, 210, 252, 294, 336, 378, 420]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.spectre_constant_time");
      if (sample) break;
    }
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
