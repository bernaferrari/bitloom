import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const NEW = [
  "path.domino_logic",
  "path.stack_body_effect",
  "path.restoration_gain",
  "path.delay_uncertainty",
  "path.skid_buffer",
  "path.cdc_fifo",
  "path.priority_case",
  "path.fsm_encoding_area",
] as const;

describe("settings Support collapsed + blueprint desk + thin-domain path depth", () => {
  it("settings Support is details/collapsed Suporte; blueprint desk exists; new path items grade", () => {
    expect(t("settings.support", "pt-BR")).toMatch(/^Suporte\b/);
    expect(t("settings.support", "en")).toMatch(/^Support\b/i);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/data-settings-support/);
    expect(app).toMatch(/<details[\s\S]{0,160}data-settings-support/);
    expect(app).toMatch(/settingsSupportOpen/);
    expect(app).toMatch(/data-settings-support-list/);

    const mp = readFileSync(join(__dirname, "../editor/MissionPanel.tsx"), "utf8");
    expect(mp).toMatch(/data-blueprint-desk/);
    expect(mp).toMatch(/data-blueprint-prompt/);
    expect(mp).toMatch(/data-blueprint-submit/);

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    const counts: Record<string, number> = {};
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) {
      const d = m[1];
      if (!d) continue;
      counts[d] = (counts[d] || 0) + 1;
    }
    for (const d of ["cmos", "digital_abstraction", "interconnect", "combinational_hdl", "fsm"] as const) {
      expect(counts[d], d).toBeGreaterThanOrEqual(7);
    }
    for (const id of NEW) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 360), id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const wide = [...generatePathQuiz(19, 90), ...generatePathQuiz(53, 90)];
    const sample =
      pathQuizItemByBankId("path.skid_buffer") ||
      wide.find((i) => i.bankId === "path.skid_buffer") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.skid_buffer");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "skid buffer keeps a registered slot so ready/valid throughput survives a stall",
      ).ok,
    ).toBe(true);
  });
});
