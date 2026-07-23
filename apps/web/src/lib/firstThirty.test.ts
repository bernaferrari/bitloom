import { describe, expect, it } from "vitest";
import { checkMission, missionById, scoreBlueprintAnswer } from "./missions";
import { CERTIFICATION_CAPSULE_IDS, nextCertificationId } from "./campaignPaths";
import { nextLabPathStep } from "./curriculumStages";
import { labCoachDockAllowed, labCoachOpenAfterClears, primaryNextAction } from "./labCoachPolicy";
import { notTipForMission } from "./notTip";
import { needsBuildRescue, needsSeedRescue, recommendedPlaceType } from "./firstHour";
import { missionTrackOf } from "./missionTrack";
import { t } from "./i18n";
import { localizePrimaryNextDetail, localizePrimaryNextLabel } from "./primaryNextCopy";
import { assistForPathDifficulty, assistForScaffold } from "./scaffoldAssist";

/** First ~30 min: cold openers a stranger hits (EN + calm + tips). */
describe("first thirty minutes openers", () => {
  it("cert starts at blink and stays off lab path", () => {
    expect(CERTIFICATION_CAPSULE_IDS[0]).toBe("sf.blink");
    expect(nextCertificationId([])).toBe("sf.blink");
    expect(nextCertificationId(["sf.blink"])).toBe("sf.and");
    expect(nextLabPathStep(["sf.blink"])).toBeNull();
    expect(nextLabPathStep(["sf.blink", "sf.and"])).toBeNull();
  });

  it("blink seed geometry clears", () => {
    const m = missionById("sf.blink")!;
    const comps = [
      { id: "i1", typeId: "C-INPUT", x: 200, y: 260, label: "A" },
      { id: "n1", typeId: "C-NOT", x: 360, y: 260, label: "" },
      { id: "o1", typeId: "C-LED", x: 520, y: 260, label: "Y" },
    ] as never[];
    const wires = [
      { id: "w1", points: [228, 274, 360, 274] },
      { id: "w2", points: [400, 274, 520, 274] },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("or-static blueprint accepts design-review answer", () => {
    const m = missionById("sf.or-static")!;
    const r = scoreBlueprintAnswer(
      m.blueprint!.keyPhrases.slice(0, m.blueprint!.minPhrases).join(" ") +
        " either path or both can make Y true",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("first-hour chrome stays calm and tip-backed", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(labCoachDockAllowed("sf.and", 0)).toBe(false);
    expect(recommendedPlaceType(missionById("sf.blink")!, [])).toBe("C-NOT");
    expect(recommendedPlaceType(missionById("sf.and")!, [])).toBe("C-AND");

    expect(
      needsSeedRescue({
        mission: missionById("sf.blink")!,
        componentCount: 0,
        predictionLocked: true,
      }),
    ).toBe(true);

    expect(
      needsBuildRescue({
        mission: missionById("sf.blink")!,
        components: [
          { typeId: "C-INPUT", label: "A" },
          { typeId: "C-LED", label: "Y" },
        ],
        predictionLocked: true,
        wireCount: 0,
      }),
    ).toBe(true);

    const tipEn = notTipForMission("sf.blink", "en")!;
    const tipPt = notTipForMission("sf.blink", "pt-BR")!;
    expect(tipEn.goal).toMatch(/NOT/i);
    expect(tipPt.place.toLowerCase()).toMatch(/coloque|not|entre/);
    expect(tipPt.blurb).not.toEqual(tipEn.blurb);

    // After dismissing onboard, predict still leads when unlocked
    const next = primaryNextAction({
      onboardDone: ["open_quest"],
      onboardDismissed: true,
      missionId: "sf.blink",
      needsPredict: true,
      predictionLocked: false,
      hasComponents: true,
    });
    expect(next?.id).toBe("predict");

    expect(localizePrimaryNextLabel(next!.label, "pt-BR")).not.toEqual(next!.label);
    expect(localizePrimaryNextDetail(next!.detail, "pt-BR")).not.toEqual(next!.detail);

    expect(t("canvas.tipEmpty", "pt-BR")).not.toEqual(t("canvas.tipEmpty", "en"));
    expect(t("home.welcomeTipGoal", "pt-BR")).not.toEqual(t("home.welcomeTipGoal", "en"));
  });

  it("and clears with textbook wiring and track badges stay honest", () => {
    const m = missionById("sf.and")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 200, y: 280, label: "B" },
      { id: "g", typeId: "C-AND", x: 380, y: 232, label: "" },
      { id: "y", typeId: "C-LED", x: 560, y: 238, label: "Y" },
    ] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 228, y: 214 },
          { x: 300, y: 214 },
          { x: 300, y: 244 },
          { x: 380, y: 244 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 228, y: 294 },
          { x: 300, y: 294 },
          { x: 300, y: 260 },
          { x: 380, y: 260 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 428, y: 252 },
          { x: 560, y: 252 },
        ],
      },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);

    expect(missionTrackOf({ id: "sf.blink", scaffold: "living" })).toBeNull();
    expect(missionTrackOf(missionById("sf.rv32i-build")!)).toBe("build");
    expect(missionTrackOf({ id: "sf.rv32i-sum", kind: "commission" })).toBe("run");
    expect(missionTrackOf({ id: "sf.rv-explain", scaffold: "blueprint" })).toBe("explain");
  });
});

