import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.march_c_bist",
  "path.misr_lbist_signature",
  "path.extest_ieee1500",
  "path.adc_bist_histogram",
  "path.dcls_lockstep",
  "path.window_watchdog",
  "path.por_brownout_sequence",
  "path.lost_clock_monitor",
  "path.avfs_ro_aging",
  "path.thermal_throttle_tj",
  "path.hybrid_bond_emib",
  "path.ucie_retimer_pam4",
  "path.moesi_owned_mlc",
  "path.rcu_hazard_pointer",
  "path.sva_vfio",
  "path.congestion_ecn_mark",
] as const;

describe("DFT/reliability path depth + exam transfer stranger copy", () => {
  it("items grade; catalog names MARCH/DCLS/AVFS; exam.transferHint is Law-led", () => {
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
    expect(counts.memory_systems).toBeGreaterThanOrEqual(68);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(49);
    expect(counts.fsm).toBeGreaterThanOrEqual(48);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(50);
    expect(counts.computer_org).toBeGreaterThanOrEqual(85);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(56);
    expect(counts.cmos).toBeGreaterThanOrEqual(56);
    expect(counts.interconnect).toBeGreaterThanOrEqual(66);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(81);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(47);
    expect(counts.microarchitecture / counts.boolean_algebra).toBeLessThan(2.0);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/MARCH C|MISR|EXTEST|IEEE 1500|ADC BIST|DCLS|windowed watchdog|POR\/brownout|lost-clock|AVFS|thermal throttle|hybrid bond|UCIe retimer|MOESI Owned|RCU|SVA|VFIO|ECN/i);

    expect(t("exam.transferHint", "en")).toMatch(/^Law:/);
    expect(t("exam.transferHint", "en")).toMatch(/weak domain|Living Device|Transfer complete/i);
    expect(t("exam.transferHint", "pt-BR")).toMatch(/^Lei:/);
    expect(t("mission.failRebuild", "en")).toMatch(/^Law:/);
    expect(t("mission.failRebuild", "en")).toMatch(/Living Device|Support FAQ/i);
    expect(t("mission.failRebuild", "pt-BR")).toMatch(/^Lei:/);

    const assess = readFileSync(join(__dirname, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(assess).toMatch(/exam\.transferHint/);
    expect(assess).toMatch(/data-exam-transfer-hint/);
    const mission = readFileSync(join(__dirname, "../editor/MissionPanel.tsx"), "utf8");
    expect(mission).toMatch(/mission\.failRebuild/);
    expect(mission).toMatch(/data-mission-fail-rebuild/);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/MARCH C|DCLS|AVFS|thermal throttle|hybrid bond|UCIe retimer|MOESI|RCU|SVA|ECN/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 16, 32, 48, 64, 96, 128, 160, 192, 240, 288, 336, 384, 432, 480]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.window_watchdog");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "windowed watchdog faults if you pet too early or too late; a stuck-open ISR alone does not prove health",
      ).ok,
    ).toBe(true);
  });
});
