import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.secure_measured_boot",
  "path.puf_trng_entropy",
  "path.spdm_link_encrypt",
  "path.mte_pac_bti_cet",
  "path.tee_sev_tdx",
  "path.formal_bmc_sva",
  "path.lec_equivalence",
  "path.cdc_rdc_lint",
  "path.xprop_gls_sdf",
  "path.upf_isolation_retention",
  "path.aon_inrush_pdn",
  "path.pstate_cstate_rapl",
  "path.droop_fivr_detect",
  "path.rowhammer_trr_mte",
  "path.cheri_capabilities",
  "path.dpa_fault_glitch",
] as const;

describe("security/power/formal path depth + PT stageOpens Lei", () => {
  it("items grade; catalog names secure boot/UPF/CHERI; PT stageOpens is Lei-led", () => {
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
    expect(counts.computer_org).toBeGreaterThanOrEqual(90);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(48);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(50);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(58);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(51);
    expect(counts.cmos).toBeGreaterThanOrEqual(58);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(69);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(82);
    expect(counts.fsm).toBeGreaterThanOrEqual(49);
    expect(counts.microarchitecture / counts.boolean_algebra).toBeLessThan(2.0);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/secure boot|PUF|TRNG|SPDM|MTE|PAC|BTI|CET|TEE|SEV|TDX|CHERI|BMC|SVA|LEC|UPF|AON|RAPL|FIVR|Rowhammer|ECN/i);
    expect(gate2TransferCatalog("pt-BR")).toMatch(/secure boot|PUF|TRNG|SPDM|MTE|CHERI|UPF|RAPL|Rowhammer/i);

    expect(t("toast.stageOpens", "en")).toMatch(/^Law:/);
    expect(t("toast.stageOpens", "pt-BR")).toMatch(/^Lei:/);
    expect(t("toast.stageOpens", "en")).toMatch(/opens \{list\}/i);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/secure\/measured boot|PUF\/TRNG|MTE\/PAC|TEE|CHERI|UPF|RAPL|Rowhammer TRR/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 17, 34, 51, 68, 102, 136, 170, 204, 255, 306, 357, 408, 459, 510]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.upf_isolation_retention");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "UPF power intent inserts isolation and level-shifter cells plus retention flops; software still owns save/restore",
      ).ok,
    ).toBe(true);
  });
});
