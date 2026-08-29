import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("MIT + Test structure FAQ depth", () => {
  it("names Predict→Test→Why loop and law-first coaches", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const mit = supportFaqItems(locale).find((x) => x.id === "mit")!;
      const ts = supportFaqItems(locale).find((x) => x.id === "testStructure")!;
      expect(mit.a.length).toBeGreaterThan(290);
      expect(ts.a.length).toBeGreaterThan(290);
      expect(mit.a + ts.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(
      /6\.1910|Predict|Make Chip|law/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "testStructure")!.a).toMatch(
      /Predict|Why|softlock|Living Device/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "testStructure")!.a).toMatch(
      /Prever|Por quê|trava|Dispositivo Vivo/i,
    );
  });
});
