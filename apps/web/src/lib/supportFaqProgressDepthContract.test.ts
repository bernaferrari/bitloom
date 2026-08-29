import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("progress FAQ depth for profile/backup strangers", () => {
  it("names backup, profile isolation, and softlock last resort", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "progress")!;
      expect(row.a.length).toBeGreaterThan(250);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
      expect(row.a).toMatch(/backup|Backup/i);
    }
    expect(supportFaqItems("en").find((x) => x.id === "progress")!.a).toMatch(
      /private window|browser profile|softlock/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "progress")!.a).toMatch(
      /anônima|perfil|softlock/i,
    );
  });
});
