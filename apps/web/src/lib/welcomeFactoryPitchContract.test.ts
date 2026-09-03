import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("welcome + support factory pitch", () => {
  it("first paint sells factory loop and FAQ covers board", () => {
    expect(t("welcome.title", "en")).toMatch(/Build.+working circuit/i);
    expect(t("welcome.body", "en")).toMatch(/Make Chip|Demand Dial|board/i);
    expect(t("welcome.body", "pt-BR")).toMatch(/Make Chip|demanda|placa/i);
    expect(t("welcome.enter", "en")).toMatch(/Signal Foundry/i);
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip/);
    expect(supportFaqCoverageIds()).toContain("factory");
  });
});