describe("first thirty fail + factory chrome keys", () => {
  it("fail wave and factory keys exist in both locales", () => {
    expect(t("status.failingVectorRow", "en")).toMatch(/Failing|row/i);
    expect(t("status.failingVectorRow", "pt-BR")).toMatch(/Vetor|linha/i);
    expect(t("status.mismatchedOuts", "pt-BR")).toMatch(/Divergente/i);
    expect(t("status.ghostKicker", "pt-BR")).toMatch(/Fantasma|Ghost/i);
    expect(t("status.stampNeedFold", "pt-BR")).toMatch(/Make Chip|carimb|chip|selado|Foundry/i);
    expect(t("status.edgeRise", "pt-BR")).toMatch(/subida|borda/i);
  });
});

describe("first thirty vertical MIT loop keys", () => {
  it("predict lock, fail wave, factory, timing, ghost stay bilingual", () => {
    // Coach / fail
    expect(t("coach.stepPredict", "pt-BR").length).toBeGreaterThan(3);
    expect(t("status.failingVectorRow", "pt-BR")).toMatch(/Vetor|linha/i);
    expect(t("status.mismatchedOuts", "pt-BR")).toMatch(/Divergente/i);
    // Factory
    expect(t("status.foundryInvTitle", "pt-BR")).toMatch(/Chip|carimb|Foundry|Invent/i);
    expect(t("status.stampNeedFold", "pt-BR")).toMatch(/Make Chip|carimb|chip|selado|Foundry/i);
    expect(t("status.foldRelief", "pt-BR").length).toBeGreaterThan(3);
    // Timing / focus
    expect(t("status.edgeStepBtn", "pt-BR")).toMatch(/borda|Passo/i);
    expect(t("status.edgeRise", "pt-BR")).toMatch(/subida|borda/i);
    expect(t("status.focusOn", "pt-BR")).toMatch(/Foco/);
    // Ghost / export
    expect(t("status.ghostKicker", "pt-BR")).toMatch(/Fantasma|Ghost/i);
    expect(t("status.fullCircuitExport", "pt-BR")).toMatch(/Exportar|circuito/i);
    // Softlock escape
    expect(t("status.resetProgressSoft", "pt-BR")).toMatch(/Resetar|softlock|progresso/i);
  });

  it("lab coach stays dock-quiet until OPEN clears", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(labCoachDockAllowed("sf.blink", 4)).toBe(false);
    // after OPEN threshold (5) dock may open for non-quiet missions
    expect(typeof labCoachDockAllowed("sf.and", 5)).toBe("boolean");
  });

  it("cert hour ignores hardline until a path is chosen", () => {
    // No campaign difficulty → standard assist (living stays open)
    const living = assistForPathDifficulty(assistForScaffold("living"), undefined);
    expect(living.requirePrediction).toBe(false);
    expect(living.aiEnabled).toBe(true);
    // hardline only after explicit path difficulty
    const hl = assistForPathDifficulty(assistForScaffold("living"), "hardline");
    expect(hl.requirePrediction).toBe(true);
    expect(hl.aiEnabled).toBe(false);
  });

  it("gentle opens coach earlier than hardline", () => {
    expect(labCoachOpenAfterClears("gentle")).toBeLessThan(labCoachOpenAfterClears("standard"));
    expect(labCoachOpenAfterClears("standard")).toBeLessThan(labCoachOpenAfterClears("hardline"));
    expect(labCoachDockAllowed("sf.and", 3, "gentle")).toBe(true);
    expect(labCoachDockAllowed("sf.and", 3, "hardline")).toBe(false);
  });
});
