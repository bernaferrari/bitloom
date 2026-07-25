import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

describe("Home Support above reset; Suporte title; RV assemble honesty; org path depth", () => {
  it("support precedes reset buttons; pt-BR Suporte; RV scaffold not designed-core; MMIO/bus items grade", () => {
    expect(t("home.support", "pt-BR")).toMatch(/^Suporte\b/);
    expect(t("home.support", "en")).toMatch(/^Support\b/i);
    expect(t("settings.support", "pt-BR")).toMatch(/^Suporte\b/);

    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    const supportAt = home.indexOf('data-home-support');
    const resetAt = home.indexOf("data-reset-progress-btn");
    expect(supportAt).toBeGreaterThan(0);
    expect(resetAt).toBeGreaterThan(supportAt);
    expect(home).toMatch(/data-home-support[\s\S]*data-reset-progress-btn/);
    // support is inside recovery section but before destructive resets
    expect(home.indexOf("data-home-support")).toBeLessThan(home.indexOf("data-reset-prefs-btn"));

    const settings = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(settings).toMatch(/data-settings-support/);

    const rv = SIGNAL_FOUNDRY.find((c) => c.id === "sf.rv32i-build")!;
    const blob = `${rv.title} ${rv.goal ?? ""} ${rv.desire ?? ""} ${rv.hint ?? ""} ${JSON.stringify(rv.blueprint ?? {})}`;
    expect(blob).toMatch(/spine|scaffold|Core lab|Sum 1\.\.3|Living Device/i);
    expect(blob.toLowerCase()).not.toMatch(/you designed a core|designed a full core/);
    expect(blob).toMatch(/PC|IMEM|WB|wire/i);

    // Explain path exists in studio after spine labs
    expect(settings).toMatch(/blueprint|data-blueprint|Explain/i);

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of ["path.bus_vs_network", "path.mmio_vs_dma"] as const) {
      expect(src).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 360)).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const wide = [...generatePathQuiz(17, 80), ...generatePathQuiz(41, 80)];
    const sample =
      wide.find((i) => i.bankId === "path.mmio_vs_dma") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.mmio_vs_dma");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "DMA moves bytes off the CPU; still need coherent visibility to device memory",
      ).ok,
    ).toBe(true);
  });
});
