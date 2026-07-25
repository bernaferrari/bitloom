import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectivesForWeakDomains, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";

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

describe("I/O + CPU-glue blueprint living labs", () => {
  it("desks, electives, coach chrome, and catalog name the glue spine", () => {
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("blueprint");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(cap!.blurb, id).toMatch(/Living Device/);
      expect(cap!.blueprint?.prompt, id).toMatch(/Living Device/);
      expect((cap!.blueprint?.keyPhrases.length ?? 0), id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(4);
      expect(coachCtaLabel(id, "en"), id).toMatch(/Living Device/);
    }
    expect(specialtyElectivesForWeakDomains(["interconnect"], 3).map((l) => l.missionId)).toEqual(
      expect.arrayContaining(["sf.spi-i2c"]),
    );
    expect(specialtyElectivesForWeakDomains(["digital_abstraction"], 3).map((l) => l.missionId)).toContain(
      "sf.debounce-sync",
    );
    expect(specialtyElectivesForWeakDomains(["boolean_algebra"], 4).map((l) => l.missionId)).toContain(
      "sf.lfsr-crc",
    );
    expect(specialtyElectivesForWeakDomains(["fsm"], 3).map((l) => l.missionId)).toContain("sf.onehot-encode");
    expect(specialtyElectivesForWeakDomains(["combinational_hdl"], 3).map((l) => l.missionId)).toContain(
      "sf.barrel-shifter",
    );
    expect(specialtyElectivesForWeakDomains(["computer_org"], 3).map((l) => l.missionId)).toContain(
      "sf.mmio-trap",
    );
    expect(specialtyElectivesForWeakDomains(["memory_systems"], 3).map((l) => l.missionId)).toContain(
      "sf.cache-write-tlb",
    );
    expect(specialtyElectivesForWeakDomains(["microarchitecture"], 3).map((l) => l.missionId)).toContain(
      "sf.microcode-stack",
    );
    const fsmLive = livingLabsForWeakDomains(["fsm"], 5).map((l) => l.missionId);
    expect(fsmLive.some((id) => /mutex|edge|gray|traffic|seq|toggle/.test(id))).toBe(true);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/debounce\/sync|UART\/PWM|SPI\/I2C|LFSR\/CRC|one-hot|barrel shifter|MMIO\/trap|cache-write\/TLB|microcode\/stack/i);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/debounce\/sync|UART\/PWM|SPI\/I2C|LFSR\/CRC|barrel shifter|MMIO\/trap|microcode\/stack/i);
  });
});
