import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";

describe("SUPPORT_FAQ.pt-BR uses Lab central / Missão / área de desenho", () => {
  it("avoids bare Core lab / Quest / canvas leftovers", () => {
    const pt = supportFaqItems("pt-BR")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    const en = supportFaqItems("en")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    expect(pt).toMatch(
      /Lab central|Teste a estrutura|Preveja|trava\/softlock|Dispositivo Vivo inicial|Dispositivo Vivo/i,
    );
    expect(pt).not.toMatch(/\bCore lab\b/);
    expect(pt).not.toMatch(/\bQuest\b/);
    expect(pt).not.toMatch(/\bcanvas\b/i);
    expect(en).toMatch(/Predict|Test structure|softlock|AppID/i);
  });
});
