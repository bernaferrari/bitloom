import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("quiz closed-tool, place-armed, and mission-clear chrome name Living Device", () => {
  it("exam offline honesty, place wire path, and clear/cert path CTAs point at Living Device", () => {
    expect(t("quiz.modeExamGoal", "en")).toMatch(/Living Device|Closed-book|offline/i);
    expect(t("quiz.modeExamBlurb", "en")).toMatch(/Living Device|truth tables|dark/i);
    expect(t("quiz.closedTool", "en")).toMatch(/Living Device|Closed-tool|offline/i);
    expect(t("quiz.disclaimer", "en")).toMatch(/Living Device|MIT|lab/i);
    expect(t("quiz.readinessBadgeSaved", "en")).toMatch(/Living Device|Readiness|factory/i);
    expect(t("quiz.finishCertFirst", "en")).toMatch(/Living Device|certification|spine/i);
    expect(t("home.timedExam", "en")).toMatch(/Living Device|timed exam|offline/i);
    expect(t("home.gate1ExamPassed", "en")).toMatch(/Living Device|passed|honesty/i);
    expect(t("home.syllabusTitle", "en")).toMatch(/Living Device|Gate 1|spine/i);
    expect(t("status.placeArmedWire", "en")).toMatch(/Living Device|lamps|wire|pin/i);
    expect(t("status.missionCleared", "en")).toMatch(/Living Device|MISSION CLEARED|law/i);
    expect(t("status.certCompletePath", "en")).toMatch(/Living Device|Certification|path/i);
    expect(t("status.whyEq", "en")).toMatch(/Living Device|Why|causal/i);
    expect(t("status.blueprintCertified", "en")).toMatch(/Living Device|Blueprint|demand/i);
    expect(t("status.gate1Readiness", "en")).toMatch(/Living Device|readiness|exam/i);
    expect(t("status.pocketCoreNote", "en")).toMatch(/Living Device|black box|RV32I/i);
    expect(t("coach.boolBody", "en")).toMatch(/Living Device|Make Chip|Boolean/i);
    expect(t("coach.budgetBroke", "en")).toMatch(/Living Device|Make Chip|Budget/i);
    expect(t("coach.traffic", "en")).toMatch(/Living Device|lamps|one-hot/i);
    expect(t("coach.pipeline", "en")).toMatch(/Living Device|hazard|Make Chip/i);
    expect(t("rail.openPathQuiz", "en")).toMatch(/Living Device|quiz|offline/i);
    expect(t("settings.keymap.wire", "en")).toMatch(/Living Device|Wire/i);
    expect(t("status.partsWires", "en")).toMatch(/Living Device|fabric/i);
    expect(t("status.grewTo", "en")).toMatch(/Living Device|fabric|Grew/i);
    expect(t("quiz.closedTool", "pt-BR")).toMatch(
      /Dispositivo Vivo|Ferramenta fechada|offline|sem simulação/i,
    );
    expect(t("status.placeArmedWire", "pt-BR")).toMatch(/Dispositivo Vivo|lâmpadas|pino/i);
    expect(t("status.missionCleared", "pt-BR")).toMatch(/Dispositivo Vivo|MISSÃO|lei/i);
    expect(t("home.timedExam", "pt-BR")).toMatch(/Dispositivo Vivo|prova|offline/i);
  });
});
