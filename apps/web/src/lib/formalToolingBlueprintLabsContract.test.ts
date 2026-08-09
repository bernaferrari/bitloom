import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectiveIdsForDomain } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { achievementsForMission } from "./achievements";
import { gate2TransferCatalog } from "./supportFaq";

const IDS = [
  "sf.formal-bmc",
  "sf.openroad-flow",
  "sf.dvfs-island",
  "sf.sar-dac",
  "sf.rtos-task",
  "sf.yosys-fpga",
  "sf.canfd-lin",
  "sf.gpio-irq",
] as const;

const SPINE = [
  "sf.forward-mux",
  "sf.two-ff",
  "sf.full-add",
  "sf.ready-valid",
  "sf.tag-hit",
  "sf.or-cover",
] as const;

describe("formal/open-tooling blueprint labs + spine achievement coverage", () => {
  it("desks grade; electives list them; spine labs unlock Steam achievements", () => {
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("blueprint");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(cap!.blueprint?.prompt, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(4);
      expect(coachCtaLabel(id, "pt-BR"), id).toMatch(/Dispositivo Vivo/);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining(["sf.formal-bmc", "sf.openroad-flow", "sf.yosys-fpga"]),
    );
    expect(specialtyElectiveIdsForDomain("cmos")).toContain("sf.dvfs-island");
    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toEqual(
      expect.arrayContaining(["sf.sar-dac", "sf.gpio-irq"]),
    );
    expect(specialtyElectiveIdsForDomain("computer_org")).toContain("sf.rtos-task");
    expect(specialtyElectiveIdsForDomain("interconnect")).toContain("sf.canfd-lin");

    for (const id of SPINE) {
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/formal BMC|OpenROAD flow|DVFS island|SAR ADC\/DAC|RTOS tasks|Yosys FPGA flow|CAN-FD\/LIN|GPIO IRQ/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);
  });
});
