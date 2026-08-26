import { describe, expect, it } from "vitest";
import {
  homeSpecialtyLabs,
  isArchiveLab,
  isDistinctLab,
  filterDistinctMissionIds,
} from "./distinctLabs";
import {
  homeSpecialtyElectiveIdsForDomain,
  specialtyElectiveIdsForDomain,
  specialtyElectivesForWeakDomains,
} from "./domainLivingLabs";
import { t } from "./i18n";

describe("home distinct specialty + store honesty", () => {
  it("Home wires distinct mastery strip (not archive wall)", () => {
    const labs = homeSpecialtyLabs(8);
    expect(labs.length).toBeGreaterThanOrEqual(6);
    expect(labs.length).toBeLessThanOrEqual(8);
    for (const lab of labs) {
      expect(isDistinctLab(lab.id) || !isArchiveLab(lab.id)).toBe(true);
      expect(isArchiveLab(lab.id)).toBe(false);
    }
  });

  it("specialty elective ids rank distinct first; home cap stays small", () => {
    const full = specialtyElectiveIdsForDomain("microarchitecture");
    expect(full.length).toBeGreaterThan(10);
    const head = full.slice(0, 6);
    // first slots prefer non-archive when distinct exists
    const homeIds = homeSpecialtyElectiveIdsForDomain("microarchitecture", 6);
    expect(homeIds.length).toBeLessThanOrEqual(6);
    expect(homeIds.every((id) => !isArchiveLab(id) || homeIds.indexOf(id) === 0)).toBe(true);
    expect(filterDistinctMissionIds(full).every((id) => !isArchiveLab(id))).toBe(true);
    const weak = specialtyElectivesForWeakDomains(["boolean_algebra", "cmos"], 2);
    expect(weak.length).toBeGreaterThan(0);
    expect(weak.filter((w) => isDistinctLab(w.missionId)).length).toBeGreaterThanOrEqual(1);
    expect(head.length).toBeGreaterThan(0);
  });

  it("store About is culled + Logisim not-parity honest", () => {
    expect(t("share.logisimParityNote", "en")).toMatch(/^Law:/);
    expect(t("share.logisimParityNote", "pt-BR")).toMatch(/^Lei:/);
    expect(t("share.logisimParityNote", "en")).toMatch(/not full Logisim|parity/i);
    expect(t("home.feat1t", "en")).toMatch(/Living|factory|signal/i);
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip|chip/i);
  });
});
