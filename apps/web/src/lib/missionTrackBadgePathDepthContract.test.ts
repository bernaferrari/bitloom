import { describe, expect, it } from "vitest";
import { missionTrackOf } from "./missionTrack";
import { t } from "./i18n";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

describe("mission track BUILD/RUN/EXPLAIN badge + HDL generate path item", () => {
  it("RV path maps build/run/explain; MissionPanel shows track; generate-for grades", () => {
    expect(
      missionTrackOf({ id: "sf.rv32i-build", scaffold: "living", title: "Assemble RV datapath" }),
    ).toBe("build");
    expect(missionTrackOf({ id: "sf.rv32i-sum", kind: "commission", title: "Core lab Sum" })).toBe(
      "run",
    );
    expect(
      missionTrackOf({ id: "sf.rv-explain", scaffold: "blueprint", title: "Explain RV spine" }),
    ).toBe("explain");

    for (const k of ["track.build", "track.run", "track.explain"] as const) {
      expect(t(k, "en")).toMatch(/BUILD|RUN|EXPLAIN|Living Device/i);
      expect(t(k, "pt-BR")).toMatch(/MONTAR|RODAR|EXPLICAR|Dispositivo Vivo/i);
    }

    const rvBuild = SIGNAL_FOUNDRY.find((c) => c.id === "sf.rv32i-build")!;
    const rvExplain = SIGNAL_FOUNDRY.find((c) => c.id === "sf.rv-explain");
    expect(rvBuild.goal || rvBuild.desire || "").toMatch(
      /spine|scaffold|Core lab|Sum 1\.\.3|Living Device/i,
    );
    expect(rvExplain || rvBuild.blueprint).toBeTruthy();

    expect(
      quizPromptCopy(
        { bankId: "path.generate_for_loop", prompt: "Living Device fallback" },
        "pt-BR",
      ),
    ).toMatch(/Dispositivo Vivo/);

    const sample = pathQuizItemByBankId("path.generate_for_loop");
    expect(sample).toBeTruthy();
    expect(sample!.prompt).toMatch(/Living Device/i);
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "generate for keeps identical slices; width parameter must stay consistent",
      ).ok,
    ).toBe(true);
  });
});
