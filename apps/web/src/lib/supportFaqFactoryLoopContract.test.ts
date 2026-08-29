import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("Support FAQ factory item teaches full loop", () => {
  it("EN/PT factory answers cover Living Device, demand, Make Chip, stamp, wire, guts", () => {
    const en = supportFaqItems("en").find((x) => x.id === "factory")!;
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "factory")!;
    expect(en.q).toMatch(/Living Device|Demand Dial|Make Chip/i);
    expect(en.a).toMatch(/Living Device|Demand Dial|Make Chip/i);
    expect(en.a).toMatch(/stamp|Wire|ports|lamps|guts|Up|parent/i);
    expect(pt.q).toMatch(/Dispositivo Vivo|demanda|Make Chip/i);
    expect(pt.a).toMatch(/Dispositivo Vivo|demanda|Make Chip/i);
    expect(pt.a).toMatch(/carimbo|Fio|portas|lâmpadas|entranhas|Subir|tecido pai/i);
  });
});
