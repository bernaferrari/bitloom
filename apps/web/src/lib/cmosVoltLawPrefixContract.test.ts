import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "volt.tipGoal",
  "cmos.forgeTip",
  "cmos.networkTip",
  "cmos.push",
  "cmos.stimulus",
  "cmos.pmos",
  "cmos.nmos",
  "volt.gatehouse",
  "volt.invalid",
  "cmos.implDepth",
  "cmos.samePartDetail",
  "cmos.placeElaborated",
  "cmos.elaborate",
  "cmos.codeToCircuit",
  "cmos.singleStatic",
  "cmos.nestAlu",
  "cmos.minispec",
  "cmos.editFetList",
] as const;

describe("CMOS/voltage tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for pMOS/nMOS paths, fight=X, and valid rails", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("cmos.forgeTip", "en")).toMatch(/pMOS|nMOS|hard-on|X/i);
    expect(t("cmos.networkTip", "en")).toMatch(/VDD|GND|fight|X/i);
    expect(t("volt.tipGoal", "en")).toMatch(/valid levels|rails|ideal/i);
    expect(t("cmos.pmos", "en")).toMatch(/pull-up|VDD/i);
    expect(t("cmos.nmos", "en")).toMatch(/pull-down|GND/i);
    expect(t("cmos.forgeTip", "pt-BR")).toMatch(/pMOS|nMOS|ligados com força|X|FAQ de Suporte/i);
    expect(t("cmos.forgeTip", "pt-BR")).not.toMatch(/\bhard-on\b/);
    expect(t("cmos.networkTip", "pt-BR")).toMatch(/VDD|GND|briga|X/i);
    expect(t("volt.invalid", "pt-BR")).toMatch(/nível legal|Dispositivo Vivo/i);
  });
});
