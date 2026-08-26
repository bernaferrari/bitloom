import { describe, expect, it } from "vitest";
import { buildVoltageSnap, clsLabel } from "./voltageCoach";

describe("voltage coach i18n", () => {
  it("buildVoltageSnap pt-BR blurbs and labels", () => {
    const en = buildVoltageSnap({ family: "cmos5", v: 0.4, locale: "en" });
    const pt = buildVoltageSnap({ family: "cmos5", v: 0.4, locale: "pt-BR" });
    expect(en.blurb).toMatch(/valid 0|contract/i);
    expect(pt.blurb.toLowerCase()).toMatch(/válido|contrato|margem/);
    expect(pt.title).toMatch(/Níveis|Niveis/);
    expect(clsLabel("valid0", "pt-BR")).toMatch(/válido/i);
    expect(clsLabel("invalid", "pt-BR")).toMatch(/INVÁLIDO|invalido/i);
    const mid = buildVoltageSnap({ family: "ttl", v: 2.0, locale: "pt-BR" });
    expect(mid.probes.some((p) => /suspeito|perto/i.test(p.note))).toBe(true);
    const bad = buildVoltageSnap({
      family: "ttl",
      v: 4.0,
      receiverFamily: "cmos5",
      locale: "pt-BR",
    });
    if (!bad.composeOk) {
      expect(bad.blurb).toMatch(/composição|reconhecido/i);
    }
  });
});
