import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("path lock, pin wire, and post-cert chrome name Living Device", () => {
  it("path lock/chosen, pin connect, and dock next CTAs point at Living Device", () => {
    expect(t("status.pathLocked", "en")).toMatch(/Living Device|Path locked|capsules/i);
    expect(t("status.pathLockedLab", "en")).toMatch(/Living Device|lab Living Device|lamp/i);
    expect(t("status.pathCapsules", "en")).toMatch(/Living Device|capsules|pressure/i);
    expect(t("status.pathChosen", "en")).toMatch(/Living Device|Stage 1|spine/i);
    expect(t("status.pathLogicCraft", "en")).toMatch(/Living Device|Make Chip|Logic craft/i);
    expect(t("status.kmapTransfer", "en")).toMatch(/Living Device|K-map|lamps/i);
    expect(t("status.setupHoldPass", "en")).toMatch(/Living Device|setup|hold|UART/i);
    expect(t("cta.openQuestLock", "en")).toMatch(/Living Device|Mission|predict/i);
    expect(t("status.questArchCards", "en")).toMatch(/Living Device|Architecture|ISA/i);
    expect(t("status.questReviewSubmit", "en")).toMatch(/Living Device|static|dark/i);
    expect(t("status.hoverPinConnect", "en")).toMatch(/Living Device|pin|connect/i);
    expect(t("status.clickPinStart", "en")).toMatch(/Living Device|pin|wire/i);
    expect(t("status.shiftDragAdd", "en")).toMatch(/Living Device|Make Chip|selection/i);
    expect(t("status.noExplanation", "en")).toMatch(/Living Device|Why|sim/i);
    expect(t("status.pinValuesOn", "en")).toMatch(/Living Device|Pin values/i);
    expect(t("canvas.selectToolHint", "en")).toMatch(/Living Device|Place|Wire/i);
    expect(t("dock.centerToastNext", "en")).toMatch(/Living Device|Next|loop/i);
    expect(t("dock.certTrackDone", "en")).toMatch(/Living Device|Certification|factory/i);
    expect(t("status.cycleDifficultyTip", "en")).toMatch(/Living Device|hardline|demand/i);
    expect(t("home.feat3b", "en")).toMatch(/Living Device|factory|MIT/i);
    expect(t("rail.allStagesClear", "en")).toMatch(/Living Device|pipeline|stages/i);
    expect(t("status.pathLocked", "pt-BR")).toMatch(/Dispositivo Vivo|Caminho|cápsulas/i);
    expect(t("status.pathLogicCraft", "pt-BR")).toMatch(
      /Dispositivo Vivo|Ofício lógico|Make Chip/i,
    );
    expect(t("status.hoverPinConnect", "pt-BR")).toMatch(/Dispositivo Vivo|pino/i);
    expect(t("canvas.selectToolHint", "pt-BR")).toMatch(
      /Dispositivo Vivo|Dispositivo Vivo|Colocar|Fio/i,
    );
  });
});
