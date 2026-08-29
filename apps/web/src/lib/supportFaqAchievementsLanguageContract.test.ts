import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("support FAQ achievements + language", () => {
  it("explains local achievements and pt-BR locale switch", () => {
    const en = supportFaqItems("en");
    const pt = supportFaqItems("pt-BR");
    const ach = en.find((x) => x.id === "achievements")!;
    const lang = en.find((x) => x.id === "language")!;
    expect(ach.a.toLowerCase()).toMatch(/local|steamworks|appid|mastery/);
    expect(lang.a).toMatch(/Português|pt-BR|Language|Idioma/i);
    expect(pt.find((x) => x.id === "achievements")!.q).not.toBe(ach.q);
    expect(pt.find((x) => x.id === "language")!.a).toMatch(/Português|Idioma/i);
    expect(en.map((x) => x.id).length).toBeGreaterThanOrEqual(11);
  });
});
