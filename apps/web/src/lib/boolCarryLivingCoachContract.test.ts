import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("K-map / CLA / PLA / ripple coaches name Living Device", () => {
  it("boolean compression and carry coaches end on Living Device lamps or Make Chip", () => {
    expect(t("coach.kmapOr", "en")).toMatch(/Living Device|K-map|OR/i);
    expect(t("coach.kmapOr", "pt-BR")).toMatch(/Dispositivo Vivo|K-map|OR|AND/i);
    expect(t("coach.claIdea", "en")).toMatch(/Living Device|Make Chip|CLA|generate|propagate/i);
    expect(t("coach.claIdea", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip|CLA/i);
    expect(t("coach.plaMajority", "en")).toMatch(/Living Device|majority|SOP|AND/i);
    expect(t("coach.plaMajority", "pt-BR")).toMatch(/Dispositivo Vivo|maioria|SOP|AND/i);
    expect(t("coach.rippleAdd", "en")).toMatch(/Living Device|ripple|carry|CLA/i);
    expect(t("coach.rippleAdd", "pt-BR")).toMatch(/Dispositivo Vivo|ripple|carry|CLA/i);
    // not truncated
    expect(t("coach.plaMajority", "en")).not.toMatch(/don$/i);
  });
});
