import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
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
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(16);
    expect(counts.interconnect).toBeGreaterThanOrEqual(15);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(17);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(15);
    expect(counts.computer_org).toBeGreaterThanOrEqual(28);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(13);

        for (const id of ["mit", "softlock", "factory", "pathChoice"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog/i);
      expect((en.match(/Gate-2 transfer catalog/gi) || []).length, id).toBe(1);
      if (id === "softlock" || id === "hierarchy" as any) {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives on the MIT topics|Gate-2 transfer catalog lives under/i);
        expect(gate2TransferCatalog("en")).toMatch(/MTBF|I2C|SPI|PWM|Booth|overflow|BCD|CRC|Schmitt/i);
      } else {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/MTBF|I2C|SPI|PWM|Booth|overflow|BCD|CRC|Schmitt/i);
      }
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/MTBF|I2C|SPI|PWM|Booth|overflow|BCD|CRC|Schmitt/i);

    expect(t("stuck.resetProgress", "en")).toMatch(/^Law:/);
    expect(t("stuck.resetProgress", "pt-BR")).toMatch(/^Lei:/);
    expect(t("stuck.resetProgress", "en")).toMatch(/Living Device|Support FAQ/i);
    expect(t("stuck.resetProgress", "pt-BR")).toMatch(/Dispositivo Vivo|FAQ de Suporte/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [6, 16, 26, 36, 46, 56, 76, 96, 116, 136, 156, 186, 216, 246, 286]) {
      sample = generatePathQuiz(seed, 200).find((i) => i.bankId === "path.mtbf_synchronizer");
      if (sample) break;
    }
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
