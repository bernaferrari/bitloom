import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

describe("Support FAQ factory + empty endgame optional framing", () => {
  it("factory Demand Dial is optional invitation EN+pt-BR", () => {
    const en = Object.fromEntries(supportFaqItems("en").map((x) => [x.id, x]));
    const pt = Object.fromEntries(supportFaqItems("pt-BR").map((x) => [x.id, x]));
    expect(en.factory.a).toMatch(/Living Device/i);
    expect(en.factory.a.toLowerCase()).toMatch(/optional|invitation/);
    expect(en.factory.a.toLowerCase()).toMatch(/fomo|when you want|width/);
    expect(en.factory.a.toLowerCase()).not.toMatch(/must raise|you failed/);
    expect(pt.factory.a).toMatch(/Dispositivo Vivo/i);
    expect(pt.factory.a.toLowerCase()).toMatch(/opcional|convite/);
    expect(en.emptyEndgame.a).toMatch(/Living Device|elective|path/i);
    expect(en.emptyEndgame.a).toMatch(/Support FAQ/i);
    expect(pt.emptyEndgame.a).toMatch(/Dispositivo Vivo|eletiva|trilha/i);
    expect(pt.emptyEndgame.a).toMatch(/Suporte/i);
    expect(en.factory.a).not.toBe(pt.factory.a);
  });
});
