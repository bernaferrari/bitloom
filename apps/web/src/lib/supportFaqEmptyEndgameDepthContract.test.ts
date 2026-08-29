import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("empty endgame FAQ depth", () => {
  it("keeps free-play from feeling like a soft wall on Living Device", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "emptyEndgame")!;
      expect(row.a.length).toBeGreaterThan(280);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
      expect(row.a).toMatch(/Make Chip|path|trilha|eletiv/i);
      expect(row.a).toMatch(/backup|Backup/i);
    }
  });
});
