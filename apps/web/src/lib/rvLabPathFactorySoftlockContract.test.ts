import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { missionTrackOf } from "./missionTrack";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { t } from "./i18n";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

describe("RV lab path assemble→explain→sum + factory softlock escape + FSM reset path", () => {
  it("RV stage order is honest tracks; factory tips not a softlock wall; FSM reset grades", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(st.labPath.join(" ")).toMatch(/sf\.rv-decode/);
    expect(st.labPath.indexOf("sf.rv32i-build")).toBeGreaterThanOrEqual(0);
    expect(st.labPath.indexOf("sf.rv-explain")).toBeGreaterThan(st.labPath.indexOf("sf.rv32i-build"));
    expect(st.labPath.indexOf("sf.rv32i-sum")).toBeGreaterThan(st.labPath.indexOf("sf.rv-explain"));
    expect(st.narrative + st.blurb).toMatch(/Living Device/);
    expect(st.narrative + st.blurb).toMatch(/Gate-2|elective|Core lab|scaffold/i);

    const byId = Object.fromEntries(SIGNAL_FOUNDRY.map((c) => [c.id, c]));
    expect(missionTrackOf(byId["sf.rv32i-build"]!)).toBe("build");
    expect(missionTrackOf(byId["sf.rv-explain"] || { id: "sf.rv-explain", scaffold: "blueprint" })).toBe(
      "explain",
    );
    expect(missionTrackOf(byId["sf.rv32i-sum"]!)).toBe("run");
    const build = byId["sf.rv32i-build"]!;
    expect(`${build.goal ?? ""} ${build.desire ?? ""}`).toMatch(/spine|scaffold|Core lab|Sum 1\.\.3/i);
    expect(`${build.goal ?? ""}`.toLowerCase()).not.toMatch(/you designed a core/);

    // Factory / demand is optional pressure, not a fail wall
    expect(t("living.demandRaise", "en")).toMatch(/^Law:/);
    expect(t("living.demandRaise", "en")).toMatch(/optional|not a fail/i);
    expect(t("living.clearDemandNudgeGoal", "en")).toMatch(/optional|Make Chip/i);
    const factoryFaq = supportFaqItems("en").find((x) => x.id === "factory")!.a;
    expect(factoryFaq).toMatch(/optional|lamps still decide|Living Device/i);
    expect(factoryFaq).toMatch(/Transfer complete|Gate-2/i);
    const soft = supportFaqItems("en").find((x) => x.id === "softlock")!.a;
    expect(soft).toMatch(/Predict → Test|Living Device|softlock/i);
    expect(soft).toMatch(/Transfer complete|Gate-2|specialty/i);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/missionTrackOf\(m\) === "explain"|setBlueprintMode\([\s\S]*explain/);
    expect(app).toMatch(/data-fail-coach/);
    expect(app).toMatch(/data-settings-support/);
    expect(app).toMatch(/toast\.stageOpens/);

    const mp = readFileSync(join(__dirname, "../editor/MissionPanel.tsx"), "utf8");
    expect(mp).toMatch(/data-mission-track/);
    expect(mp).toMatch(/data-blueprint-desk/);

    expect(quizPromptCopy({ bankId: "path.fsm_reset_safe", prompt: "Living Device fallback" }, "pt-BR")).toMatch(
      /Dispositivo Vivo/,
    );
    const sample =
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.fsm_reset_safe");
          if (hit) return hit;
        }
        return undefined;
      })() ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.fsm_reset_safe");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "async reset release needs synchronizers; next-state must handle recovery or illegal states remain",
      ).ok,
    ).toBe(true);
  });
});
