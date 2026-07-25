import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

describe("MIT/path/language/AI FAQ four-state depth", () => {
  it("names 0/1/X/Z honesty and path-as-depth", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["testStructure", "mit", "pathChoice", "language", "ai"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(410);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "testStructure")!.a).toMatch(
      /Four-state|X=fight|Z=silence/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(
      /0\/1\/X\/Z|four-state/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "pathChoice")!.a).toMatch(
      /path choice is depth|not a wall/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "ai")!.a).toMatch(
      /AI drafts|sealed law/i,
    );
  });
});
