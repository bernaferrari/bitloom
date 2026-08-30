import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";
import { t } from "./i18n";

const IDS = [
  "sf.debounce-sync",
  "sf.uart-pwm",
  "sf.spi-i2c",
  "sf.lfsr-crc",
  "sf.onehot-encode",
  "sf.barrel-shifter",
  "sf.mmio-trap",
  "sf.cache-write-tlb",
  "sf.microcode-stack",
] as const;

const TIP_CONCEPTS = [
  /debounce|sync|metastab/i,
  /UART|PWM/i,
  /SPI|I2C/i,
  /LFSR|CRC/i,
  /one-hot|encoding/i,
  /barrel|shift/i,
  /MMIO|trap/i,
  /cache|TLB/i,
  /microcode|stack/i,
] as const;

describe("I/O + CPU-glue blueprint living labs", () => {
  it("desks, electives, coach chrome, and catalog name the glue spine", () => {
    for (const [index, id] of IDS.entries()) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      const tipEn = notTipForMission(id, "en");
      const tipPt = notTipForMission(id, "pt-BR");
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("blueprint");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(cap!.blurb, id).toMatch(/Living Device/);
      expect(cap!.blueprint?.prompt, id).toMatch(/Living Device/);
      expect(cap!.blueprint?.keyPhrases.length ?? 0, id).toBeGreaterThanOrEqual(3);
      expect(`${tipEn?.title} ${tipEn?.goal} ${tipEn?.truth} ${tipEn?.blurb}`, id).toMatch(
        TIP_CONCEPTS[index]!,
      );
      expect(tipEn?.blurb, id).toMatch(/board/i);
      expect(tipPt?.blurb, id).toMatch(/placa/i);
      expect(tipPt?.blurb, id).not.toBe(tipEn?.blurb);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(4);
      expect(coachCtaLabel(id, "en"), id).toMatch(/^Explain /);
    }
    expect(specialtyElectiveIdsForDomain("interconnect")).toContain("sf.spi-i2c");
    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toContain("sf.debounce-sync");
    expect(specialtyElectiveIdsForDomain("boolean_algebra")).toContain("sf.lfsr-crc");
    expect(specialtyElectiveIdsForDomain("fsm")).toContain("sf.onehot-encode");
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toContain("sf.barrel-shifter");
    expect(specialtyElectiveIdsForDomain("computer_org")).toContain("sf.mmio-trap");
    expect(specialtyElectiveIdsForDomain("memory_systems")).toContain("sf.cache-write-tlb");
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toContain("sf.microcode-stack");
    const fsmLive = livingLabsForWeakDomains(["fsm"], 5).map((l) => l.missionId);
    expect(fsmLive.some((id) => /mutex|edge|gray|traffic|seq|toggle/.test(id))).toBe(true);

    expect(gate2TransferCatalog("en")).toMatch(
      /debounce\/sync|UART\/PWM|SPI\/I2C|LFSR\/CRC|one-hot|barrel shifter|MMIO\/trap|cache-write\/TLB|microcode\/stack/i,
    );
    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);
  });
});
