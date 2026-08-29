import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("softlock/achievements FAQ rescue and mastery depth", () => {
  it("names escape-the-trap curriculum pressure and grey-is-curriculum mastery", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["softlock", "achievements"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(450);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "softlock")!.a).toMatch(
      /escape the trap|Gate-1 static boss|stuck kicker/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "achievements")!.a).toMatch(
      /grey is curriculum|mastery|sealed laws/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "softlock")!.a).toMatch(
      /escape a armadilha|Gate-1|lab beat/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "achievements")!.a).toMatch(
      /Lab central OK|currículo restante|maestria/i,
    );
  });
});
