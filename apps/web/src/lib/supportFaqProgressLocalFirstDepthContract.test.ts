import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("progress FAQ local-first sealed-law depth", () => {
  it("names backup before OS wipe, AppID not wipe, closed-tool not data loss", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "progress")!;
      expect(row.a.length).toBeGreaterThan(450);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    const en = supportFaqItems("en").find((x) => x.id === "progress")!.a;
    expect(en).toMatch(/local-first|backup|Steam AppID|sealed|closed-tool|Predict/i);
    expect(en).toMatch(/Gate-1 static boss|softlock/i);
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "progress")!.a;
    expect(pt).toMatch(/local primeiro|backup|AppID|selad|Prever/i);
  });
});
