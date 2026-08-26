import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";
import { t } from "./i18n";

describe("Steam store pitches specialty MIT electives", () => {
  it("EN+pt-BR About name hazards buses Mealy predict without MIT affiliation", () => {
    const en = supportFaqItems("en")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    const pt = supportFaqItems("pt-BR")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    expect(en).toMatch(/static-1|hazard/i);
    expect(en).toMatch(/tri-state|open-drain/i);
    expect(en).toMatch(/Mealy|Moore/i);
    expect(en).toMatch(/branch-predict|branch predict|control-hazard/i);
    expect(en).toMatch(/Living Device|lamps still decide/i);
    expect(en).toMatch(/Not MIT-affiliated|not MIT/i);
    expect(pt).toMatch(/hazard|static-1/i);
    expect(pt).toMatch(/tri-state|open-drain/i);
    expect(pt).toMatch(/Mealy|Moore/i);
    expect(pt).toMatch(/preditor|branch-predict|desvio|eletiva/i);
    expect(pt).toMatch(/Dispositivo Vivo|lâmpadas/i);
    expect(pt).toMatch(/Não|não é MIT|não afiliado|Lei:/i);
    expect(t("welcome.body", "en")).toMatch(/Predict|Make Chip|Living Device/i);
  });
});
