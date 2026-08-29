import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("MIT FAQ original-boards and tri-state depth", () => {
  it("names Not MIT, 6.1910 original boards, De Morgan, open-drain tri-state, Mealy/Moore", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "mit")!;
      expect(row.a.length).toBeGreaterThan(500);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
    }
    const en = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(en).toMatch(/Not MIT/i);
    expect(en).toMatch(/6\.1910/);
    expect(en).toMatch(/original boards|Predict/i);
    expect(en).toMatch(/De Morgan/i);
    expect(en).toMatch(/Mealy|Moore|one-hot/i);
    expect(en).toMatch(/setup\/hold|open-drain|tri-state|fanout|Vih|Vil/i);
    expect(en).toMatch(/0\/1|X=fight|four-state/i);
    expect(en).toMatch(/Make Chip|law/i);
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "mit")!.a;
    expect(pt).toMatch(/^Não|Não\./);
    expect(pt).toMatch(/dois flops|metastab|contaminação|clk-to-q/i);
    expect(pt).toMatch(/margens de ruído|Vih|Vil|fanout|pull-up|open-drain|tri-state/i);
    expect(pt).toMatch(/De Morgan|Mealy|Moore|one-hot/i);
  });
});
