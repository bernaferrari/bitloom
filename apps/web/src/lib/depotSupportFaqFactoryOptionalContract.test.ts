import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";

describe("depot SUPPORT_FAQ factory Demand Dial optional", () => {
  it("EN+pt-BR depot FAQ frame Demand Dial as optional invitation", () => {
    const en = supportFaqItems("en").find((x) => x.id === "factory")!;
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "factory")!;
    expect(en.a).toMatch(/Demand Dial/i);
    expect(en.a.toLowerCase()).toMatch(/optional|invitation|fomo|when you want/);
    expect(pt.a.toLowerCase()).toMatch(/opcional|convite|fomo|quando quiser/);
    expect(en.a).toMatch(/Living Device/i);
    expect(pt.a).toMatch(/Dispositivo Vivo/i);
  });
});
