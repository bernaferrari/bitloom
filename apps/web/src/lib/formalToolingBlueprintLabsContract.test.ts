import { describe, expect, it } from "vitest";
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

const TIP_CONCEPTS = [
  /formal|BMC|verification/i,
  /OpenROAD|ASIC/i,
  /DVFS|voltage/i,
  /SAR|ADC|DAC/i,
  /RTOS|task/i,
  /Yosys|FPGA/i,
  /CAN-FD|LIN/i,
  /GPIO|IRQ/i,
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
    for (const [index, id] of IDS.entries()) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      const tipEn = notTipForMission(id, "en");
      const tipPt = notTipForMission(id, "pt-BR");
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("blueprint");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(cap!.blueprint?.prompt, id).toMatch(/Living Device/);
      expect(`${tipEn?.title} ${tipEn?.goal} ${tipEn?.truth} ${tipEn?.blurb}`, id).toMatch(
        TIP_CONCEPTS[index]!,
      );
      expect(tipEn?.blurb, id).toMatch(/board/i);
      expect(tipPt?.blurb, id).toMatch(/placa/i);
      expect(tipPt?.blurb, id).not.toBe(tipEn?.blurb);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(4);
      expect(coachCtaLabel(id, "pt-BR"), id).toMatch(/^Explique /);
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
    expect(cat).toMatch(
      /formal BMC|OpenROAD flow|DVFS island|SAR ADC\/DAC|RTOS tasks|Yosys FPGA flow|CAN-FD\/LIN|GPIO IRQ/i,
    );
  });
});
