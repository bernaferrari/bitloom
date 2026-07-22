import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("depot Support FAQ MIT loop product terms", () => {
  it("EN teaches Predict first + BUILD/RUN/EXPLAIN; pt-BR uses MONTAR/RODAR/EXPLICAR", () => {
    const en = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
    const pt = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");
    expect(en).toMatch(/Predict first/i);
    expect(en).toMatch(/Test structure/);
    expect(en).toMatch(/Restore seed/);
    expect(en).toMatch(/Softlock escape/);
    expect(en).toMatch(/BUILD \/ RUN \/ EXPLAIN|\*\*BUILD\*\*/);
    expect(en).toMatch(/MONTAR \/ RODAR \/ EXPLICAR/);
    expect(en).toMatch(/not MIT-affiliated|not MIT/i);
    expect(pt).toMatch(/MONTAR/);
    expect(pt).toMatch(/RODAR/);
    expect(pt).toMatch(/EXPLICAR/);
    expect(pt).toMatch(/Preveja primeiro|previsão primeiro/i);
    expect(pt).toMatch(/Testar estrutura|Teste a estrutura/i);
    expect(pt).toMatch(/trava\/softlock|placa inicial|FAQ de Suporte/i);
  });
});
