import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("softlock/path/ai/endgame FAQ depth", () => {
  it("names escape-keep-law, path-as-depth, agent-propose, factory-open", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["softlock", "pathChoice", "ai", "emptyEndgame"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(420);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "softlock")!.a).toMatch(
      /escape the trap|keep the law/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "pathChoice")!.a).toMatch(
      /path is depth|not a wall/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "ai")!.a).toMatch(
      /agent proposes|you accept on lamps/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /opens the factory|not a credits wall/i,
    );
  });
});
