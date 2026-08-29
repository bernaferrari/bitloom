import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("welcome/freeplay point at Support without drowning first hour", () => {
  it("keeps Support pointers and pathChoice FAQ", () => {
    expect(t("home.welcomeTipBlurb", "en")).toMatch(/Support FAQ|First light/i);
    expect(t("home.welcomeTipBlurb", "pt-BR")).toMatch(/Suporte|First light|Certifica/i);
    expect(t("studio.freePlayHint", "en")).toMatch(/Support FAQ|Settings|electives/i);
    expect(t("studio.freePlayHint", "pt-BR")).toMatch(/Suporte|Ajustes|eletivas/i);
    const ids = supportFaqItems("en").map((x) => x.id);
    expect(ids).toContain("pathChoice");
    const path = supportFaqItems("en").find((x) => x.id === "pathChoice")!;
    expect(path.a.toLowerCase()).toMatch(/path|architecture|lock/);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "pathChoice")!.q).not.toBe(path.q);
  });
});
