import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("MIT FAQ noise margin and drive-strength depth", () => {
  it("names Vih/Vil, fanout, and pull-up/open-drain/tri-state", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "mit")!;
      expect(row.a.length).toBeGreaterThan(500);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Not MIT/i);
    expect(mit).toMatch(/noise margins|Vih|Vil/i);
    expect(mit).toMatch(/fanout/i);
    expect(mit).toMatch(/pull-up|open-drain|tri-state/i);
    expect(mit).toMatch(/De Morgan|static-1|two-flop/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "mit")!.a).toMatch(
      /margens de ruído|Vih|Vil|fanout|pull-up|open-drain|tri-state/i,
    );
  });
});
