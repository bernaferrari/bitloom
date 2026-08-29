import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("softlock FAQ depth for stranger recovery", () => {
  it("names Living Device, coach/seed, backup, and Test structure", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "softlock")!;
      expect(row.a.length).toBeGreaterThan(260);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
      expect(row.a.toLowerCase()).toMatch(/backup|seed|semente|coach/);
    }
    expect(supportFaqItems("en").find((x) => x.id === "softlock")!.a).toMatch(
      /Test structure|Restore seed|last resort/i,
    );
  });
});
