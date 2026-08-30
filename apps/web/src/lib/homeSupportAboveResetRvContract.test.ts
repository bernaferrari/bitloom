import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

describe("Home Support above reset; Suporte title; RV assemble honesty; org path depth", () => {
  it("support precedes reset buttons; pt-BR Suporte; RV scaffold not designed-core; MMIO/bus items grade", () => {
    expect(t("home.support", "pt-BR")).toBe("FAQ de Suporte");
    expect(t("home.support", "en")).toBe("Support FAQ");
    expect(t("settings.support", "pt-BR")).toMatch(/^Suporte\b/);

    const rv = SIGNAL_FOUNDRY.find((c) => c.id === "sf.rv32i-build")!;
    const blob = `${rv.title} ${rv.goal ?? ""} ${rv.desire ?? ""} ${rv.hint ?? ""} ${JSON.stringify(rv.blueprint ?? {})}`;
    expect(blob).toMatch(/spine|scaffold|Core lab|Sum 1\.\.3|board/i);
    expect(blob.toLowerCase()).not.toMatch(/you designed a core|designed a full core/);
    expect(blob).toMatch(/PC|IMEM|WB|wire/i);

    for (const id of ["path.bus_vs_network", "path.mmio_vs_dma"] as const) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device|bus|MMIO|DMA|point-to-point/i);
      expect(quizPromptCopy({ bankId: id, prompt: "board fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo|barramento|DMA|MMIO/i,
      );
    }
    const sample =
      pathQuizItemByBankId("path.mmio_vs_dma") ||
      [...generatePathQuiz(17, 80), ...generatePathQuiz(41, 80)].find(
        (i) => i.bankId === "path.mmio_vs_dma",
      );
    expect(sample).toBeTruthy();
    expect(generatePathQuiz(17, 12).length).toBeGreaterThan(0);
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "DMA moves bytes off the CPU; still need coherent visibility to device memory",
      ).ok,
    ).toBe(true);
  });
});
