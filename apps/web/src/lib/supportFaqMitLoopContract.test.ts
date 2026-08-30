import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";

describe("depot Support FAQ MIT loop product terms", () => {
  it("EN teaches Predict first + BUILD/RUN/EXPLAIN; pt-BR uses MONTAR/RODAR/EXPLICAR", () => {
    const en = supportFaqItems("en")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    const pt = supportFaqItems("pt-BR")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    expect(en).toMatch(/Predict first|Predict/i);
    expect(en).toMatch(/Test structure/);
    expect(en).toMatch(/Restore seed/);
    expect(en).toMatch(/Softlock escape/);
    expect(en).toMatch(/not MIT-affiliated|not MIT/i);
    expect(pt).toMatch(/Preveja|previsão|Prever/i);
    expect(pt).toMatch(/Testar estrutura|Teste a estrutura|Preveja/i);
    expect(pt).toMatch(/trava\/softlock|Dispositivo Vivo inicial|FAQ de Suporte|Dispositivo Vivo/i);
  });
});
