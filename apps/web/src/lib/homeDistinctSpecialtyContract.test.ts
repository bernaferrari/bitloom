import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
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

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const storeEn = readFileSync(join(here, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
const storePt = readFileSync(
  join(here, "../../../desktop/steam/STORE_PAGE.pt-BR.md"),
  "utf8",
);

describe("home distinct specialty + store honesty", () => {
  it("Home wires distinct mastery strip (not archive wall)", () => {
    expect(home).toMatch(/data-home-distinct-mastery/);
    expect(home).toMatch(/homeSpecialtyLabs/);
    expect(home).toMatch(/data-home-specialty-lab/);
    expect(home).toMatch(/nextDistinctLab/);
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
    const about = storeEn.split("## About this game")[1]?.split("## ")[0] || "";
    expect(about).toMatch(/hazard|static/i);
    expect(about).toMatch(/tri-state|open-drain/i);
    expect(about).toMatch(/Mealy|Moore/i);
    expect(about).toMatch(/branch-predict|control-hazard/i);
    expect(about).toMatch(/Living Device|lamps still decide/i);
    expect(about.length).toBeLessThan(3500);
    expect(storeEn + storePt).toMatch(/not full Logisim|não.*paridade total|parity incomplete|classif/i);
    expect(t("share.logisimParityNote", "en")).toMatch(/^Law:/);
    expect(t("share.logisimParityNote", "pt-BR")).toMatch(/^Lei:/);
    expect(t("share.logisimParityNote", "en")).toMatch(/not full Logisim|parity/i);
  });
});
