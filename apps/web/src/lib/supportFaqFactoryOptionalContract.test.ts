import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("Support FAQ factory + empty endgame optional framing", () => {
  it("factory Demand Dial is optional invitation EN+pt-BR", () => {
    const en = Object.fromEntries(supportFaqItems("en").map((x) => [x.id, x]));
    const pt = Object.fromEntries(supportFaqItems("pt-BR").map((x) => [x.id, x]));
    const enFactory = en.factory;
    const ptFactory = pt.factory;
    const enEmpty = en.emptyEndgame;
    const ptEmpty = pt.emptyEndgame;
    expect(enFactory).toBeDefined();
    expect(ptFactory).toBeDefined();
    expect(enEmpty).toBeDefined();
    expect(ptEmpty).toBeDefined();
    expect(enFactory!.a).toMatch(/Living Device/i);
    expect(enFactory!.a.toLowerCase()).toMatch(/optional|invitation/);
    expect(enFactory!.a.toLowerCase()).toMatch(/fomo|when you want|width/);
    expect(enFactory!.a.toLowerCase()).not.toMatch(/must raise|you failed/);
    expect(ptFactory!.a).toMatch(/Dispositivo Vivo/i);
    expect(ptFactory!.a.toLowerCase()).toMatch(/opcional|convite/);
    expect(enEmpty!.a).toMatch(/Living Device|elective|path/i);
    expect(enEmpty!.a).toMatch(/Support FAQ/i);
    expect(ptEmpty!.a).toMatch(/Dispositivo Vivo|eletiva|trilha/i);
    expect(ptEmpty!.a).toMatch(/Suporte/i);
    expect(enFactory!.a).not.toBe(ptFactory!.a);
  });
});
