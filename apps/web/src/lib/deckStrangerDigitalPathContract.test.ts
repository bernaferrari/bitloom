import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { missionTrackOf } from "./missionTrack";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { timedGate2PathExam } from "./quiz2Bank";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";

describe("Deck stranger digital path aggregate (code-level)", () => {
  it("stage toast, RV honesty, tracks, blueprint, fail coach, support, Gate-2 path live", () => {
    expect(t("toast.stageOpens", "en")).toMatch(/opens \{list\} on Living Device/);
    const rv = SIGNAL_FOUNDRY.find((c) => c.id === "sf.rv32i-build")!;
    expect(`${rv.goal ?? ""} ${rv.desire ?? ""}`).toMatch(/spine|scaffold|Core lab|Sum 1\.\.3/i);
    expect(`${rv.goal ?? ""}`.toLowerCase()).not.toMatch(/you designed a core/);
    const st = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(st.labPath.indexOf("sf.rv-explain")).toBeGreaterThan(
      st.labPath.indexOf("sf.rv32i-build"),
    );
    expect(st.labPath.indexOf("sf.rv32i-sum")).toBeGreaterThan(st.labPath.indexOf("sf.rv-explain"));
    expect(missionTrackOf(rv)).toBe("build");
    expect(missionTrackOf({ id: "sf.rv-explain", scaffold: "blueprint" })).toBe("explain");
    expect(missionTrackOf({ id: "sf.rv32i-sum", kind: "commission", title: "Core lab Sum" })).toBe(
      "run",
    );
    for (const k of ["track.build", "track.run", "track.explain"] as const) {
      expect(t(k, "en")).toMatch(/^Law:/);
      expect(t(k, "pt-BR")).toMatch(/MONTAR|RODAR|EXPLICAR/);
    }
    expect(t("coach.failVectorTip", "en")).toMatch(/^Law:/);
    expect(t("living.demandRaise", "en")).toMatch(/optional|not a fail/i);
    const soft = supportFaqItems("en").find((x) => x.id === "softlock")!.a;
    expect(soft).toMatch(/Living Device|Predict → Test|Transfer complete/i);
    const factory = supportFaqItems("en").find((x) => x.id === "factory")!.a;
    expect(factory).toMatch(/optional|lamps still decide/i);
    expect(t("home.support", "pt-BR")).toBe("FAQ de Suporte");
    let g2 = 0;
    for (let s = 1; s <= 12; s++) {
      g2 += timedGate2PathExam(20, s).filter((x) => x.id.startsWith("hold.path.gate2.")).length;
    }
    expect(g2).toBeGreaterThan(40);
    const sample = pathQuizItemByBankId("path.blocking_vs_nba");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "blocking vs nonblocking races in sim can X while synthesis stays clean",
      ).ok,
    ).toBe(true);
  });
});
