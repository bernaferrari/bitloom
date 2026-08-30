import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";

describe("Support FAQ softlock uses Mission panel language", () => {
  it("EN softlock restore seed points at Mission not bare Quest", () => {
    const en = supportFaqItems("en").find((x) => x.id === "softlock")!;
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "softlock")!;
    expect(en.a).toMatch(/Living Device|mission coach|Mission/i);
    expect(en.a).toMatch(/Restore seed from Mission/i);
    expect(en.a).not.toMatch(/from Quest/i);
    expect(pt.a).toMatch(/Dispositivo Vivo|Missão|Dispositivo Vivo inicial/i);
  });

  it("depot SUPPORT_FAQ softlock/stuck points Open Mission not Open Quest", () => {
    const en = supportFaqItems("en").find((x) => x.id === "softlock")!;
    expect(en.a).toMatch(/Mission|Predict/i);
    expect(en.a).not.toMatch(/Open Quest/);
    expect(en.a).not.toMatch(/or Quest → Predict/);
  });
});
