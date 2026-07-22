import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stage gate blurb i18n", () => {
  it("pt-BR uses MONTAR/RODAR/EXPLICAR not bare BUILD/RUN/EXPLAIN", () => {
    const pt = t("toast.stageGateBlurb", "pt-BR");
    expect(pt).toMatch(/MONTAR|RODAR|EXPLICAR/);
    expect(pt).not.toMatch(/BUILD → RUN → EXPLAIN/);
    expect(pt).toMatch(/Suporte/i);
    const en = t("toast.stageGateBlurb", "en");
    expect(en).toMatch(/BUILD|RUN|EXPLAIN|Support FAQ/i);
    const support = t("home.supportBlurb", "pt-BR");
    expect(support.toLowerCase()).toMatch(/trava|softlock/);
    expect(support).toMatch(/Testar estrutura|estrutura/i);
  });
});
