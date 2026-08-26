import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.mtbf_synchronizer",
  "path.setup_hold_slack",
  "path.clock_jitter_duty",
  "path.i2c_open_drain",
  "path.spi_modes",
  "path.pwm_duty",
  "path.booth_wallace",
  "path.overflow_detect",
  "path.bcd_excess3",
  "path.crc_lfsr",
  "path.unaligned_byte_lane",
  "path.schmitt_hysteresis",
] as const;

describe("MTBF / IO / arith path depth + stuck Law prefix", () => {
  it("items grade; catalog names MTBF/I2C/Booth; stuck.resetProgress is Law-led", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/i);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const draw = generatePathQuiz(80, 80);
    const counts: Record<string, number> = {};
    for (const item of draw) {
      counts[item.domainId] = (counts[item.domainId] || 0) + 1;
    }
    expect(counts.sequential_timing ?? 0).toBeGreaterThanOrEqual(1);
    expect(counts.interconnect ?? 0).toBeGreaterThanOrEqual(1);
    expect(counts.combinational_hdl ?? 0).toBeGreaterThanOrEqual(1);

    for (const id of ["mit", "softlock", "factory", "pathChoice"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog/i);
      expect((en.match(/Gate-2 transfer catalog/gi) || []).length, id).toBe(1);
      expect(gate2TransferCatalog("en"), id).toMatch(
        /MTBF|I2C|SPI|PWM|Booth|overflow|BCD|CRC|Schmitt/i,
      );
    }

    expect(t("stuck.resetProgress", "en")).toMatch(/^Law:/);
    expect(t("stuck.resetProgress", "pt-BR")).toMatch(/^Lei:/);
    expect(t("stuck.resetProgress", "en")).toMatch(/Living Device|Support FAQ/i);
    expect(t("stuck.resetProgress", "pt-BR")).toMatch(/Dispositivo Vivo|FAQ de Suporte/i);

    const sample = pathQuizItemByBankId("path.mtbf_synchronizer");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "extra synchronizer flop stages raise MTBF against metastability failures",
      ).ok,
    ).toBe(true);
  });
});
