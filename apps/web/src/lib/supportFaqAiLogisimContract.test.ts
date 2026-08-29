import { describe, expect, it } from "vitest";
import { supportFaqCoverageIds, supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("support FAQ AI + Logisim topics", () => {
  it("covers optional AI safety and Logisim classification honesty", () => {
    expect(supportFaqCoverageIds()).toEqual(
      expect.arrayContaining(["ai", "logisim", "mit", "factory", "hierarchy"]),
    );
    for (const locale of ["en", "pt-BR"] as const) {
      const items = supportFaqItems(locale);
      const ai = items.find((x) => x.id === "ai")!;
      const lg = items.find((x) => x.id === "logisim")!;
      const mit = items.find((x) => x.id === "mit")!;
      const hay = `${ai.q} ${ai.a} ${lg.q} ${lg.a} ${mit.q} ${mit.a}`;
      expect(hay).toMatch(/Living Device|Dispositivo Vivo/);
      expect(ai.a.length).toBeGreaterThan(180);
      expect(lg.a.length).toBeGreaterThan(180);
      expect(mit.a).toMatch(/6\.1910|Predict|Prever|CPU/i);
    }
    expect(supportFaqItems("en").find((x) => x.id === "ai")!.a).toMatch(
      /hardline|exam|typed tools/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "logisim")!.a).toMatch(/Unsupported|Exact/i);
  });
});
