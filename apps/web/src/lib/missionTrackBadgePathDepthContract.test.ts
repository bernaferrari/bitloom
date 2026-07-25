import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { missionTrackOf } from "./missionTrack";
import { t } from "./i18n";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

describe("mission track BUILD/RUN/EXPLAIN badge + HDL generate path item", () => {
  it("RV path maps build/run/explain; MissionPanel shows track; generate-for grades", () => {
    expect(missionTrackOf({ id: "sf.rv32i-build", scaffold: "living", title: "Assemble RV datapath" })).toBe(
      "build",
    );
    expect(missionTrackOf({ id: "sf.rv32i-sum", kind: "commission", title: "Core lab Sum" })).toBe("run");
    expect(missionTrackOf({ id: "sf.rv-explain", scaffold: "blueprint", title: "Explain RV spine" })).toBe(
      "explain",
    );

    for (const k of ["track.build", "track.run", "track.explain"] as const) {
      expect(t(k, "en")).toMatch(/BUILD|RUN|EXPLAIN|Living Device/i);
      expect(t(k, "pt-BR")).toMatch(/MONTAR|RODAR|EXPLICAR|Dispositivo Vivo/i);
    }

    const mp = readFileSync(join(__dirname, "../editor/MissionPanel.tsx"), "utf8");
    expect(mp).toMatch(/data-mission-track/);
    expect(mp).toMatch(/missionTrackOf/);
    expect(mp).toMatch(/missionTrackI18nKey/);
    expect(mp).toMatch(/data-blueprint-desk/);

    const rvBuild = SIGNAL_FOUNDRY.find((c) => c.id === "sf.rv32i-build")!;
    const rvExplain = SIGNAL_FOUNDRY.find((c) => c.id === "sf.rv-explain");
    expect(rvBuild.goal || rvBuild.desire || "").toMatch(/spine|scaffold|Core lab|Sum 1\.\.3|Living Device/i);
    expect(rvExplain || rvBuild.blueprint).toBeTruthy();

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    expect(src).toMatch(/bankId:\s*"path\.generate_for_loop"/);
    expect(quizPromptCopy({ bankId: "path.generate_for_loop", prompt: "Living Device fallback" }, "pt-BR")).toMatch(
      /Dispositivo Vivo/,
    );
    const counts: Record<string, number> = {};
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(8);

    const sample =
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.generate_for_loop");
          if (hit) return hit;
        }
        return undefined;
      })() ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.generate_for_loop");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "generate for keeps identical slices; width parameter must stay consistent",
      ).ok,
    ).toBe(true);
  });
});
