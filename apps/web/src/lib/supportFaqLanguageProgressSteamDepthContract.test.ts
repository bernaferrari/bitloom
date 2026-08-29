import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("language/progress FAQ climb-labs and AppID depth", () => {
  it("names climb-labs locale switch and AppID-not-wipe", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["language", "progress"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(430);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "language")!.a).toMatch(
      /climb-labs|Mission\/beat|same profile/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "progress")!.a).toMatch(
      /Steam AppID|local-first|Gate-1 static boss/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "progress")!.a).toMatch(
      /AppID Steam|local primeiro|Gate-1/i,
    );
  });
});
