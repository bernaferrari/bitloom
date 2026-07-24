import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "syllabus.pathNamed",
  "status.selectCopyText",
  "status.copyVerilogStructural",
  "status.copiedLines",
  "status.blifCopied",
  "share.tipGoal",
  "share.structuralVhdl",
  "share.generatedNetlist",
  "rail.curriculumSpine",
  "home.steamWishlist",
  "home.feat1t",
] as const;

describe("netlist/share/spine tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for netlist proof, curriculum spine, local-first share", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("share.tipGoal", "en")).toMatch(/local-first|proof/i);
    expect(t("status.copyVerilogStructural", "en")).toMatch(/netlist snapshot|structural/i);
    expect(t("rail.curriculumSpine", "en")).toMatch(/MIT path|Curriculum spine/i);
    expect(t("home.steamWishlist", "en")).toMatch(/factory|Wishlist/i);
    expect(t("syllabus.pathNamed", "en")).toMatch(/estimate|not a fail timer/i);
    expect(t("share.structuralVhdl", "pt-BR")).toMatch(/VHDL|netlist/i);
  });
});
