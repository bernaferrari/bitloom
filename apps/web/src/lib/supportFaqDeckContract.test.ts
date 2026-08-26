import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";

describe("support FAQ Deck/softlock coverage", () => {
  it("documents Deck controls, softlock recovery, crashes, and language in EN+pt-BR", () => {
    const en = supportFaqItems("en");
    const pt = supportFaqItems("pt-BR");
    expect(en.map((x) => x.id)).toEqual(pt.map((x) => x.id));
    const enBlob = en
      .map((x) => `${x.q} ${x.a}`)
      .join("\n")
      .toLowerCase();
    const ptBlob = pt
      .map((x) => `${x.q} ${x.a}`)
      .join("\n")
      .toLowerCase();
    expect(enBlob.length).toBeGreaterThan(800);
    expect(ptBlob.length).toBeGreaterThan(800);
    expect(enBlob).toMatch(/steam deck|controller|deck/);
    expect(enBlob).toMatch(/softlock|backup/);
    expect(enBlob).toMatch(/crash/);
    expect(enBlob).toMatch(/pt-br|portuguese|language|portugu/);
    expect(ptBlob).toMatch(/deck|controle/);
    expect(ptBlob).toMatch(/softlock|backup|recupera/);
    expect(ptBlob).toMatch(/crash/);
    expect(ptBlob).toMatch(/idioma|portugu/);
  });
});
